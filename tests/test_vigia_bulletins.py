"""Defensive daily bulletin archive, static references and strict data contract."""

import json
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
VIGIA = ROOT / "vigia-dark-360x"
SCRIPT = VIGIA / "boletins.js"
DATE = "2027-01-01"
SENTINELA = "https://sentinela-360x.aldenirmed.chatgpt.site/"
SENTINELA_METHOD = "https://aldenirfilho.github.io/realmetaverso/radar-360x/metodo/#sentinela"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.text = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def handle_data(self, data):
        self.text.append(data)


def test_bilingual_static_fallback_and_verification_links():
    edition = json.loads((VIGIA / "edicoes" / f"{DATE}.json").read_text())
    for prefix, lang in [("", "pt"), ("en/", "en")]:
        page = Page(ROOT / prefix / "vigia-dark-360x/index.html")
        ids = [attrs["id"] for _, attrs in page.tags if "id" in attrs]
        assert len(ids) == len(set(ids))
        assert {"boletins", "boletins-titulo", "boletins-data"} <= set(ids)
        links = {a.get("href"): a for tag, a in page.tags if tag == "a"}
        assert "#boletins" in links
        assert SENTINELA in links and SENTINELA_METHOD in links
        assert all("noopener" in link.get("rel", "") for link in links.values() if link.get("target") == "_blank")
        assert any(
            tag == "script" and a.get("src", "").endswith("/boletins.js") and "defer" in a for tag, a in page.tags
        )
        assert any(tag == "label" and a.get("for") == "boletins-data" for tag, a in page.tags)
        assert any(tag == "time" and a.get("datetime") == DATE for tag, a in page.tags)
        assert any("data-bulletin-edition" in a for _, a in page.tags)
        assert any("data-bulletin-update" in a and a.get("role") == "status" for _, a in page.tags)
        text = " ".join(page.text)
        assert edition["nota"][lang] in text
        for item in edition["itens"]:
            assert item["titulo"][lang] in text
            assert item["resumo"][lang] in text
            assert item["defesa"][lang] in text
            assert all(src["url"] in links for src in item["fontes"])


def test_archive_script_has_narrow_public_boundary():
    script = SCRIPT.read_text(encoding="utf-8")
    assert (
        "https://raw.githubusercontent.com/aldenirfilho/realmetaverso/edicoes-vigia-dark-360x/vigia-dark-360x/edicoes/"
        in script
    )
    assert 'credentials: "omit"' in script and 'referrerPolicy: "no-referrer"' in script
    assert 'redirect: "error"' in script
    assert "textContent" in script and "replaceChildren" in script
    assert "URLSearchParams" in script and "history.replaceState" in script
    assert all(
        token not in script
        for token in (
            "innerHTML",
            "outerHTML",
            "insertAdjacentHTML",
            "eval(",
            "localStorage",
            "sessionStorage",
            "document.cookie",
            "sendBeacon",
            "WebSocket",
            "XMLHttpRequest",
        )
    )


@pytest.mark.skipif(not shutil.which("node"), reason="Node.js is required for JavaScript validation tests")
def test_javascript_strict_schema_and_adversarial_inputs():
    command = r"""
const assert = require("node:assert/strict"), fs = require("node:fs");
const {dateOK,indexOK,editionOK,official} = require("./vigia-dark-360x/boletins.js");
const folder = "./vigia-dark-360x/edicoes/";
const idx = JSON.parse(fs.readFileSync(folder+"indice.json","utf-8"));
const d = JSON.parse(fs.readFileSync(folder+"2027-01-01.json","utf-8"));
const date = "2027-01-01", today = "2027-01-02";
const copy = () => JSON.parse(JSON.stringify(d));
assert(indexOK(idx,today));
assert(editionOK(d,date,today));
assert(!dateOK("2027-02-30","2027-03-01"));
assert(!dateOK("../2027-01-01",today));
assert(!dateOK("2027-01-03",today));
assert(!indexOK([idx[0],idx[0]],today));
assert(!indexOK([{data:"2027-01-03",titulo:{pt:"a",en:"b"}}],today));
assert(!indexOK([{data:date,titulo:{pt:"x",en:"y"},url:"https://evil.example/"}],today));
assert(!editionOK(d,"2027-01-02",today));
for (const url of [
  "javascript:alert(1)","http://nvd.nist.gov/path","https://nvd.nist.gov.evil.example/",
  "https://nvd.nist.gov@evil.example/","https://x@nvd.nist.gov/path",
  "https://nvd.nist.gov:5022/path","https://nvd.nist.gov/path?target=bad",
  "https://www.gov.br/#ignored","https://evil.example/path"
]) assert(!official(url),url);
assert(official("https://nvd.nist.gov/vuln/detail/cve-2026-160777"));
assert(official("https://www.gov.br/cisc/pt-br/boletim_28dez2026"));
let bad=copy(); bad.itens[0].resumo.pt="<img src=x onerror=alert(1)>"; assert(!editionOK(bad,date,today));
bad=copy(); bad.itens[0].fontes[0].url="https://evil.example/"; assert(!editionOK(bad,date,today));
bad=copy(); bad.itens[0].fontes[0].data="2027-01-03"; assert(!editionOK(bad,date,today));
bad=copy(); bad.itens[0].fontes[0].tipo_data="inventada"; assert(!editionOK(bad,date,today));
bad=copy(); bad.itens[0].fontes[0].nome="x\u202eabc"; assert(!editionOK(bad,date,today));
bad=copy(); bad.itens[0].fontes.push(bad.itens[0].fontes[0]); assert(!editionOK(bad,date,today));
bad=copy(); bad.itens.push(bad.itens[0]); assert(!editionOK(bad,date,today));
bad=copy(); bad.itens[0].titulo.en="x".repeat(181); assert(!editionOK(bad,date,today));
bad=copy(); bad.extra=true; assert(!editionOK(bad,date,today));
bad=copy(); bad.horario="25:00"; assert(!editionOK(bad,date,today));
bad=copy(); bad.status="sem_novidades_confirmadas"; assert(!editionOK(bad,date,today));
bad.itens=[]; assert(editionOK(bad,date,today));
bad.status="verificacao_incompleta"; assert(editionOK(bad,date,today));
bad.status="verificado"; assert(!editionOK(bad,date,today));
"""
    subprocess.run(["node", "-e", command], cwd=ROOT, check=True)
