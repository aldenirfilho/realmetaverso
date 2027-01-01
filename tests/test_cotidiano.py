"""Regressões das ferramentas bilíngues de proteção no dia a dia."""

import json
from urllib.parse import urlsplit

import pytest

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import Tags

ROUTE = "protecao/global/cotidiano/"
WEB = urlsplit(BASE).path
CASES = {"compras": 3, "entrega": 3, "mensagens": 1, "justica": 2, "acessibilidade": 0, "revisao": 4}
EDITIONS = pytest.mark.parametrize("prefix", ["", "en/"])


def blocks(tags, name):
    """Agrupa as tags a partir de cada marcador até a próxima ocorrência."""
    result = []
    for tag, attrs in tags:
        if tag == name:
            result.append([])
        if result:
            result[-1].append((tag, attrs))
    return result


@EDITIONS
def test_navigation_and_reading(prefix):
    folder = RAIZ / prefix
    tags = Tags(folder / ROUTE / "index.html")
    peer = "" if prefix else "en/"
    assert tags.matching("html", lang="en" if prefix else "pt-BR")
    assert tags.matching("link", rel="canonical", href=BASE + prefix + ROUTE)
    assert tags.matching("a", id="lang", href=WEB + peer + ROUTE)
    ids = [attrs["id"] for _, attrs in tags.tags if "id" in attrs]
    assert len(ids) == len(set(ids))
    assert tags.matching("a", href="#menu") and tags.matching("nav", id="menu", tabindex="-1")
    assert {section["id"] for section in tags.matching("section")} == CASES.keys()
    for section in tags.matching("section"):
        assert tags.matching("a", href="#" + section["id"])
        assert tags.matching("h2", id=section["aria-labelledby"], tabindex="-1")
    index = json.loads((folder / "busca/indice.json").read_text(encoding="utf-8"))
    assert {ROUTE, *(ROUTE + "#" + name for name in CASES)} <= {row[1] for row in index}
    assert tags.matching("select", id="size")
    assert {"100", "200"} <= {option["value"] for option in tags.matching("option")}
    for control in ("contrast", "spacing", "light"):
        assert tags.matching("button", id=control, **{"aria-pressed": "false"})
    assert tags.matching("button", id="normal") and tags.matching("button", id="calendar")
    for name in ("font-note", "calendar-note", "offline"):
        assert any(el.get("id") == name and el.get("role") == "status" for _, el in tags.tags)


@EDITIONS
def test_practice_and_checklists(prefix):
    tags = Tags(RAIZ / prefix / ROUTE / "index.html")
    for section in blocks(tags.tags, "section"):
        name = section[0][1]["id"]
        cases = blocks(section, "article")
        assert len(cases) == CASES[name], name
        if cases:
            assert any(t == "progress" and a.get("max") == str(len(cases)) and a.get("aria-label") for t, a in section)
        for case in cases:
            options = [a for t, a in case if t == "button" and "option" in a.get("class", "").split()]
            assert len(options) == 3
            assert sum("data-correct" in option for option in options) == 1
            assert any("explanation" in a.get("class", "").split() for _, a in case)
            assert any(t == "h3" and a.get("tabindex") == "-1" for t, a in case)
        if name in ("mensagens", "justica"):
            assert sum("data-passo" in a for _, a in section) == (16 if name == "mensagens" else 4)
            assert any("counter" in a.get("class", "").split() and a.get("role") == "status" for _, a in section)
    platforms = ("whatsapp", "telegram")
    phases = ("prevenir", "recuperar")
    for value in (*platforms, *phases):
        assert tags.matching("option", value=value)
    counts = {}
    platform = phase = None
    for tag, attrs in tags.tags:
        if tag == "section":
            platform = phase = None
        if "data-plataforma" in attrs:
            platform, phase = attrs["data-plataforma"], None
        if "data-etapa" in attrs:
            phase = attrs["data-etapa"]
        if platform and "data-passo" in attrs:
            counts[platform, phase] = counts.get((platform, phase), 0) + 1
    assert counts == {(app, step): 4 for app in platforms for step in phases}


@EDITIONS
def test_sources_and_privacy(prefix):
    tags = Tags(RAIZ / prefix / ROUTE / "index.html")
    external = [urlsplit(a["href"]) for a in tags.matching("a") if urlsplit(a["href"]).netloc]
    assert all(url.scheme == "https" for url in external)
    assert {
        "blog.londrina.pr.gov.br",
        "www.seguranca.pr.gov.br",
        "faq.whatsapp.com",
        "telegram.org",
        "www.bcb.gov.br",
        "cna.oab.org.br",
        "confirmadv.oab.org.br",
        "www.w3.org",
    } <= {url.hostname for url in external}
    assert tags.matching("meta", name="referrer", content="no-referrer")
    csp = tags.matching("meta", **{"http-equiv": "Content-Security-Policy"})[0]["content"]
    assert {"connect-src 'self'", "script-src 'self'", "base-uri 'none'", "form-action 'none'"} <= {
        directive.strip() for directive in csp.split(";")
    }
    assert not tags.matching("form") and not tags.matching("textarea")
    assert all(a.get("type") == "checkbox" and a.get("autocomplete") == "off" for a in tags.matching("input"))
    code = (RAIZ / ROUTE / "cotidiano.js").read_text(encoding="utf-8")
    assert not any(api in code for api in ("innerHTML", "sendBeacon", "localStorage", "sessionStorage", "fetch("))


@EDITIONS
def test_offline_resources(prefix):
    tags = Tags(RAIZ / prefix / ROUTE / "index.html")
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    essentials = sw.split("const ESSENCIAIS = [")[1].split("];")[0]
    assert repr(prefix + ROUTE) in essentials
    assert tags.matching("link", rel="manifest", href=WEB + prefix + "protecao/global/app.webmanifest")
    for el in tags.matching("script") + tags.matching("img") + tags.matching("link", rel="stylesheet"):
        asset = (el.get("src") or el["href"]).removeprefix(WEB)
        assert repr(asset) in essentials and (RAIZ / asset).is_file(), asset


@EDITIONS
def test_printable_card(prefix):
    tags = Tags(RAIZ / prefix / ROUTE / "index.html")
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    pdfs = sw.split("const PDFS = [")[1].split("];")[0]
    card = ROUTE + ("cartao-en.pdf" if prefix else "cartao-pt.pdf")
    assert tags.matching("a", href=WEB + card) and repr(card) in pdfs
    content = (RAIZ / card).read_bytes()
    assert content.startswith(b"%PDF-") and len(content) < 10_000_000
    assert b"ASCII85Decode" not in content
    for name in CASES:
        assert (BASE + prefix + ROUTE + "#" + name).encode() in content
