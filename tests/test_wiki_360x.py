"""Verifica navegação, acervo, localização e descoberta da Wiki."""

import json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

BASE = "https://aldenirfilho.github.io/realmetaverso/"
RAIZ = Path(__file__).resolve().parents[1]
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "h": "http://www.w3.org/1999/xhtml"}
ABAS = {"realmetaverso", "aldenirmed", "fontes", "idiomas", "wikipedia"}


class Tags(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def matching(self, tag, **attrs):
        return [d for t, d in self.tags if t == tag and all(d.get(k) == v for k, v in attrs.items())]


def test_wiki_pages_and_navigation():
    alternates = {"pt-BR": BASE + "wiki/", "en": BASE + "en/wiki/", "x-default": BASE + "wiki/"}
    for prefix, lang in [("", "pt-BR"), ("en/", "en")]:
        url = BASE + prefix + "wiki/"
        raw = (RAIZ / prefix / "wiki/index.html").read_text(encoding="utf-8")
        tags = Tags(raw)
        ids = [d["id"] for _, d in tags.tags if d.get("id")]
        links = {d.get("href", "") for d in tags.matching("a")}
        assert len(ids) == len(set(ids)) and ABAS.issubset(ids)
        assert all(link[1:] in ids for link in links if link.startswith("#"))
        assert tags.matching("html", lang=lang)
        assert [d["href"] for d in tags.matching("link", rel="canonical")] == [url]
        assert {d["hreflang"]: d["href"] for d in tags.matching("link", rel="alternate")} == alternates
        assert sum("data-entry" in d for t, d in tags.tags if t == "li") == 12
        assert "https://aldenirfilho.github.io/NEXUS-360-X-IA/" in links
        assert any(link.startswith("https://aldenirfilho.github.io/aldenirmed89/") for link in links)
        assert any("Crit%C3%A9rios_de_notoriedade" in link for link in links)
        assert not tags.matching("form", action="https://pt.wikipedia.org")
        assert "noindex" not in tags.matching("meta", name="robots")[0]["content"]
        assert url in {
            d.get("href") for d in Tags((RAIZ / prefix / "ecossistema/index.html").read_text()).matching("a")
        }
        assert url in {d.get("href") for d in Tags((RAIZ / prefix / "nexus-360x/index.html").read_text()).matching("a")}
        assert "/realmetaverso/" + prefix + "wiki/" in {
            d.get("href") for d in Tags((RAIZ / prefix / "index.html").read_text()).matching("a")
        }
        start = raw.index('<script type="application/ld+json">') + len('<script type="application/ld+json">')
        structured = json.loads(raw[start : raw.index("</script>", start)])
        assert structured["url"] == url
        assert len(structured["mainEntity"]["itemListElement"]) == 12


def test_wiki_sitemap_and_cache():
    sitemap = ET.parse(RAIZ / "sitemap.xml")
    records = [u.find("s:loc", NS).text for u in sitemap.findall("s:url", NS)]
    assert records.count(BASE + "wiki/") == records.count(BASE + "en/wiki/") == 1
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    assert all(repr(p) in sw for p in ("wiki/", "en/wiki/", "wiki/wiki.css", "wiki/wiki.js"))


def test_wiki_search_global_and_review_profile():
    sections = json.loads((RAIZ / "agentes/dados/secoes.json").read_text(encoding="utf-8"))
    profile = [row for row in sections if row["id"] == "sec-wiki-360x"]
    assert len(profile) == 1 and profile[0]["fonte"] == "wiki/"
    for prefix in ("", "en/"):
        rows = json.loads((RAIZ / prefix / "busca/indice.json").read_text(encoding="utf-8"))
        assert any(row[1] == "wiki/" for row in rows)
        if not prefix:
            assert any(row[1] == "agentes/#sec-wiki-360x" for row in rows)
    for prefix in ("", "en/", "zh/"):
        tags = Tags((RAIZ / prefix / "global-360x/index.html").read_text(encoding="utf-8"))
        links = {d.get("href", "") for d in tags.matching("a")}
        assert {"/realmetaverso/wiki/", "/realmetaverso/en/wiki/"}.issubset(links)
