"""Preserva os textos aprovados e os caminhos públicos do RESGATE 360X."""

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

RAIZ = Path(__file__).resolve().parents[1]
BASE = "https://aldenirfilho.github.io/realmetaverso/"
COROLARIOS = (
    "Desejar o bem não substitui agir pelo bem.",
    "A cooperação multiplica a capacidade individual de ajudar.",
    "A duração de uma injustiça não a torna menos grave.",
    "Uma sociedade não deve naturalizar o abandono de seus membros.",
    "A ajuda deve preservar a autonomia, a liberdade e a honra de quem sofre.",
    "A compaixão deve, sempre que possível, transformar-se em ações concretas.",
    "A solidariedade não deve desaparecer quando o sofrimento deixa de ser novidade.",
)
ABAS = {
    "inicio",
    "axioma",
    "corolarios",
    "rede",
    "pedir-ajuda",
    "voluntariado",
    "bolsa",
    "transparencia",
    "pesquisas",
    "piloto",
}


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.tags = []

    def handle_starttag(self, tag, attrs):
        self.tags.append(tag)
        dados = dict(attrs)
        if dados.get("id"):
            self.ids.append(dados["id"])
        if tag in ("a", "link") and dados.get("href"):
            self.links.append(dados["href"])


def test_portal_resgate_texto_e_abas():
    pt = (RAIZ / "resgate-360x/index.html").read_text()
    assert "A Solidariedade Além das Palavras" in pt
    assert all(c in pt for c in COROLARIOS)
    assert "As pessoas enviam cartas de apoio, mensagens de boa sorte e palavras de conforto" in pt
    for caminho in ("resgate-360x/", "en/resgate-360x/"):
        texto = (RAIZ / caminho / "index.html").read_text()
        pagina = Pagina()
        pagina.feed(texto)
        assert len(pagina.ids) == len(set(pagina.ids))
        assert ABAS.issubset(pagina.ids)
        assert all(urlsplit(link).fragment in pagina.ids for link in pagina.links if link.startswith("#"))
        assert BASE + caminho in pagina.links
        assert "form" not in pagina.tags
        assert any("google.com/search?" in link for link in pagina.links)


def test_resgate_integrado_ao_acervo_e_sitemap():
    portal = "resgate-360x/"
    mapa = ElementTree.parse(RAIZ / "sitemap.xml")
    urls = {node.text for node in mapa.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    sw = (RAIZ / "sw.js").read_text()
    for caminho in (portal, "en/" + portal):
        assert BASE + caminho in urls
        assert f"'{caminho}'" in sw
    acervo = json.loads((RAIZ / "radar-360x/acervo/axiomas.json").read_text())
    entrada = next(x for x in acervo if x["id"] == "solidariedade")
    assert entrada["href"] == portal + "#axioma"
    assert entrada["texto"] in (RAIZ / portal / "index.html").read_text()
    assert "../resgate-360x/#bolsa" in (RAIZ / "constituicao-arcana/index.html").read_text()


def test_fase_dois_resgate_prontidao_e_protecao():
    abas_fase_dois = {"preparacao", "rota-sobral", "protocolo", "simulacoes", "painel-piloto"}
    for caminho in ("resgate-360x/", "en/resgate-360x/"):
        texto = (RAIZ / caminho / "index.html").read_text()
        pagina = Pagina()
        pagina.feed(texto)
        assert abas_fase_dois.issubset(pagina.ids)
        assert all("#" + aba in pagina.links for aba in abas_fase_dois)
        assert texto.count("data-gate autocomplete") == 6
        assert pagina.tags.count("details") == 3
        assert pagina.tags.count("input") == 6
        assert texto.count('type="checkbox"') == 6
        assert "form" not in pagina.tags
        assert "localStorage" not in texto and "sessionStorage" not in texto
        assert "fetch(" not in texto and "XMLHttpRequest" not in texto
        assert 'id="gate-result" role="status" aria-live="polite"' in texto
        assert "formal" in texto and ("Sem dados" in texto or "No data" in texto)
