"""Static integration checks for the bilingual anti-fraud workshops."""

import hashlib
import json
import re
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
from zipfile import ZipFile

import pytest

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import NS, Tags

ROUTE = "protecao/oficinas/"
ASSETS = urlsplit(BASE).path + ROUTE
SECTIONS = {"serie", "escudo", "fortaleza", "etica", "arca", "internacional"}
EPISODES = ("01", "02", "03")
EDITIONS = pytest.mark.parametrize(("prefix", "language"), [("", "pt-BR"), ("en/", "en")])


@EDITIONS
def test_oficinas_discovery_and_sections(prefix, language):
    edition = RAIZ / prefix
    page = Tags(edition / ROUTE / "index.html")
    url = BASE + prefix + ROUTE
    assert page.matching("html", lang=language)
    assert [x["href"] for x in page.matching("link", rel="canonical")] == [url]
    assert {x["hreflang"]: x["href"] for x in page.matching("link", rel="alternate")} == {
        "pt-BR": BASE + ROUTE,
        "en": BASE + "en/" + ROUTE,
        "x-default": BASE + ROUTE,
    }
    urls = [item.text for item in ET.parse(RAIZ / "sitemap.xml").findall("s:url/s:loc", NS)]
    assert urls.count(url) == 1
    assert Tags(edition / "protecao/index.html").matching("a", href=url)
    assert Tags(edition / "index.html").matching("a", href=urlsplit(url).path)
    index = json.loads((edition / "busca/indice.json").read_text(encoding="utf-8"))
    assert {ROUTE, *(ROUTE + "#" + key for key in SECTIONS)} <= {row[1] for row in index}

    ids = [attrs["id"] for _, attrs in page.tags if "id" in attrs]
    assert len(ids) == len(set(ids))
    assert SECTIONS <= {s.get("id") for s in page.matching("section")}
    links = {a["href"] for a in page.matching("a")}
    assert {"#" + key for key in SECTIONS} <= links
    assert all(link[1:] in ids for link in links if link.startswith("#"))
    assert not page.matching("form") and not page.matching("input", type="password")
    assert page.matching("link", rel="stylesheet", href=ASSETS + "oficinas.css")
    for script in ("oficinas.js", "painel.js"):
        assert page.matching("script", src=ASSETS + script)
    sources = json.loads((RAIZ / "protecao/internacional.json").read_text(encoding="utf-8"))["fontes"]
    assert {"es", "gb"} <= {source["id"] for source in sources}
    for source in sources:
        assert source["origem"] in links and source["avisos"]
        assert page.matching("ul", id="news-" + source["id"])
        for alert in source["avisos"]:
            assert page.matching("a", href=alert["url"], lang=source["idioma"])


@EDITIONS
def test_oficinas_shared_media_and_archive(prefix, language):
    path = RAIZ / prefix / ROUTE / "index.html"
    page = Tags(path)
    videos = page.matching("video")
    sources = page.matching("source", type="video/mp4")
    captions = page.matching("track", kind="captions", srclang="pt-BR")
    subtitles = page.matching("track", kind="subtitles", srclang="en")
    downloads = {a["href"] for a in page.matching("a") if "download" in a}
    for number, video, source, pt, en in zip(EPISODES, videos, sources, captions, subtitles, strict=True):
        src = ASSETS + "media/" + number
        assert video["poster"] == src + ".webp"
        assert "controls" in video and "autoplay" not in video and video["aria-label"]
        assert source["src"] == src + ".mp4"
        assert pt["src"] == src + ".vtt" and en["src"] == src + ".en.vtt"
        if language == "en":
            assert "default" in en
        assert {src + ext for ext in (".mp4", ".vtt", ".en.vtt")} <= downloads
    assert ASSETS + "arca-360x.zip" in downloads
    archive = (RAIZ / ROUTE / "arca-360x.zip").read_bytes()
    assert hashlib.sha256(archive).hexdigest() in path.read_text(encoding="utf-8")


@pytest.mark.parametrize("number", EPISODES)
def test_oficinas_episode_files(number):
    media = RAIZ / ROUTE / "media"
    with (media / (number + ".mp4")).open("rb") as video:
        assert video.read(8)[4:] == b"ftyp"
    assert (media / (number + ".webp")).read_bytes()[8:12] == b"WEBP"
    for ext in (".vtt", ".en.vtt"):
        text = (media / (number + ext)).read_text(encoding="utf-8")
        header, *cues = text.strip().split("\n\n")
        assert header == "WEBVTT" and cues
        previous = "00:00:00.000"
        for cue in cues:
            timing, words = cue.split("\n", 1)
            start, end = timing.split(" --> ")
            assert all(re.fullmatch(r"\d{2}:[0-5]\d:[0-5]\d\.\d{3}", t) for t in (start, end))
            assert previous <= start < end and words.strip()
            previous = end


def test_oficinas_archive_manifest():
    with ZipFile(RAIZ / ROUTE / "arca-360x.zip") as archive:
        files = set(archive.namelist())
        assert len(files) == len(archive.namelist())
        assert {"LEIA-ME.txt", "ficha.pdf", "carta-pt.txt", "carta-en.txt", "riscos-pt.txt", "riscos-en.txt"} <= files
        assert all(any(name.startswith(n + "-") and name.endswith(".txt") for name in files) for n in EPISODES)
        files.remove("SHA256SUMS.txt")
        manifest = archive.read("SHA256SUMS.txt").decode("utf-8").splitlines()
        expected = [hashlib.sha256(archive.read(name)).hexdigest() + "  " + name for name in files]
        assert sorted(manifest) == sorted(expected)


def test_oficinas_offline_assets():
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    assets = ["oficinas.css", "oficinas.js", "painel.js", *(f"media/{n}.webp" for n in EPISODES)]
    for path in (ROUTE, "en/" + ROUTE, "protecao/internacional.json", *(ROUTE + asset for asset in assets)):
        assert (RAIZ / path).exists() and repr(path) in sw
