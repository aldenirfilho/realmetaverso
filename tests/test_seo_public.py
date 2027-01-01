"""Checks for the public directory and search-engine discovery."""

import json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE

NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "h": "http://www.w3.org/1999/xhtml"}


class Tags(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def matching(self, tag, **attrs):
        return [d for t, d in self.tags if t == tag and all(d.get(k) == v for k, v in attrs.items())]


def test_sitemap_metadata_and_uniqueness():
    sitemap = ET.parse(RAIZ / "sitemap.xml")
    urls = [u.text for u in sitemap.findall("s:url/s:loc", NS)]
    assert len(urls) == len(set(urls))
    for url in urls:
        path = url.removeprefix(BASE)
        file = RAIZ / (path + "index.html" if not path or path.endswith("/") else path)
        tags = Tags(file)
        assert [x["href"] for x in tags.matching("link", rel="canonical")] == [url], file
        assert tags.matching("meta", name="description")[0]["content"], file
        for meta in tags.matching("meta", name="robots") + tags.matching("meta", name="googlebot"):
            assert "noindex" not in meta.get("content", "").lower(), file


def test_public_directory_languages_links_and_cache():
    sitemap = ET.parse(RAIZ / "sitemap.xml")
    records = {u.find("s:loc", NS).text: u for u in sitemap.findall("s:url", NS)}
    alternatives = {"pt-BR": BASE + "ecossistema/", "en": BASE + "en/ecossistema/", "x-default": BASE + "ecossistema/"}
    alternatives["ar"] = BASE + "ar/ecossistema/"
    for prefix, lang in [("", "pt-BR"), ("en/", "en")]:
        url = BASE + prefix + "ecossistema/"
        page = RAIZ / prefix / "ecossistema/index.html"
        tags = Tags(page)
        links = {x.get("href") for x in tags.matching("a")}
        assert tags.matching("html", lang=lang)
        assert {x["hreflang"]: x["href"] for x in tags.matching("link", rel="alternate")} == alternatives
        assert {x.attrib["hreflang"]: x.attrib["href"] for x in records[url].findall("h:link", NS)} == alternatives
        assert "https://aldenirfilho.github.io/NEXUS-360-X-IA/" in links
        assert "https://aldenirfilho.github.io/projeto-360x-mundo/" in links
        assert "https://aldenirfilho.github.io/PARADOXOS-INEXORAVEIS/" in links
        assert BASE + prefix + "busca/" in links
        assert url in {x.get("href") for x in Tags(RAIZ / prefix / "nexus-360x/index.html").matching("a")}
        assert "/realmetaverso/" + prefix + "ecossistema/" in {
            x.get("href") for x in Tags(RAIZ / prefix / "index.html").matching("a")
        }
        index = json.loads((RAIZ / prefix / "busca/indice.json").read_text(encoding="utf-8"))
        assert any(item[1] == "ecossistema/" for item in index)
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    assert all(repr(path) in sw for path in ("ecossistema/", "en/ecossistema/", "ecossistema/diretorio.css"))
