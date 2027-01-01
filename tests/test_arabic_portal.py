"""Discovery and accessibility checks for the introductory Arabic edition."""

import xml.etree.ElementTree as ET
from html.parser import HTMLParser

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE, _alvo_local

NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "h": "http://www.w3.org/1999/xhtml"}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def get(self, tag, **attrs):
        return [d for t, d in self.tags if t == tag and all(d.get(k) == v for k, v in attrs.items())]


def test_arabic_pages_are_indexable_and_cached():
    urls = {u.find("s:loc", NS).text: u for u in ET.parse(RAIZ / "sitemap.xml").getroot().findall("s:url", NS)}
    cached = (RAIZ / "sw.js").read_text(encoding="utf-8")
    pages = sorted((RAIZ / "ar").rglob("index.html"))
    assert len(pages) >= 5
    for p in pages:
        slug = p.relative_to(RAIZ).as_posix().removesuffix("index.html")
        info = Page(p)
        assert info.get("html", lang="ar", dir="rtl")
        assert info.get("link", rel="canonical")[0]["href"] == BASE + slug
        assert info.get("meta", name="description")[0]["content"]
        assert BASE + slug in urls
        assert repr(slug) in cached
        assert not any("noindex" in m.get("content", "").lower() for m in info.get("meta", name="robots"))
        ids = [d["id"] for _, d in info.tags if d.get("id")]
        assert len(ids) == len(set(ids)), p
        for a in info.get("a") + info.get("link") + info.get("img") + info.get("script"):
            value = a.get("href") or a.get("src")
            if not value:
                continue
            target = _alvo_local(p, value, RAIZ)
            assert target is None or target.resolve().exists(), (p, value)


def test_arabic_alternatives_are_reciprocal():
    records = {u.find("s:loc", NS).text: u for u in ET.parse(RAIZ / "sitemap.xml").getroot().findall("s:url", NS)}
    for p in sorted((RAIZ / "ar").rglob("index.html")):
        slug = p.relative_to(RAIZ).as_posix().removesuffix("index.html")
        links = Page(p).get("link", rel="alternate")
        if not links:
            continue  # Radar/axiom collection are new regional pages, not equivalent copies.
        expected = {d["hreflang"]: d["href"] for d in links}
        assert expected["ar"] == BASE + slug
        for url in set(expected.values()):
            other = records[url]
            alternates = {v.attrib["hreflang"]: v.attrib["href"] for v in other.findall("h:link", NS)}
            assert alternates == expected, url
            local = RAIZ / (url.removeprefix(BASE) + "index.html")
            alt = {v["hreflang"]: v["href"] for v in Page(local).get("link", rel="alternate")}
            assert alt == expected, url
