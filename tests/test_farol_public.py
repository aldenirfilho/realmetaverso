"""Public FAROL pages, metadata and discovery integration."""

import json
import xml.etree.ElementTree as ET

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import NS, Tags


def test_farol_360x_languages_and_discovery():
    sitemap = ET.parse(RAIZ / "sitemap.xml")
    records = {u.find("s:loc", NS).text: u for u in sitemap.findall("s:url", NS)}
    alternatives = {
        "pt-BR": BASE + "farol-360x/",
        "en": BASE + "en/farol-360x/",
        "x-default": BASE + "farol-360x/",
    }
    for prefix, language in [("", "pt-BR"), ("en/", "en")]:
        url = BASE + prefix + "farol-360x/"
        page = RAIZ / prefix / "farol-360x/index.html"
        tags = Tags(page)
        assert tags.matching("html", lang=language)
        assert BASE + "ar/ecossistema/" in {tag.get("href") for tag in tags.matching("a", hreflang="ar")}
        assert [tag["href"] for tag in tags.matching("link", rel="canonical")] == [url]
        assert {tag["hreflang"]: tag["href"] for tag in tags.matching("link", rel="alternate")} == alternatives
        assert {
            tag.attrib["hreflang"]: tag.attrib["href"] for tag in records[url].findall("h:link", NS)
        } == alternatives
        assert "/realmetaverso/" + prefix + "farol-360x/" in {
            tag.get("href") for tag in Tags(RAIZ / prefix / "index.html").matching("a")
        }
        assert url in {tag.get("href") for tag in Tags(RAIZ / prefix / "ecossistema/index.html").matching("a")}
        assert url in {tag.get("href") for tag in Tags(RAIZ / prefix / "nexus-360x/index.html").matching("a")}
        assert "/realmetaverso/" + prefix + "farol-360x/" in {
            tag.get("href") for tag in Tags(RAIZ / prefix / "global-360x/index.html").matching("a")
        }
        index = json.loads((RAIZ / prefix / "busca/indice.json").read_text(encoding="utf-8"))
        assert any(item[1] == "farol-360x/" for item in index)


def test_farol_offline_cache_and_snapshot():
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    for path in (
        "farol-360x/",
        "en/farol-360x/",
        "farol-360x/farol.css",
        "farol-360x/farol.js",
        "farol-360x/dados/auditoria.json",
    ):
        assert repr(path) in sw
    snapshot = json.loads((RAIZ / "farol-360x/dados/auditoria.json").read_text(encoding="utf-8"))
    assert snapshot["generated_at"]
    assert isinstance(snapshot["checks"], list)
    assert snapshot["sitemap"]["url"] == BASE + "sitemap.xml"
    assert all(item["url"].startswith("https://aldenirfilho.github.io/") for item in snapshot["checks"])
