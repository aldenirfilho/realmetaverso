"""Calculadora da Cor de Nascimento (Ato nº 66, Art. 1º-A).

Port fiel da calculadora em JavaScript da página ``cor/``: seis frequências
(Hora, Data, Nome, Signo, Lua, Ano), um ponto cada. Vence a cor com mais
pontos; empate decidido por Hora > Signo > Nome e, por fim, pela ordem das
cores do Ato nº 65. O Anjo da Guarda é a cor complementar.

Obra de ficção: a cor é influência simbólica, não destino (Art. 1º-A, VIII).
Nada é enviado nem guardado; quem cobrar por esta conta está aplicando golpe (Art. 17).
"""

from __future__ import annotations

import math
import unicodedata
from dataclasses import dataclass, field
from datetime import date, datetime, time, timedelta, timezone

from . import dados


@dataclass(frozen=True)
class Frequencia:
    nome: str  # "Hora", "Data", "Nome", "Signo", "Lua" ou "Ano"
    leitura: str
    cor: str


@dataclass
class Resultado:
    frequencias: list[Frequencia]
    pontos: dict[str, int]
    cor_de_nascimento: str
    anjo: str
    segundo_tom: str | None
    empate: bool
    desempate: str | None = None
    avisos: list[str] = field(default_factory=list)

    def percentuais(self) -> dict[str, int]:
        total = len(self.frequencias)
        return {c: round(100 * n / total) for c, n in self.pontos.items() if n}


def reduzir(n: int) -> int:
    """Redução numerológica: soma os dígitos até sobrar um só."""
    while n > 9:
        n = sum(int(d) for d in str(n))
    return n


def cor_do_numero(n: int) -> str:
    cores = dados.ordem_das_cores()
    return cores[(reduzir(n) - 1) % 8]


def valor_do_nome(nome: str) -> int:
    """Tabela pitagórica (A=1 … I=9, J=1 …), sem acentos."""
    sem_acento = "".join(c for c in unicodedata.normalize("NFD", nome) if not unicodedata.combining(c))
    total = 0
    for ch in sem_acento.upper():
        if "A" <= ch <= "Z":
            total += (ord(ch) - 65) % 9 + 1
    return total


def signo(mes: int, dia: int) -> str:
    lim = dados.espectros()["signos"]["limites_por_mes"][mes - 1]
    return lim["antes"] if dia < lim["dia_de_corte"] else lim["a_partir"]


def fase_da_lua(nascimento_utc: datetime) -> int:
    """Índice 0–7 da fase (0 = Nova), pela média do mês sinódico."""
    lua = dados.espectros()["lua"]
    sin = lua["mes_sinodico_dias"]
    ref = datetime.fromisoformat(lua["lua_nova_de_referencia_utc"].replace("Z", "+00:00"))
    dias = (nascimento_utc - ref).total_seconds() / 86400
    idade = ((dias % sin) + sin) % sin
    return math.floor(idade / sin * 8 + 0.5) % 8  # igual ao Math.round do JavaScript


def calcular(
    nascimento: date,
    hora: time | None = None,
    nome: str = "",
    fuso_horas: float = -3,
) -> Resultado:
    """Soma as frequências e devolve a Cor de Nascimento e o Anjo da Guarda."""
    esp = dados.espectros()
    cores = dados.ordem_das_cores()
    y, m, d = nascimento.year, nascimento.month, nascimento.day
    freq: list[Frequencia] = []

    if hora is not None:
        freq.append(Frequencia("Hora", hora.strftime("%H:%M"), cores[hora.hour // 3]))

    caminho = sum(int(c) for c in f"{y}{m}{d}")  # sem zeros à esquerda, como no site
    freq.append(Frequencia("Data", f"Caminho {reduzir(caminho)}", cor_do_numero(caminho)))

    nome = nome.strip()
    if nome:
        vn = valor_do_nome(nome)
        if vn > 0:
            freq.append(Frequencia("Nome", f"Número {reduzir(vn)}", cor_do_numero(vn)))

    sg = signo(m, d)
    freq.append(Frequencia("Signo", sg, esp["signos"]["cor"][sg]))

    h = hora or time(12, 0)
    local = datetime.combine(nascimento, time(h.hour, h.minute), tzinfo=timezone.utc)
    utc = local - timedelta(hours=fuso_horas)
    fi = fase_da_lua(utc)
    fase = esp["lua"]["fases"][fi]
    freq.append(Frequencia("Lua", fase["nome"], fase["cor"]))

    freq.append(Frequencia("Ano", f"{y} (resto {y % 8})", cores[y % 8]))

    pontos = {c: 0 for c in cores}
    for f in freq:
        pontos[f.cor] += 1
    maximo = max(pontos.values())
    empatadas = [c for c in cores if pontos[c] == maximo]
    dominante, como = empatadas[0], None
    if len(empatadas) > 1:
        como = "ordem das cores do Ato nº 65"
        for criterio in esp["desempate"]:
            f = next((x for x in freq if x.nome == criterio), None)
            if f and f.cor in empatadas:
                dominante, como = f.cor, criterio
                break

    anjo = dados.cor(dominante)["anjo"]
    outras = [c for c in cores if pontos[c] and c != dominante]
    outras.sort(key=lambda c: (-pontos[c], cores.index(c)))
    avisos = [] if hora is not None else ["Sem a hora, contaram cinco frequências."]
    return Resultado(freq, pontos, dominante, anjo, outras[0] if outras else None, len(empatadas) > 1, como, avisos)
