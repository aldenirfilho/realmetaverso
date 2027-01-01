"""ÉGIDE 360X: páginas em dia com o gerador, matriz coerente e manifesto íntegro."""

import hashlib
import importlib.util
import json
import re

from realmetaverso.dados import RAIZ

spec = importlib.util.spec_from_file_location("gerar_egide", RAIZ / "scripts/gerar_egide.py")
egide = importlib.util.module_from_spec(spec)
spec.loader.exec_module(egide)


def test_arquivos_gerados_em_dia():
    for nome, texto in egide.arquivos().items():
        if nome.endswith(".txt"):  # retrato dos Diários: novas edições não o invalidam
            continue
        assert (RAIZ / nome).read_text(encoding="utf-8") == texto, f"rode scripts/gerar_egide.py ({nome})"


def test_matriz():
    d = json.loads((RAIZ / "egide-360x/ameacas.json").read_text(encoding="utf-8"))["ameacas"]
    assert len(d) == 15
    for a in d:
        assert 1 <= a["probabilidade"] <= 5 and 1 <= a["impacto"] <= 5
        assert a["nota"] == a["probabilidade"] * a["impacto"]
    for baluarte in {a["baluarte"] for a in d}:
        assert sum(a["baluarte"] == baluarte for a in d) == 3


def test_ancoras_e_principios():
    assert len(egide.PRINCIPIOS) == 10
    for prefixo in ("", "en/"):
        pagina = (RAIZ / prefixo / "egide-360x/index.html").read_text(encoding="utf-8")
        ids = re.findall(r'\sid="([^"]+)"', pagina)
        assert len(ids) == len(set(ids))
        assert set(re.findall(r'href="#([^"]+)"', pagina)) <= set(ids)


def test_manifesto_confere():
    linhas = (RAIZ / "egide-360x/manifesto-sha256.txt").read_text(encoding="utf-8").splitlines()
    assert linhas
    for linha in linhas:
        codigo, caminho = linha.split("  ", 1)
        assert hashlib.sha256((RAIZ / caminho).read_bytes()).hexdigest() == codigo
