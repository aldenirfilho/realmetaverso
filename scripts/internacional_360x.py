"""Orientações para consumidores. Apenas metadados oficiais, sem conteúdo de mensagens."""

import argparse
import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime
from http.client import HTTPException
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

ARQUIVO = Path("protecao/internacional.json")
ES = "https://www.incibe.es/ciudadania/avisos"
GB = "https://www.gov.uk/report-suspicious-emails-websites-phishing"
FONTES = (
    {"id": "es", "fonte": "INCIBE", "idioma": "es", "origem": ES},
    {"id": "gb", "fonte": "GOV.UK", "idioma": "en", "origem": GB},
)
LIMITE = 750_000
LINK_ES = re.compile(re.escape(ES) + r"/[a-z][a-z0-9-]{10,150}")
FRAUDE = re.compile(
    r"\b(?:fals[oa]s?|suplanta\w*|fraude\w*|estafa\w*|smishing|phishing)\b", re.IGNORECASE
)
EXCLUIR = re.compile(
    r"\b(?:vulnerabil\w*|exploit\w*|malware|ransomware|porn\w*|sexual\w*|acusad\w*|"
    r"detenid\w*|condenad\w*|investigad\w*|denunci\w*|policía|menor\w*)\b",
    re.IGNORECASE,
)
LD_JSON = re.compile(r'<script\s+type="application/ld\+json">([^<]+)</script>', re.IGNORECASE)


