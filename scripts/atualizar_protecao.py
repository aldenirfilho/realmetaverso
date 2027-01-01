"""Coleta restrita de orientações públicas do Procon-SP. Python 3.10+.

O arquivo recebe só título, link institucional e data. Não há coleta de
mensagens, denúncias ou dados de visitantes. Sem credenciais nem dependências.
"""
import argparse
import json
import re
import sys
from http.client import HTTPException
import unicodedata
import xml.etree.ElementTree as ET
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

BASE = "https://www.procon.sp.gov.br/"
FONTE = {"versao": 1, "fonte": "Procon-SP", "origem": BASE + "?s=golpe", "idioma": "pt-BR"}
FEED = BASE + "feed/?s=golpe&post_type=post"
ALVO = Path("protecao/avisos.json")
LIMITE = 750_000
MAXIMO = 5
PERFIL = re.compile(
    r"Procon-SP (?:alerta|orienta|recomenda|ensina|reforça|dá dicas|explica) .{5,121}",
    re.I,
)
TEMA = re.compile(r"\b(?:golpes?|fraudes?|mensagens? falsas?|falsas? mensagens?|phishing)\b", re.I)
EXCLUIR = re.compile(
    r"\b(?:suspeit[oa]s?|acus\w+|den[úu]nc\w+|investig\w+|detid\w+|notific\w+|"
    r"multad\w+|golpistas?|condenad\w+|processad\w+|pris\w+|pres[oa]s?)\b", re.I
)
LINK = re.compile(re.escape(BASE) + r"[a-z][a-z0-9-]{8,175}/")


class SemRedirecionar(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def obter():
    req = Request(FEED, headers={"User-Agent": "Observatorio360X/1.0 (RSS publico)"})
    with build_opener(SemRedirecionar()).open(req, timeout=18) as resposta:
        if resposta.geturl() != FEED or resposta.status != 200:
            raise ValueError("Fonte inesperada")
        return resposta.read(LIMITE + 1)


def permitido(titulo, url):
    # Somente orientações institucionais. Rejeitar marcação, endereços,
    # números, controles invisíveis, nomes de pessoas em notícias e acusações.
    return bool(
        isinstance(titulo, str)
        and isinstance(url, str)
        and LINK.fullmatch(url)
        and PERFIL.fullmatch(titulo)
        and TEMA.search(titulo)
        and not EXCLUIR.search(titulo)
        and all(ch.isalpha() or ch in " -," for ch in titulo)
        and not re.search(r"[0-9]{4,}", url)
        and not re.search(r"\b[A-ZÀ-Ý][a-zà-ÿ]+ [A-ZÀ-Ý][a-zà-ÿ]+\b", titulo)
    )


def ler(raw, hoje):
    if not 0 < len(raw) <= LIMITE:
        raise ValueError("Tamanho fora do limite")
    xml = raw.decode("utf-8-sig", "strict")
    if re.search(r"<!\s*(?:DOCTYPE|ENTITY)", xml, re.I):
        raise ValueError("Declarações XML não permitidas")
    canal = ET.fromstring(xml).find("channel")
    if canal is None or canal.findtext("link", "").rstrip("/") != BASE.rstrip("/"):
        raise ValueError("Canal não reconhecido")
    itens = canal.findall("item")
    if not itens or len(itens) > 100:
        raise ValueError("Feed sem itens ou quantidade inesperada")
    avisos = []
    reconhecidos = 0
    for item in itens:
        titulo = unicodedata.normalize("NFC", " ".join(item.findtext("title", "").split()))
        url = item.findtext("link", "").strip()
        if not LINK.fullmatch(url) or not titulo:
            continue
        instante = parsedate_to_datetime(item.findtext("pubDate", ""))
        if instante.tzinfo is None:
            raise ValueError("Data do RSS sem fuso")
        dia = instante.astimezone(timezone.utc).date()
        if dia > hoje:
            continue
        reconhecidos += 1
        if permitido(titulo, url):
            avisos.append({"titulo": titulo, "url": url, "data": dia.isoformat()})
    if not reconhecidos:
        raise ValueError("Nenhuma notícia institucional reconhecida")
    return avisos


def validar(dados, hoje):
    if type(dados) != dict or set(dados) != set(FONTE) | {"tentativa","atualizado","estado","avisos"}:
        raise ValueError("Estrutura inválida")
    if any(dados[k] != v for k,v in FONTE.items()) or dados["estado"] not in ("ok","falha"):
        raise ValueError("Origem ou estado inválido")
    tentativa = date.fromisoformat(dados["tentativa"])
    atualizado = date.fromisoformat(dados["atualizado"])
    if not atualizado <= tentativa <= hoje or dados["estado"] == "ok" and atualizado != tentativa:
        raise ValueError("Data inválida")
    itens = dados["avisos"]
    if type(itens) != list or not 1 <= len(itens) <= MAXIMO:
        raise ValueError("Quantidade inválida")
    urls = set()
    for item in itens:
        if type(item) != dict or set(item) != {"titulo", "url", "data"}:
            raise ValueError("Aviso inválido")
        if not permitido(item["titulo"],item["url"]) or item["url"] in urls:
            raise ValueError("Aviso não permitido")
        urls.add(item["url"])
        if date.fromisoformat(item["data"]) > atualizado:
            raise ValueError("Data futura")


def atualizar(anterior, hoje, baixar=obter):
    if anterior:
        validar(anterior, hoje)
    try:
        novos = ler(baixar(), hoje)
        # Um RSS válido sem novas orientações preserva a seleção anterior.
        if not novos and not anterior:
            raise ValueError("Sem orientações elegíveis")
    except (OSError, HTTPException, ValueError, TypeError, ET.ParseError, OverflowError) as erro:
        if not anterior:
            raise
        print("Fonte sem leitura válida. Mantida a última seleção.", type(erro).__name__, file=sys.stderr)
        return {**anterior, "tentativa": hoje.isoformat(), "estado": "falha"}
    lista = {i["url"]:i for i in (anterior or {}).get("avisos", []) + novos}
    return {**FONTE, "tentativa":hoje.isoformat(), "atualizado":hoje.isoformat(),
            "estado":"ok", "avisos":sorted(lista.values(), key=lambda i:i["data"], reverse=True)[:MAXIMO]}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--arquivo", type=Path, default=ALVO)
    cli.add_argument("--validar", action="store_true", help="Verifica o JSON local sem consultar a rede")
    args = cli.parse_args()
    hoje = datetime.now(timezone.utc).date()
    anterior = json.loads(args.arquivo.read_text(encoding="utf-8")) if args.arquivo.exists() else None
    if args.validar:
        validar(anterior, hoje)
        return
    dados = atualizar(anterior, hoje)
    validar(dados, hoje)
    args.arquivo.write_text(json.dumps(dados, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
    print(f"Procon-SP · {len(dados['avisos'])} avisos · {dados['estado']}")


if __name__ == "__main__":
    main()
