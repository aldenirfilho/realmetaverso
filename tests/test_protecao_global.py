"""Contrato entre páginas, manifestos, índice de pesquisa, boletins e cópia offline."""

import json
from urllib.parse import urlsplit

import pytest

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import Tags

APP = "protecao/global/"
SLUGS = {"decisao", "cofre", "laboratorio", "mundo", "avaliacao", "aplicativo"}
EDITIONS = pytest.mark.parametrize("prefix", ["", "en/"])


@EDITIONS
def test_global_access(prefix):
    folder = RAIZ / prefix
    path = urlsplit(BASE).path + prefix + APP
    tags = Tags(folder / APP / "index.html")
    assert tags.matching("html", lang="en" if prefix else "pt-BR")
    for file in ("index.html", "protecao/index.html", "protecao/defesa/index.html", "protecao/oficinas/index.html"):
        assert Tags(folder / file).matching("a", href=path)
    assert tags.matching("link", rel="canonical", href=BASE + prefix + APP)
    assert {v["id"] for v in tags.matching("section")} == SLUGS
    ids = [v["id"] for _, v in tags.tags if "id" in v]
    assert len(ids) == len(set(ids))
    assert all(tags.matching("a", href="#" + slug) for slug in SLUGS)
    search = json.loads((folder / "busca/indice.json").read_text(encoding="utf-8"))
    assert {APP, *(APP + "#" + slug for slug in SLUGS)} <= {entry[1] for entry in search}
    assert not tags.matching("form")
    assert all(i["type"] == "checkbox" for i in tags.matching("input"))
    assert tags.matching("meta", name="referrer", content="no-referrer")
    directives = tags.matching("meta", **{"http-equiv": "Content-Security-Policy"})[0]["content"].split("; ")
    assert {"form-action 'none'", "script-src 'self'", "base-uri 'none'", "default-src 'none'"} <= set(directives)


@EDITIONS
def test_global_fallback(prefix):
    page = Tags(RAIZ / prefix / APP / "index.html")
    entries = json.loads((RAIZ / "protecao/global.json").read_text(encoding="utf-8"))["fontes"]
    assert [f["id"] for f in entries] == ["za", "sg", "au"]
    panel = (RAIZ / "protecao/oficinas/painel.js").read_text(encoding="utf-8")
    for f in entries:
        stamp = page.matching("p", id="date-" + f["id"])[0]
        assert stamp["data-date"] == f["atualizado"]
        assert stamp["data-attempt"] == f["tentativa"]
        assert stamp["data-state"] == f["estado"]
        assert page.matching("ul", id="news-" + f["id"])
        assert page.matching("a", href=f["origem"], lang="en")
        assert f["origem"] in panel and f["avisos"][0]["titulo"] in panel
    assert page.matching("button", id="refresh")


@EDITIONS
def test_global_offline_bundle(prefix):
    site = urlsplit(BASE).path
    page = Tags(RAIZ / prefix / APP / "index.html")
    worker = (RAIZ / "sw.js").read_text(encoding="utf-8").split("const ESSENCIAIS = [")[1].split("];")[0]
    manifest = prefix + APP + "app.webmanifest"
    assert page.matching("link", href=site + manifest, rel="manifest")
    config = json.loads((RAIZ / manifest).read_text(encoding="utf-8"))
    assert config["id"] == config["scope"] == config["start_url"] == "./"
    assert config["display"] == "standalone"
    assert {a["sizes"] for a in config["icons"]} >= {"192x192", "512x512"}
    assets = [v["src"] for v in page.matching("script") + page.matching("img") + config["icons"]]
    assets.extend(v["href"] for v in page.matching("link", rel="stylesheet"))
    for url in [prefix + APP, manifest, "protecao/global.json", *(u.removeprefix(site) for u in assets)]:
        assert repr(url) in worker and (RAIZ / url).exists(), url
    for name in ("cofre.js", "treino.js", "global.js"):
        code = (RAIZ / APP / name).read_text(encoding="utf-8")
        assert all(
            token not in code for token in ("fetch(", "sendBeacon", "localStorage", "sessionStorage", "innerHTML")
        )
