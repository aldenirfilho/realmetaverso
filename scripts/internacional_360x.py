"""Orientações para consumidores. Apenas metadados oficiais, sem conteúdo de mensagens."""

import argparse
import json
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime
from html import unescape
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
ARQUIVO_AMERICAS = Path("protecao/americas.json")
US = "https://www.usa.gov/identity-theft"
CA = "https://antifraudcentre-centreantifraude.ca/features-vedette/2026/10/spotting-fraud-reperer-fraude-eng.htm"
AR = "https://www.argentina.gob.ar/seguridad/ciberdelito/recomendaciones-para-evitar-estafas-en-internet"
AMERICAS = (
    {"id": "us", "fonte": "USA.gov", "idioma": "en", "origem": US},
    {"id": "ca", "fonte": "CAFC", "idioma": "en", "origem": CA},
    {"id": "ar", "fonte": "Argentina.gob.ar", "idioma": "es", "origem": AR},
)
ARQUIVO_GLOBAL = Path("protecao/global.json")
ZA = "https://www.sanews.gov.za/south-africa/be-vigilant-against-cybercrime-festive-season"
SG = "https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2024-006/"
AU = "https://www.nsw.gov.au/education-and-training/digital-citizenship/online-safety/scams"
GLOBAL = (
    {"id": "za", "fonte": "SAnews", "idioma": "en", "origem": ZA},
    {"id": "sg", "fonte": "CSA", "idioma": "en", "origem": SG},
    {"id": "au", "fonte": "NSW Government", "idioma": "en", "origem": AU},
)
GUIAS = {
    "us": (US, "Identity theft"),
    "ca": (CA, "Spotting fraud in a changing digital landscape"),
    "ar": (AR, "Recomendaciones para evitar estafas en internet"),
    "za": (ZA, "Be vigilant against cybercrime this festive season"),
    "sg": (SG, "Advisory on Detecting and Responding to Deepfake Scams"),
    "au": (AU, "Spotting and avoiding scams"),
}
BDE = "https://clientebancario.bde.es/pcb/es/blog/como-en-el-padel-la-calma-gana-el-punto.html"
TITULO_BDE = "Tómate un tiempo antes de hacer click"
EUROPA = FONTES + ({"id": "bde", "fonte": "Banco de España", "idioma": "es", "origem": BDE},)
BOLETINS = ((ARQUIVO, EUROPA), (ARQUIVO_AMERICAS, AMERICAS), (ARQUIVO_GLOBAL, GLOBAL))
ORIGENS = {fonte["origem"] for _, grupo in BOLETINS for fonte in grupo} | {ES + "/feed"}
LIMITE = 750_000
LINK_ES = re.compile(re.escape(ES) + r"/[a-z][a-z0-9-]{10,150}")
FRAUDE = re.compile(
    r"\b(?:fals[oa]s?|suplanta\w*|fraude\w*|estafa\w*|smishing|phishing)\b",
    re.IGNORECASE,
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
    if url not in ORIGENS:
        raise ValueError("Origem inválida")
    req = Request(url, headers={"User-Agent": "Protecao360X/1.0 (public feeds)"})
    # O primeiro executor tem uma janela curta. O reforço e o modo local toleram respostas lentas.
    espera = 8 if os.environ.get("COLETA_RAPIDA") == "1" else 24
    with build_opener(SemDesvio()).open(req, timeout=espera if url in (ES, ES + "/feed") else 15) as resposta:
        if resposta.status != 200 or resposta.geturl() != url:
            raise ValueError("Resposta inesperada")
        bruto = resposta.read(LIMITE + 1)
    return bruto


def seguro(pais, titulo, url):
    if not isinstance(url, str) or not isinstance(titulo, str) or not 10 <= len(titulo) <= 120:
        return False
    if not all(c.isalpha() or c in " ,-'" for c in titulo):
        return False
    if pais == "bde":
        return url == BDE and titulo == TITULO_BDE
    if pais in GUIAS:
        return (url, titulo) == GUIAS[pais]
    if pais == "gb":
        return url == GB and titulo == "Avoid and report internet scams and phishing"
    return (
        pais == "es"
        and LINK_ES.fullmatch(url) is not None
        and FRAUDE.search(titulo) is not None
        and not EXCLUIR.search(titulo)
        and not re.search(r"[0-9]{4,}", url)
        and not re.search(
            r"\b[A-ZÀ-Ý][a-zà-ÿ]+ [A-ZÀ-Ý][a-zà-ÿ]+\b",
            titulo.replace("Seguridad Social", ""),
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


def incibe_html(bruto, hoje):
    """A listagem oficial é uma segunda via dos mesmos avisos públicos do RSS."""
    if not bruto or len(bruto) > LIMITE:
        raise ValueError("Página vazia ou grande demais")
    texto = bruto.decode("utf-8-sig")
    if f'<link rel="canonical" href="{ES}"' not in texto:
        raise ValueError("URL canônica inesperada")
    avisos = []
    artigos = texto.split("<article ")[1:]
    if not 1 <= len(artigos) <= 100:
        raise ValueError("Listagem inesperada")
    for artigo in artigos:
        bloco, fim, _ = artigo.partition("</article>")
        if not fim or "node--type-content-incibe-avisos" not in bloco[:240]:
            continue
        link = re.search(
            r'<h3>\s*<a href="(/ciudadania/avisos/[a-z0-9-]+)" rel="bookmark" title="([^"]{1,300})">',
            bloco,
        )
        quando = re.search(r"Publicado el (\d{2}/\d{2}/\d{4})\s*</div>", bloco)
        if not link or not quando:
            continue
        url = "https://www.incibe.es" + link[1]
        titulo = unicodedata.normalize("NFC", " ".join(unescape(link[2]).split()))
        dia = datetime.strptime(quando[1], "%d/%m/%Y").date()
        if dia <= hoje and seguro("es", titulo, url):
            avisos.append({"titulo": titulo, "url": url, "data": dia.isoformat()})
    if not avisos:
        raise ValueError("Nenhum aviso confirmável na página alternativa")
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


def revisao_csa(texto):
    """Usar a revisão do aviso em vez da data do rodapé comum ao portal."""
    for bloco in LD_JSON.findall(texto):
        pagina = json.loads(bloco)
        if (
            isinstance(pagina, dict)
            and pagina.get("@type") == "WebPage"
            and seguro("sg", pagina.get("name"), pagina.get("url"))
        ):
            valor = pagina.get("dateModified")
            if isinstance(valor, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z", valor):
                return datetime.fromisoformat(valor[:-1]).date()
    raise ValueError("Revisão do aviso da CSA ausente")


def guia(pais, bruto, hoje):
    """Valor editorial declarado pela fonte. Não inferir uma data do cache HTTP."""
    texto = bruto.decode("utf-8-sig")
    if pais == "bde":
        found = re.search(r'content="fechaModificacion=(\d{4}-\d{2}-\d{2})"', texto)
        if (
            not found
            or f'<link href="{BDE}" rel="canonical"' not in texto
            or f"<h1>{TITULO_BDE}</h1>" not in texto
            or data(found[1]) > hoje
        ):
            raise ValueError("Guia do Banco de España não confirmado")
        return [{"titulo": TITULO_BDE, "url": BDE, "data": found[1]}]
    url, titulo = GUIAS[pais]
    if pais in {"za", "sg", "au"} and f'<link rel="canonical" href="{url}"' not in texto:
        raise ValueError("URL canônica inesperada")
    if not re.search(
        r"<h1\b[^>]*>\s*(?:<span>)?" + re.escape(titulo) + r"(?:</span>)?\s*</h1>",
        texto,
    ):
        raise ValueError("Título não reconhecido")
    if pais == "us":
        found = re.search(
            r'<p id="last-updated">LAST UPDATED:\s*([A-Za-z]+ \d{1,2}, \d{4})\s*</p>',
            texto,
        )
        if not found:
            raise ValueError("Data de revisão ausente")
        dia = datetime.strptime(found[1], "%B %d, %Y").date()
    elif pais == "sg":
        dia = revisao_csa(texto)
    else:
        padrao = (
            r'<time property="dateModified">(\d{4}-\d{2}-\d{2})</time>'
            if pais == "ca"
            else r'<meta property="article:modified_time" content="(\d{4}-\d{2}-\d{2})' + ('"' if pais == "au" else "T")
        )
        found = re.search(padrao, texto)
        if not found:
            raise ValueError("Data de revisão ausente")
        dia = data(found[1])
    if dia > hoje:
        raise ValueError("Revisão futura")
    return [{"titulo": titulo, "url": url, "data": dia.isoformat()}]


def validar(doc, hoje, configuracoes=FONTES):
    if type(doc) != dict or set(doc) != {"versao", "fontes"} or type(doc["versao"]) != int or doc["versao"] != 1:
        raise ValueError("Versão inválida")
    if type(doc["fontes"]) != list or len(doc["fontes"]) != len(configuracoes):
        raise ValueError("Fontes inválidas")
    for config, fonte in zip(configuracoes, doc["fontes"]):
        if type(fonte) != dict or set(fonte) != set(config) | {
            "tentativa",
            "atualizado",
            "estado",
            "avisos",
        }:
            raise ValueError("Formato de fonte inválido")
        if any(fonte[k] != v for k, v in config.items()) or fonte["estado"] not in (
            "ok",
            "falha",
        ):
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


def atualizar(anterior, hoje, baixar=ler_fonte, configuracoes=FONTES, repetir=False):
    if anterior is not None:
        validar(anterior, hoje, configuracoes)
    fontes = []
    for i, config in enumerate(configuracoes):
        antiga = anterior["fontes"][i] if anterior else None
        if repetir and antiga and antiga["estado"] == "ok" and antiga["atualizado"] == hoje.isoformat():
            fontes.append(antiga)
            continue
        try:
            pais = config["id"]
            pagina = False
            try:
                bruto = baixar(ES + "/feed" if pais == "es" else config["origem"])
            except (OSError, HTTPException):
                if pais != "es":
                    raise
                print(
                    "INCIBE · RSS indisponível. Consultando a listagem oficial.",
                    file=sys.stderr,
                )
                bruto = baixar(ES)
                pagina = True
            if not bruto or len(bruto) > LIMITE:
                raise ValueError("Resposta vazia ou grande demais")
            if pagina:
                novos = incibe_html(bruto, hoje)
                print("INCIBE · Listagem HTML validada.")
            elif pais in GUIAS or pais == "bde":
                novos = guia(pais, bruto, hoje)
            else:
                novos = (incibe if pais == "es" else govuk)(bruto, hoje)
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
            print(
                config["fonte"],
                "sem consulta válida.",
                type(exc).__name__,
                file=sys.stderr,
            )
            fontes.append({**antiga, "tentativa": hoje.isoformat(), "estado": "falha"})
    novo = {"versao": 1, "fontes": fontes}
    validar(novo, hoje, configuracoes)
    return novo


def sem_cobertura(fontes, hoje):
    """Espanha tem dois canais independentes. Nunca atribua a leitura de um ao outro."""
    confirmadas = {f["id"] for f in fontes if f["estado"] == "ok" and data(f["atualizado"]) == hoje}
    canais = {
        "Espanha": {"es", "bde"},
        "Reino Unido": {"gb"},
        "Estados Unidos": {"us"},
        "Canadá": {"ca"},
        "Argentina": {"ar"},
        "África do Sul": {"za"},
        "Singapura": {"sg"},
        "Austrália": {"au"},
    }
    return [nome for nome, ids in canais.items() if not ids & confirmadas]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--validar", action="store_true")
    cli.add_argument(
        "--repetir-falhas",
        action="store_true",
        help="Apenas fontes pendentes do primeiro executor",
    )
    cli.add_argument(
        "--exigir-sucesso",
        action="store_true",
        help="Encerrar com erro se faltar alguma fonte",
    )
    cli.add_argument(
        "--exigir-cobertura",
        action="store_true",
        help="Exigir leitura válida em cada país e informar falhas individuais",
    )
    opcoes = cli.parse_args()
    hoje = datetime.now(timezone.utc).date()
    incompletas = []
    todas = []
    for arquivo, configuracoes in BOLETINS:
        anterior = json.loads(arquivo.read_text(encoding="utf-8")) if arquivo.exists() else None
        if opcoes.validar:
            validar(anterior, hoje, configuracoes)
            dados = anterior
        else:
            dados = atualizar(anterior, hoje, ler_fonte, configuracoes, opcoes.repetir_falhas)
            arquivo.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        todas.extend(dados["fontes"])
        for f in dados["fontes"]:
            print(f["fonte"], f["estado"], f["atualizado"], len(f["avisos"]))
            if f["estado"] != "ok" or data(f["atualizado"]) != hoje:
                incompletas.append(f["fonte"])
    if opcoes.exigir_cobertura:
        faltam = sem_cobertura(todas, hoje)
        if faltam:
            sys.exit("Países sem cobertura atualizada: " + ", ".join(faltam))
        if incompletas:
            print(
                "::warning::A edição anterior foi preservada em "
                + ", ".join(incompletas)
                + ". A outra fonte espanhola respondeu. Confira o histórico individual."
            )
        print("Coleta válida nos oito países.")
    if opcoes.exigir_sucesso and incompletas:
        sys.exit("Sem nova leitura válida de " + ", ".join(incompletas))


if __name__ == "__main__":
    main()
