"""Checks for the bilingual, public defensive intelligence observatory."""

import json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://aldenirfilho.github.io/realmetaverso/"
NS = {
    "s": "http://www.sitemaps.org/schemas/sitemap/0.9",
    "h": "http://www.w3.org/1999/xhtml",
}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


def test_portal_accessibility_scope_and_languages():
    alternatives = {
        "pt-BR": BASE + "vigia-dark-360x/",
        "en": BASE + "en/vigia-dark-360x/",
    }
    alternatives["x-default"] = alternatives["pt-BR"]
    for prefix, lang in [("", "pt-BR"), ("en/", "en")]:
        page = Page(ROOT / prefix / "vigia-dark-360x/index.html")
        ids = [attrs["id"] for _, attrs in page.tags if "id" in attrs]
        assert len(ids) == len(set(ids))
        assert {"radar", "atlas", "hospital", "resposta", "fontes", "etica"} <= set(ids)
        links = [attrs for tag, attrs in page.tags if tag == "a"]
        assert all(a["href"][1:] in ids for a in links if a["href"].startswith("#"))
        assert all("noopener" in a.get("rel", "") for a in links if a.get("target") == "_blank")
        assert any(attrs.get("lang") == lang for tag, attrs in page.tags if tag == "html")
        assert {
            a["hreflang"]: a["href"] for tag, a in page.tags if tag == "link" and a.get("rel") == "alternate"
        } == alternatives
        assert sum("data-threat" in a for _, a in page.tags) == 7
        assert sum("data-check" in a for _, a in page.tags) == 8
        assert not any(tag == "form" for tag, _ in page.tags)
        assert not any(".onion" in a.get("href", "") for a in links)
        assert not any(a.get("type") in {"password", "email", "file"} for tag, a in page.tags if tag == "input")


def test_integration_search_sitemap_and_cache():
    sitemap = ET.parse(ROOT / "sitemap.xml")
    urls = [node.text for node in sitemap.findall("s:url/s:loc", NS)]
    for prefix in ("", "en/"):
        url = BASE + prefix + "vigia-dark-360x/"
        assert urls.count(url) == 1
        for path in ("ecossistema/index.html", "nexus-360x/index.html"):
            page = Page(ROOT / prefix / path)
            assert url in {attrs.get("href") for tag, attrs in page.tags if tag == "a"}
        rows = json.loads((ROOT / prefix / "busca/indice.json").read_text(encoding="utf-8"))
        assert sum(row[1] == "vigia-dark-360x/" for row in rows) == 1
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")
    assert all(
        repr(path) in sw
        for path in (
            "vigia-dark-360x/",
            "en/vigia-dark-360x/",
            "vigia-dark-360x/vigia.css",
            "vigia-dark-360x/vigia.js",
        )
    )


def test_no_script_network_or_persistence():
    script = (ROOT / "vigia-dark-360x/vigia.js").read_text(encoding="utf-8")
    assert all(
        token not in script
        for token in (
            "fetch(",
            "XMLHttpRequest",
            "localStorage",
            "sessionStorage",
            "document.cookie",
            "sendBeacon",
            "WebSocket",
        )
    )
