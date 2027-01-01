"""Integration checks for the bilingual help page, trusted circle and digital self-defense school."""

import json
import re
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

import pytest

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import NS, Tags

ROUTE = "protecao/defesa/"
ASSETS = urlsplit(BASE).path + ROUTE
SECTIONS = {"sos", "rede", "simulador", "sucessao", "americas", "escola"}
LESSONS = ("04", "05", "06")
EDITIONS = pytest.mark.parametrize("prefix", ["", "en/"])


@EDITIONS
def test_defesa_navigation(prefix):
    edition = RAIZ / prefix
    page = Tags(edition / ROUTE / "index.html")
    url = BASE + prefix + ROUTE
    peer = BASE + ("" if prefix else "en/") + ROUTE
    assert page.matching("html", lang="en" if prefix else "pt-BR")
    assert page.matching("a", href=urlsplit(peer).path, hreflang="pt-BR" if prefix else "en")
    title = "Digital self-defense" if prefix else "Autodefesa digital"
    assert title in page.matching("meta", property="og:title")[0]["content"]
    assert [link["href"] for link in page.matching("link", rel="canonical")] == [url]
    assert {link["hreflang"]: link["href"] for link in page.matching("link", rel="alternate")} == {
        "pt-BR": BASE + ROUTE,
        "en": BASE + "en/" + ROUTE,
        "x-default": BASE + ROUTE,
    }
    locations = [node.text for node in ET.parse(RAIZ / "sitemap.xml").findall("s:url/s:loc", NS)]
    assert locations.count(url) == 1
    dest = urlsplit(url).path
    assert Tags(edition / "index.html").matching("a", href=dest + "#sos")
    for parent in ("protecao/", "protecao/oficinas/"):
        links = {a["href"] for a in Tags(edition / parent / "index.html").matching("a")}
        assert {dest + "#" + section for section in ("sos", "escola", "americas")} <= links
    index = json.loads((edition / "busca/indice.json").read_text(encoding="utf-8"))
    assert {ROUTE, *(ROUTE + "#" + section for section in SECTIONS)} <= {row[1] for row in index}
    ids = [attrs["id"] for _, attrs in page.tags if "id" in attrs]
    assert len(ids) == len(set(ids))
    assert SECTIONS <= {section.get("id") for section in page.matching("section")}
    anchors = {a["href"][1:] for a in page.matching("a") if a["href"].startswith("#")}
    assert SECTIONS <= anchors <= set(ids)


@EDITIONS
def test_defesa_help_and_privacy(prefix):
    page = Tags(RAIZ / prefix / ROUTE / "index.html")
    assert page.matching("a", href="#ocorreu")
    assert {f"caso-{i}" for i in range(1, 6)} <= {el.get("id") for el in page.matching("details")}
    assert {"urgency", "helper-A", "helper-B", "collection", "trigger", "rights"} <= {
        el.get("id") for el in page.matching("select")
    }
    assert {"agreement", "card", "save-plan", "calendar"} <= {el.get("id") for el in page.matching("button")}
    assert page.matching("div", id="treino")
    assert not page.matching("form") and not page.matching("textarea")
    assert page.matching("input", type="file", id="load-plan", accept=".json")
    assert all(el.get("type") in ("checkbox", "file") for el in page.matching("input"))
    assert page.matching("meta", name="referrer", content="no-referrer")
    policy = page.matching("meta", **{"http-equiv": "Content-Security-Policy"})[0]["content"]
    for rule in ("default-src 'none'", "script-src 'self'", "form-action 'none'", "media-src 'self'"):
        assert rule in {directive.strip() for directive in policy.split(";")}
    assert page.matching("link", rel="stylesheet", href=ASSETS + "defesa.css")
    for script in ("defesa.js", "simulador.js"):
        assert page.matching("script", src=ASSETS + script)


