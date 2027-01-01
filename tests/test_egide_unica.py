"""ÉGIDE 360X unificada: páginas em dia, matriz coerente, uma sala por ferramenta, nada inventado."""

import hashlib
import importlib.util
import json
import re
import sys

from realmetaverso.dados import RAIZ

sys.path.insert(0, str(RAIZ / "scripts"))
spec = importlib.util.spec_from_file_location("gerar_egide", RAIZ / "scripts/gerar_egide.py")
egide = importlib.util.module_from_spec(spec)
spec.loader.exec_module(egide)

SALAS = [
    "antigolpe",
    "regras",
    "legado",
    "conselho",
    "observatorio",
    "treino",
    "ameacas",
    "laboratorio",
    "conferencia",
    "validade",
]
PAGINAS = ["egide/index.html", *(f"egide/{s}/index.html" for s in SALAS), "en/egide/index.html"]


def ler(nome):
    return (RAIZ / nome).read_text(encoding="utf-8")


def test_arquivos_gerados_em_dia():
    for nome, texto in egide.arquivos().items():
        if nome.endswith(".txt"):  # retrato dos Diários: novas edições não o invalidam
            continue
        assert ler(nome) == texto, f"rode scripts/gerar_egide.py ({nome})"


def test_matriz():
    d = json.loads(ler("egide/ameacas.json"))["ameacas"]
    assert len(d) == 15 and len(egide.base.PRINCIPIOS) == 10
    for a in d:
        assert 1 <= a["probabilidade"] <= 5 and 1 <= a["impacto"] <= 5
        assert a["nota"] == a["probabilidade"] * a["impacto"]
    for baluarte in {a["baluarte"] for a in d}:
        assert sum(a["baluarte"] == baluarte for a in d) == 3


def test_ids_unicos_ancoras_e_seguranca():
    ids = {p: re.findall(r'\sid="([^"]+)"', ler(p)) for p in PAGINAS}
    for p in PAGINAS:
        html = ler(p)
        assert len(ids[p]) == len(set(ids[p])), p
        assert set(re.findall(r'href="#([^"]+)"', html)) <= set(ids[p]), p
        assert "Content-Security-Policy" in html and "ALDENIR ROCHA DE OLIVEIRA FILHO" in html, p
        assert not re.search(r"<script(?![^>]*(\bsrc=|type=.application/))[^>]*>", html), p  # sem código embutido
        for alvo, ancora in re.findall(r'href="(?:\.\./)+egide/([a-z]*)/?#([^"]+)"', html):
            assert ancora in ids[f"egide/{alvo}/index.html" if alvo else "egide/index.html"], (p, alvo, ancora)


def test_cada_ferramenta_mora_numa_sala_so():
    unicos = {
        "uti": "antigolpe",
        "pausa": "antigolpe",
        "artigos": "regras",
        "arca": "legado",
        "revisores": "conselho",
        "situacoes": "treino",
        "mensagens": "treino",
        "atlas": "ameacas",
        "fila": "validade",
    }
    for ident, sala in unicos.items():
        onde = [p for p in PAGINAS[:-1] if re.search(rf'\sid="{ident}"', ler(p))]
        assert onde == [f"egide/{sala}/index.html"], (ident, onde)


def test_manifesto_confere():
    linhas = ler("egide/manifesto-sha256.txt").splitlines()
    assert linhas
    for linha in linhas:
        codigo, caminho = linha.split("  ", 1)
        assert hashlib.sha256((RAIZ / caminho).read_bytes()).hexdigest() == codigo


def test_revisao_clinica_so_completa():
    for p in json.loads(ler("egide/validade.json"))["paginas"]:
        campos = [p["revisado_em"], p["revisor"], p["fonte"]]
        assert all(campos) or not any(campos), p["url"]


def test_constituicao_tem_os_mesmos_titulos_nas_regras():
    html = ler("protecao/index.html")
    bloco = html[html.index('<div class="articles">') :]
    titulos = re.findall(r"<b>\d\d</b>(.*?)</summary>", bloco)[:15]
    regras = ler("egide/regras/index.html")
    assert len(titulos) == 15 and all(t in regras for t in titulos)
