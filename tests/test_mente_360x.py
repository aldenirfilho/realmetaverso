"""Protege os sete eixos, o axioma aprovado e a descoberta do MENTE 360X."""

import json
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

RAIZ = Path(__file__).resolve().parents[1]
BASE = "https://aldenirfilho.github.io/realmetaverso/"
AXIOMA = (
    "A verdadeira grandeza do ser humano não começa no domínio sobre outras pessoas, "
    "mas na capacidade de compreender, educar e governar a própria mente, "
    "subordinando seus pensamentos, impulsos e talentos à honra, ao amor e à dignidade."
)
EIXOS = {"neuroplasticidade", "subconsciente", "tdah", "aprendizagem", "emocional", "fe", "honra"}


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.checkboxes = 0

    def handle_starttag(self, tag, attrs):
        dados = dict(attrs)
        if dados.get("id"):
            self.ids.append(dados["id"])
        if dados.get("href"):
            self.links.append(dados["href"])
        if tag == "input":
            assert dados.get("type") == "checkbox"
            assert "name" not in dados
            self.checkboxes += 1


def test_mente_bilingue_com_sete_eixos_e_exercicio_privado():
    for prefixo in ("", "en/"):
        caminho = prefixo + "mente-360x/"
        texto = (RAIZ / caminho / "index.html").read_text()
        pagina = Pagina()
        pagina.feed(texto)
        assert len(pagina.ids) == len(set(pagina.ids))
        assert EIXOS | {"eixos", "axioma", "pratica", "limites", "conexoes"} <= set(pagina.ids)
        assert all("#" + eixo in pagina.links for eixo in EIXOS)
        assert all(link[1:] in pagina.ids for link in pagina.links if link.startswith("#"))
        assert pagina.checkboxes == 5
        assert BASE + caminho in pagina.links
        assert BASE + prefixo + "nexus-360x/" in pagina.links
        assert "https://aldenirfilho.github.io/NEXUS-360-X-IA/" in pagina.links
        assert "https://pubmed.ncbi.nlm.nih.gov/" in texto
        assert "https://www.nimh.nih.gov/" in texto
    script = (RAIZ / "mente-360x/mente.js").read_text()
    for api in ("fetch(", "XMLHttpRequest", "localStorage", "sessionStorage", "sendBeacon"):
        assert api not in script


def test_mente_axioma_e_integracao():
    portal = "mente-360x/"
    texto = (RAIZ / portal / "index.html").read_text()
    assert AXIOMA in texto
    acervo = json.loads((RAIZ / "radar-360x/acervo/axiomas.json").read_text())
    entrada = next(x for x in acervo if x["id"] == "dominio-interior")
    assert entrada["texto"] == AXIOMA
    assert entrada["href"] == portal + "#axioma"
    assert AXIOMA in (RAIZ / "radar-360x/acervo/index.html").read_text()
    mapa = ElementTree.parse(RAIZ / "sitemap.xml")
    urls = [x.text for x in mapa.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    cache = (RAIZ / "sw.js").read_text()
    for prefixo in ("", "en/"):
        caminho = prefixo + portal
        assert urls.count(BASE + caminho) == 1
        assert f"'{caminho}'" in cache
        for pagina in ("ecossistema", "nexus-360x"):
            assert BASE + caminho in (RAIZ / prefixo / pagina / "index.html").read_text()
        assert f"/realmetaverso/{caminho}" in (RAIZ / prefixo / "global-360x/index.html").read_text()
    for arquivo in ("mente.css", "mente.js"):
        assert f"'{portal}{arquivo}'" in cache
        assert (RAIZ / portal / arquivo).exists()