class SemDesvio(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def ler_fonte(url):
    if url not in (ES + "/feed", GB):
        raise ValueError("Origem inválida")
    req = Request(url, headers={"User-Agent": "Protecao360X/1.0 (public feeds)"})
    with build_opener(SemDesvio()).open(req, timeout=30) as resposta:
        if resposta.status != 200 or resposta.geturl() != url:
            raise ValueError("Resposta inesperada")
        bruto = resposta.read(LIMITE + 1)
    return bruto


def seguro(pais, titulo, url):
    if not isinstance(url, str) or not isinstance(titulo, str) or not 10 <= len(titulo) <= 120:
        return False
    if not all(c.isalpha() or c in " ,-'" for c in titulo):
        return False
    if pais == "gb":
        return url == GB and titulo == "Avoid and report internet scams and phishing"
    return (
        pais == "es"
        and LINK_ES.fullmatch(url) is not None
        and FRAUDE.search(titulo) is not None
        and not EXCLUIR.search(titulo)
        and not re.search(r"[0-9]{4,}", url)
        and not re.search(
            r"\b[A-ZÀ-Ý][a-zà-ÿ]+ [A-ZÀ-Ý][a-zà-ÿ]+\b", titulo.replace("Seguridad Social", "")
        )
    )


def incibe(bruto, hoje):
    texto = bruto.decode("utf-8-sig")
    if re.search(r"<!\s*(?:DOCTYPE|ENTITY)", texto, re.IGNORECASE):
        raise ValueError("Declaração XML inesperada")
    canal = ET.fromstring(texto).find("channel")
    if canal is None or canal.findtext("link", "").rstrip("/") != "https://www.incibe.es":
        raise ValueError("Canal desconhecido")
    itens = canal.findall("item")
    if not 1 <= len(itens) <= 100:
        raise ValueError("Quantidade inesperada de itens")
    avisos = []
    reconhecidos = 0
    for item in itens:
        url = item.findtext("link", "").strip()
        titulo = unicodedata.normalize("NFC", " ".join(item.findtext("title", "").split()))
        if not LINK_ES.fullmatch(url) or not titulo:
            continue
        instante = parsedate_to_datetime(item.findtext("pubDate", ""))
        if instante.tzinfo is None:
            raise ValueError("Data do RSS sem fuso")
        dia = instante.astimezone(timezone.utc).date()
        if dia > hoje:
            continue
        reconhecidos += 1
        if seguro("es", titulo, url):
            avisos.append({"titulo": titulo, "url": url, "data": dia.isoformat()})
    if not reconhecidos:
        raise ValueError("Canal sem entradas reconhecidas")
    return avisos


def govuk(bruto, hoje):
    for bloco in LD_JSON.findall(bruto.decode("utf-8-sig")):
        artigo = json.loads(bloco)
        if not isinstance(artigo, dict) or artigo.get("@type") != "Article":
            continue
        origem = artigo.get("mainEntityOfPage")
        if not isinstance(origem, dict) or not seguro("gb", artigo.get("name"), origem.get("@id")):
            continue
        dia = date.fromisoformat(artigo["dateModified"][:10])
        if dia <= hoje:
            return [{"titulo": artigo["name"], "url": GB, "data": dia.isoformat()}]
    raise ValueError("Não foi possível confirmar a revisão do guia oficial")


def data(texto):
    if not isinstance(texto, str) or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", texto):
        raise ValueError("Data inválida")
    return date.fromisoformat(texto)


def validar(doc, hoje):
    if (
        type(doc) != dict
        or set(doc) != {"versao", "fontes"}
        or type(doc["versao"]) != int
        or doc["versao"] != 1
    ):
        raise ValueError("Versão inválida")
    if type(doc["fontes"]) != list or len(doc["fontes"]) != len(FONTES):
        raise ValueError("Fontes inválidas")
    for config, fonte in zip(FONTES, doc["fontes"]):
        if type(fonte) != dict or set(fonte) != set(config) | {
            "tentativa",
            "atualizado",
            "estado",
            "avisos",
        }:
            raise ValueError("Formato de fonte inválido")
        if any(fonte[k] != v for k, v in config.items()) or fonte["estado"] not in ("ok", "falha"):
            raise ValueError("Origem ou estado inválido")
        tentativa, atual = data(fonte["tentativa"]), data(fonte["atualizado"])
        if not atual <= tentativa <= hoje or fonte["estado"] == "ok" and atual != tentativa:
            raise ValueError("Datas inconsistentes")
        if type(fonte["avisos"]) != list or not 1 <= len(fonte["avisos"]) <= 3:
            raise ValueError("Quantidade de artigos inválida")
        urls = set()
        for item in fonte["avisos"]:
            if type(item) != dict or set(item) != {"titulo", "url", "data"}:
                raise ValueError("Campos de aviso inválidos")
            if not seguro(config["id"], item["titulo"], item["url"]):
                raise ValueError("Conteúdo recusado")
            if item["url"] in urls or data(item["data"]) > atual:
                raise ValueError("Duplicata ou data futura")
            urls.add(item["url"])


def atualizar(anterior, hoje, baixar=ler_fonte):
    if anterior is not None:
        validar(anterior, hoje)
    fontes = []
    for i, config in enumerate(FONTES):
        antiga = anterior["fontes"][i] if anterior else None
        try:
            bruto = baixar(ES + "/feed" if config["id"] == "es" else GB)
            if not bruto or len(bruto) > LIMITE:
                raise ValueError("Resposta vazia ou grande demais")
            novos = (incibe if config["id"] == "es" else govuk)(bruto, hoje)
            anteriores = antiga["avisos"] if antiga else []
            itens = {item["url"]: item for item in anteriores}
            for item in novos:
                if item["url"] in itens and itens[item["url"]]["data"] > item["data"]:
                    raise ValueError("Data da fonte regrediu")
                itens[item["url"]] = item
            if not itens:
                raise ValueError("Sem avisos elegíveis")
            fontes.append(
                {
                    **config,
                    "tentativa": hoje.isoformat(),
                    "atualizado": hoje.isoformat(),
                    "estado": "ok",
                    "avisos": sorted(itens.values(), key=lambda item: item["data"], reverse=True)[:3],
                }
            )
        except (
            OSError,
            HTTPException,
            ValueError,
            TypeError,
            ET.ParseError,
            OverflowError,
            KeyError,
            RecursionError,
        ) as exc:
            if not antiga:
                raise
            print(config["fonte"], "sem consulta válida.", type(exc).__name__, file=sys.stderr)
            fontes.append({**antiga, "tentativa": hoje.isoformat(), "estado": "falha"})
    novo = {"versao": 1, "fontes": fontes}
    validar(novo, hoje)
    return novo


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--validar", action="store_true")
    opcoes = cli.parse_args()
    hoje = datetime.now(timezone.utc).date()
    anterior = json.loads(ARQUIVO.read_text(encoding="utf-8")) if ARQUIVO.exists() else None
    if opcoes.validar:
        validar(anterior, hoje)
        return
    dados = atualizar(anterior, hoje)
    ARQUIVO.write_text(json.dumps(dados, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for f in dados["fontes"]:
        print(f["fonte"], f["estado"], f["atualizado"], len(f["avisos"]))


if __name__ == "__main__":
    main()
