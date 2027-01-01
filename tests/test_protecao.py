"""Integration checks for the two public editions of Proteção 360X."""

import hashlib
import json
import xml.etree.ElementTree as ET

import pytest

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import NS, Tags


@pytest.mark.parametrize(("prefix", "language"), [("", "pt-BR"), ("en/", "en")])
def test_protecao_discovery_and_map(prefix, language):
    edition = RAIZ / prefix
    page = Tags(edition / "protecao/index.html")
    link = BASE + prefix + "protecao/"
    assert page.matching("html", lang=language)
    assert [m["href"] for m in page.matching("link", rel="canonical")] == [link]
    assert {m["hreflang"] for m in page.matching("link", rel="alternate")} == {"pt-BR", "en", "x-default"}
    ids = [props["id"] for _, props in page.tags if "id" in props]
    assert len(ids) == len(set(ids))
    assert {"golpes", "mapa", "legado", "constituicao", "conselho", "observatorio", "plano"} <= set(ids)
    assert all(a["href"][1:] in ids for a in page.matching("a") if a["href"].startswith("#"))
    assert len(page.matching("a", **{"class": "m-rota"})) == 5
    assert len(page.matching("details")) == 27  # 15 artigos + 12 riscos
    assert not page.matching("form")
    assert len(page.matching("input", type="checkbox")) == 18
    urls = [r.text for r in ET.parse(RAIZ / "sitemap.xml").findall("s:url/s:loc", NS)]
    assert urls.count(link) == 1
    for route in ("ecossistema/", "nexus-360x/"):
        assert link in {x.get("href") for x in Tags(edition / route / "index.html").matching("a")}
    assert "/realmetaverso/" + prefix + "protecao/" in {
        x.get("href") for x in Tags(edition / "index.html").matching("a")
    }
    index = json.loads((edition / "busca/indice.json").read_text(encoding="utf-8"))
    assert sum(row[1] == "protecao/" for row in index) == 1
    assert sum(row[1] == "agentes/#sec-protecao" for row in index) == 1


def test_protecao_integrity():
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    for path in (
        "protecao/",
        "en/protecao/",
        "protecao/estilo.css",
        "protecao/app.js",
        "protecao/ficha.pdf",
        "protecao/avisos.json",
    ):
        assert repr(path) in sw
    pdf = (RAIZ / "protecao/ficha.pdf").read_bytes()
    assert pdf.startswith(b"%PDF-") and len(pdf) < 10000000 and b"/ASCII85Decode" not in pdf
    public = json.loads((RAIZ / "protecao/avisos.json").read_text(encoding="utf-8"))
    for name in ("protecao/index.html", "en/protecao/index.html"):
        html = (RAIZ / name).read_text(encoding="utf-8")
        assert hashlib.sha256(pdf).hexdigest() in html
        assert all(item["url"] in html for item in public["avisos"])
        assert "notion.com" not in html and "/Users/" not in html
