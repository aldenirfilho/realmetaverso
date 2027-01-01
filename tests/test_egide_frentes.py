"""Frentes da ÉGIDE 360X: páginas em dia com o gerador e nenhuma revisão clínica inventada."""

import importlib.util
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("frentes", RAIZ / "scripts/gerar_egide_frentes.py")
frentes = importlib.util.module_from_spec(spec)
spec.loader.exec_module(frentes)


def test_paginas_em_dia():
    for nome, texto in frentes.arquivos().items():
        assert (RAIZ / nome).read_text(encoding="utf-8") == texto, nome


def test_revisao_clinica_so_completa():
    for p in json.loads((RAIZ / "egide-360x/validade.json").read_text(encoding="utf-8"))["paginas"]:
        campos = [p["revisado_em"], p["revisor"], p["fonte"]]
        assert all(campos) or not any(campos), p["url"]


def test_constituicao_tem_os_mesmos_titulos_na_egide():
    import re

    html = (RAIZ / "protecao/index.html").read_text(encoding="utf-8")
    bloco = html[html.index('<div class="articles">') :]
    titulos = re.findall(r"<b>\d\d</b>(.*?)</summary>", bloco)[:15]
    egide = (RAIZ / "egide-360x/index.html").read_text(encoding="utf-8")
    assert len(titulos) == 15 and all(f"<li>{t}</li>" in egide for t in titulos)