@EDITIONS
def test_defesa_americas_fallback(prefix):
    page = Tags(RAIZ / prefix / ROUTE / "index.html")
    sources = json.loads((RAIZ / "protecao/americas.json").read_text(encoding="utf-8"))["fontes"]
    allowed = {"us": "www.usa.gov", "ca": "antifraudcentre-centreantifraude.ca", "ar": "www.argentina.gob.ar"}
    assert set(allowed) <= {s["id"] for s in sources}
    local = urlsplit(BASE).path + prefix + "protecao/"
    assert page.matching("a", href=local + "#observatorio")
    assert page.matching("a", href=local + "oficinas/#internacional")
    assert page.matching("button", id="refresh")
    assert page.matching("p", id="refresh-result", role="status")
    assert page.matching("script", src=urlsplit(BASE).path + "protecao/oficinas/painel.js")
    for source in sources:
        assert page.matching("ul", id="news-" + source["id"])
        status = page.matching("p", id="date-" + source["id"])[0]
        assert status["data-date"] == source["atualizado"]
        assert status["data-attempt"] == source["tentativa"]
        assert status["data-state"] == source["estado"]
        assert page.matching("a", href=source["origem"])
        assert source["avisos"]
        for article in source["avisos"]:
            url = urlsplit(article["url"])
            assert url.scheme == "https"
            if source["id"] in allowed:
                assert url.netloc == allowed[source["id"]]
            assert page.matching("a", href=article["url"], lang=source["idioma"])


@EDITIONS
def test_defesa_players(prefix):
    page = Tags(RAIZ / prefix / ROUTE / "index.html")
    assert page.matching("a", href=urlsplit(BASE).path + prefix + "protecao/oficinas/#serie")
    assert page.matching("progress", id="course-progress", max=str(len(LESSONS)))
    quizzes = [el for el in page.matching("div") if "data-answer" in el]
    assert len(quizzes) == len(LESSONS)
    assert all(q["data-answer"] in {"0", "1"} and q["data-why"].strip() for q in quizzes)
    assert len(page.matching("div", lang="pt-BR")) == len(LESSONS)
    videos = page.matching("video")
    sources = page.matching("source", type="video/mp4")
    pt = page.matching("track", kind="captions", srclang="pt-BR")
    en = page.matching("track", kind="subtitles", srclang="en")
    downloads = {a["href"] for a in page.matching("a") if "download" in a}
    for n, video, source, captions, subtitles in zip(LESSONS, videos, sources, pt, en, strict=True):
        src = ASSETS + "media/" + n
        assert video["poster"] == src + ".webp" and video["aria-label"].strip()
        assert "controls" in video and "autoplay" not in video and video["preload"] == "none"
        assert source["src"] == src + ".mp4"
        assert captions["src"] == src + ".vtt" and subtitles["src"] == src + ".en.vtt"
        if prefix:
            assert "default" in subtitles
        assert {src + ext for ext in (".mp4", ".vtt", ".en.vtt")} <= downloads


@pytest.mark.parametrize("number", LESSONS)
def test_defesa_media_and_cues(number):
    media = RAIZ / ROUTE / "media"
    with (media / (number + ".mp4")).open("rb") as f:
        header = f.read(65536)
    assert header[4:8] == b"ftyp" and b"moov" in header
    with (media / (number + ".webp")).open("rb") as f:
        header = f.read(12)
    assert header[:4] == b"RIFF" and header[8:] == b"WEBP"
    for ext in (".vtt", ".en.vtt"):
        text = (media / (number + ext)).read_text(encoding="utf-8")
        marker, *cues = text.strip().split("\n\n")
        assert marker == "WEBVTT" and cues
        previous = "00:00:00.000"
        for cue in cues:
            timing, *lines = cue.splitlines()
            start, end = timing.split(" --> ")
            assert all(re.fullmatch(r"\d{2}:[0-5]\d:[0-5]\d\.\d{3}", t) for t in (start, end))
            assert previous <= start < end and 1 <= len(lines) <= 2 and all(line.strip() for line in lines)
            previous = end


def test_defesa_essential_assets():
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    essential = sw.split("const ESSENCIAIS = [", 1)[1].split("];", 1)[0]
    assets = ["defesa.css", "defesa.js", "simulador.js", *(f"media/{n}.webp" for n in LESSONS)]
    paths = [ROUTE, "en/" + ROUTE, "protecao/americas.json", *(ROUTE + name for name in assets)]
    for path in paths:
        file = RAIZ / path / "index.html" if path.endswith("/") else RAIZ / path
        assert file.is_file() and repr(path) in essential
    assert not any(ROUTE + "media/" + n + ".mp4" in essential for n in LESSONS)
