"""A área de comunidade compartilha a instalação e o cache de Proteção Global."""

import json
from urllib.parse import urlsplit

import pytest

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import Tags

ROUTE = "protecao/global/comunidade/"
SECTIONS = {"familia", "leitura", "doacao", "comprovantes", "celular", "academia"}
EDITIONS = pytest.mark.parametrize("prefix", ["", "en/"])
WEB = urlsplit(BASE).path


@EDITIONS
def test_community_routes(prefix):
    folder = RAIZ / prefix
    tags = Tags(folder / ROUTE / "index.html")
    for path in ("", "protecao/", "protecao/defesa/", "protecao/oficinas/", "protecao/global/"):
        assert Tags(folder / path / "index.html").matching("a", href=WEB + prefix + ROUTE)
    assert tags.matching("html", lang="en" if prefix else "pt-BR")
    assert tags.matching("link", rel="canonical", href=BASE + prefix + ROUTE)
    peer = "" if prefix else "en/"
    assert tags.matching("a", href=WEB + peer + ROUTE, id="lang")
    assert {x["id"] for x in tags.matching("section")} == SECTIONS
    ids = [attrs["id"] for tag, attrs in tags.tags if "id" in attrs]
    assert len(ids) == len(set(ids))
    index = json.loads((folder / "busca/indice.json").read_text(encoding="utf-8"))
    assert {ROUTE, *(ROUTE + "#" + x for x in SECTIONS)} <= {entry[1] for entry in index}
    assert all(tags.matching("a", href="#" + x) for x in SECTIONS)
    assert len(tags.matching("article", **{"class": "round stack"})) == 5
    assert len(tags.matching("article", **{"class": "lesson stack"})) == 4
    assert {s["data-guide"] for s in tags.matching("div") if "data-guide" in s} == SECTIONS - {"leitura"}
    assert len(tags.matching("div", **{"data-os": "android"})) == 1
    assert len(tags.matching("div", **{"data-os": "ios"})) == 1
    assert len(tags.matching("input", type="checkbox")) == 7
    assert tags.matching("button", id="listen") and tags.matching("button", id="stop")


@EDITIONS
def test_community_offline_and_print(prefix):
    folder = RAIZ / prefix
    tags = Tags(folder / ROUTE / "index.html")
    cache = (RAIZ / "sw.js").read_text(encoding="utf-8")
    essentials = cache.split("const ESSENCIAIS = [")[1].split("];")[0]
    pdfs = cache.split("const PDFS = [")[1].split("];")[0]
    assert tags.matching("link", rel="manifest", href=WEB + prefix + "protecao/global/app.webmanifest")
    manifest = json.loads((folder / "protecao/global/app.webmanifest").read_text(encoding="utf-8"))
    assert any(shortcut["url"] == "./comunidade/#celular" for shortcut in manifest["shortcuts"])
    assert repr(prefix + ROUTE) in essentials
    for el in tags.matching("script") + tags.matching("img") + tags.matching("link", rel="stylesheet"):
        asset = (el.get("src") or el["href"]).removeprefix(WEB)
        assert repr(asset) in essentials and (RAIZ / asset).exists()
    kit = ROUTE + ("kit-en.pdf" if prefix else "kit-pt.pdf")
    assert tags.matching("a", href=WEB + kit) and repr(kit) in pdfs
    content = (RAIZ / kit).read_bytes()
    assert content.startswith(b"%PDF-") and len(content) < 10_000_000
    assert b"ASCII85Decode" not in content
    for fragment in ("celular", "academia"):
        assert (BASE + prefix + ROUTE + "#" + fragment).encode() in content


@EDITIONS
def test_community_privacy(prefix):
    tags = Tags(RAIZ / prefix / ROUTE / "index.html")
    assert tags.matching("meta", name="referrer", content="no-referrer")
    csp = tags.matching("meta", **{"http-equiv": "Content-Security-Policy"})[0]["content"].split("; ")
    assert {"connect-src 'self'", "script-src 'self'", "base-uri 'none'", "form-action 'none'"} <= set(csp)
    assert not tags.matching("form") and not tags.matching("textarea")
    assert all(x.get("type") == "checkbox" and x.get("autocomplete") == "off" for x in tags.matching("input"))
    for file in ("praticas.js", "comunidade.js"):
        code = (RAIZ / ROUTE / file).read_text(encoding="utf-8")
        assert not any(k in code for k in ("innerHTML", "sendBeacon", "localStorage", "sessionStorage", "fetch("))
    script = (RAIZ / ROUTE / "comunidade.js").read_text(encoding="utf-8")
    assert "v.localService === true" in script and "speech.voice = selected" in script
