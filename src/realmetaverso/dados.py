"""Leitura dos dados do cânone guardados em ``dados/`` (fonte única para Python e TypeScript)."""

from __future__ import annotations

import json
import os
from functools import cache
from pathlib import Path
from typing import Any

#: Raiz do repositório (o próprio site). Pode ser trocada pela variável REALMETAVERSO_RAIZ.
RAIZ = Path(os.environ.get("REALMETAVERSO_RAIZ", Path(__file__).resolve().parents[2]))
PASTA_DADOS = RAIZ / "dados"


@cache
def carregar(nome: str) -> dict[str, Any]:
    """Carrega ``dados/<nome>.json``."""
    with open(PASTA_DADOS / f"{nome}.json", encoding="utf-8") as f:
        return json.load(f)


def espectros() -> dict[str, Any]:
    return carregar("espectros")


def ordem_das_cores() -> list[str]:
    """As oito cores na ordem do Ato nº 65 (é também a ordem de desempate final)."""
    return [c["nome"] for c in espectros()["cores"]]


def cor(nome: str) -> dict[str, Any]:
    for c in espectros()["cores"]:
        if c["nome"] == nome or c["slug"] == nome:
            return c
    raise KeyError(f"cor desconhecida: {nome!r}")
