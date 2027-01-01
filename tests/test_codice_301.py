"""Integração estática do Códice 301: conteúdo, descoberta e leitura sem internet."""

import json
import re
import xml.etree.ElementTree as ET

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import NS, Tags

ROTA = "codice-301/"
PASTA = RAIZ / ROTA


def _constante(nome):
    fonte = (PASTA / "dados.js").read_text(encoding="utf-8")
    return json.loads(re.search(rf"const {nome}=(\[.*?\]);\n", fonte, re.DOTALL)[1])


def test_codice_301_tem_301_algoritmos_unicos():
    licoes, situacoes, fontes = _constante("PR"), _constante("FR"), _constante("SRC")
    assert (len(licoes), len(situacoes), len(fontes)) == (43, 7, 4)
    assert all(len(licao[4]) == 7 and licao[0] in range(4) for licao in licoes)
    textos = [texto for licao in licoes for texto in licao[4]]
    assert len(textos) == len(set(textos)) == 301
    assert len({ideograma[0] for ideograma in _constante("KJ")}) == 26


def test_codice_301_descoberta_e_secoes():
    pagina = Tags(PASTA / "index.html")
    assert pagina.matching("html", lang="pt-BR")
    assert [x["href"] for x in pagina.matching("link", rel="canonical")] == [BASE + ROTA]
    enderecos = [u.text for u in ET.parse(RAIZ / "sitemap.xml").findall("s:url/s:loc", NS)]
    assert enderecos.count(BASE + ROTA) == 1
    assert Tags(RAIZ / "index.html").matching("a", href="/realmetaverso/" + ROTA)
    indice = json.loads((RAIZ / "busca/indice.json").read_text(encoding="utf-8"))
    secoes = {"lista", "cifras", "familia"}
    assert {ROTA, *(f"{ROTA}#{s}" for s in secoes)} <= {linha[1] for linha in indice}
    ids = [atributos["id"] for _, atributos in pagina.tags if "id" in atributos]
    assert len(ids) == len(set(ids)) and secoes <= set(ids)


def test_codice_301_sem_rede_externa_e_com_aviso():
    pagina = (PASTA / "index.html").read_text(encoding="utf-8")
    assert "connect-src 'self'" in pagina and "form-action 'none'" in pagina
    assert "Não use para segredo, denúncia ou assunto de crime" in pagina
    for nome in ("codice-301.js", "dados.js", "codice-301.css"):
        codigo = (PASTA / nome).read_text(encoding="utf-8")
        assert not re.search(r"https?://|fetch\(|XMLHttpRequest|sendBeacon|WebSocket", codigo), nome
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    recursos = ("", "codice-301.css", "codice-301.js", "dados.js")
    assert all(repr(ROTA + recurso) in sw for recurso in recursos)
    assert "'assets/fonts/noto-serif-jp-codice-301.woff2'" in sw
