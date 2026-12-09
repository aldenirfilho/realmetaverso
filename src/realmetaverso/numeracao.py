"""Registro de numeração do Diário Oficial (``numeracao.json``; regra em NUMERACAO.md)."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .dados import RAIZ

ARQUIVO = RAIZ / "numeracao.json"
ESTADOS = {"reservada", "publicada", "liberada"}


@dataclass(frozen=True)
class Edicao:
    edicao: str
    atos: tuple[int, ...]
    titulo: str
    onde: str
    estado: str

    @property
    def numero(self) -> int:
        return int(self.edicao)


def ler(arquivo: Path = ARQUIVO) -> dict[str, Any]:
    with open(arquivo, encoding="utf-8") as f:
        return json.load(f)


def edicoes(registro: dict[str, Any]) -> list[Edicao]:
    return [
        Edicao(e["edicao"], tuple(e.get("atos", [])), e.get("titulo", ""), e.get("onde", ""), e.get("estado", ""))
        for e in registro["edicoes"]
    ]


def proximo(registro: dict[str, Any]) -> tuple[str, int]:
    """Próximo número de edição e de ato livre, contando as reservas (passo 2 da regra)."""
    eds = edicoes(registro)
    ed = max(e.numero for e in eds) + 1
    ato = max((a for e in eds for a in e.atos), default=0) + 1
    return f"{ed:03d}", ato


def problemas(registro: dict[str, Any], raiz: Path = RAIZ) -> list[str]:
    """Confere a regra: números únicos, estados válidos, última publicada coerente e páginas existentes."""
    erros: list[str] = []
    eds = edicoes(registro)
    vistos_ed: dict[str, str] = {}
    vistos_ato: dict[int, str] = {}
    for e in eds:
        if e.estado not in ESTADOS:
            erros.append(f"edição {e.edicao}: estado inválido {e.estado!r}")
        if not (len(e.edicao) == 3 and e.edicao.isdigit()):
            erros.append(f"edição {e.edicao!r}: use três dígitos, ex. '051'")
        if e.edicao in vistos_ed:
            erros.append(f"edição {e.edicao} repetida ({vistos_ed[e.edicao]!r} e {e.titulo!r})")
        vistos_ed[e.edicao] = e.titulo
        for a in e.atos:
            if a in vistos_ato:
                erros.append(f"Ato nº {a} repetido ({vistos_ato[a]!r} e {e.titulo!r})")
            vistos_ato[a] = e.titulo
        if e.estado == "publicada" and e.onde:
            caminho = e.onde.split("#", 1)[0]
            if caminho and caminho != "./" and not (raiz / caminho).exists():
                erros.append(f"edição {e.edicao} publicada em {e.onde!r}, mas {caminho!r} não existe no site")

    publicadas = [e for e in eds if e.estado == "publicada"]
    up = registro.get("ultima_publicada", {})
    if publicadas:
        maior = max(publicadas, key=lambda e: e.numero)
        if up.get("edicao") != maior.edicao:
            erros.append(f"ultima_publicada diz {up.get('edicao')}, mas a maior publicada é {maior.edicao}")
        elif maior.atos and up.get("ato") != max(maior.atos):
            erros.append(
                f"ultima_publicada diz Ato {up.get('ato')}, mas a edição {maior.edicao} é o Ato {max(maior.atos)}"
            )
    return erros


def reservar(titulo: str, onde: str, arquivo: Path = ARQUIVO) -> Edicao:
    """Acrescenta uma reserva (passo 3). O commit e o push ficam com quem chamou, na hora."""
    texto = Path(arquivo).read_text(encoding="utf-8")
    registro = json.loads(texto)
    ed, ato = proximo(registro)
    nova = {"edicao": ed, "atos": [ato], "titulo": titulo, "onde": onde, "estado": "reservada"}
    registro["edicoes"].append(nova)
    indent = _indentacao(texto)
    Path(arquivo).write_text(json.dumps(registro, ensure_ascii=False, indent=indent) + "\n", encoding="utf-8")
    return Edicao(ed, (ato,), titulo, onde, "reservada")


def _indentacao(texto: str) -> int:
    """Mantém a indentação que o arquivo já usa (já foi 1 e 2 espaços)."""
    for linha in texto.splitlines()[1:]:
        if linha.strip():
            return len(linha) - len(linha.lstrip(" ")) or 2
    return 2
