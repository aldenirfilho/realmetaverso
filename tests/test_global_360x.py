"""Checks the bilingual global directory, Radar and CINEMA route contract."""
import json
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://aldenirfilho.github.io/realmetaverso/"
ROUTES = (
    "global-360x/",
    "cinema-360x/",
    "radar-360x/",
    "radar-360x/buscas/",
    "radar-360x/pautas/",
    "radar-360x/arquivo/",
    "radar-360x/metodo/",
)


class Page(HTMLParser):
    def __init__(self, route):
        super().__init__()
        self.lang = None
        self.canonical = []
        self.alternates = {}
        self.links = []
        self.feed((ROOT / route / "index.html").read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate" and "hreflang" in a:
            self.alternates[a["hreflang"]] = a.get("href")
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])


def test_bilingual_routes_and_sitemap():
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
    xml = ET.parse(ROOT / "sitemap.xml")
    entries = {e.find("s:loc", ns).text: e for e in xml.findall("s:url", ns)}
    for route in ROUTES:
        pt = BASE + route
        en = BASE + "en/" + route
        alternate = {"pt-BR": pt, "en": en, "x-default": pt}
        for url, lang in ((pt, "pt-BR"), (en, "en")):
            relative = url.removeprefix(BASE)
            page = Page(relative)
            assert page.lang == lang
            assert page.canonical == [url]
            assert page.alternates == alternate
            assert url in entries
            links = entries[url].findall("x:link", ns)
            assert {a.attrib["hreflang"]: a.attrib["href"] for a in links} == alternate
            peer = en if lang == "pt-BR" else pt
            assert peer in {urljoin(url, a) for a in page.links}, relative


def test_bilingual_routes_in_search_and_offline():
    worker = (ROOT / "sw.js").read_text()
    essential = worker.split("const ESSENCIAIS = [", 1)[1].split("];", 1)[0]
    cached = set(re.findall(r"'([^']+)'", essential))
    for lang in ("", "en/"):
        index = json.loads((ROOT / lang / "busca/indice.json").read_text())
        assert all(isinstance(item, list) and len(item) == 4 for item in index)
        indexed = {item[1].split("#", 1)[0] for item in index}
        for route in ROUTES:
            assert lang + route in cached
            assert route in indexed
        home = Page(lang)
        assert "/" + BASE.split("/", 3)[3] + lang + "global-360x/" in home.links
    for script in ("dados.js", "radar.js", "estudio.js", "pautas.js"):
        path = "en/cinema-360x/" + script
        assert path in cached and (ROOT / path).is_file()
