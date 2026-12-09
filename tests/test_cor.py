import json
from datetime import date, time
from pathlib import Path

import pytest

from realmetaverso import cor, dados

CASOS = json.loads((Path(__file__).parent / "casos_cor.json").read_text(encoding="utf-8"))["casos"]


@pytest.mark.parametrize("caso", CASOS, ids=lambda c: f"{c['entrada']['data']}-{c['entrada']['hora'] or 'sem-hora'}")
def test_igual_ao_site(caso):
    e = caso["entrada"]
    r = cor.calcular(
        date.fromisoformat(e["data"]), time.fromisoformat(e["hora"]) if e["hora"] else None, e["nome"], e["fuso"]
    )
    esperado = caso["esperado"]
    assert [(f.nome, f.leitura, f.cor) for f in r.frequencias] == [
        (f["nome"], f["leitura"], f["cor"]) for f in esperado["frequencias"]
    ]
    assert r.cor_de_nascimento == esperado["cor_de_nascimento"]
    assert r.anjo == esperado["anjo"]
    assert r.segundo_tom == esperado["segundo_tom"]
    assert r.empate == esperado["empate"]


def test_anjo_e_sempre_o_complemento_e_e_simetrico():
    for c in dados.espectros()["cores"]:
        assert dados.cor(c["anjo"])["anjo"] == c["nome"]
        assert c["anjo"] != c["nome"]


def test_eclipse_de_sobral_foi_lua_nova():
    # 29/05/1919: o eclipse que comprovou a relatividade só pode acontecer na Lua Nova.
    r = cor.calcular(date(1919, 5, 29), time(8, 58), "", -3)
    assert next(f for f in r.frequencias if f.nome == "Lua").leitura == "Nova"


def test_reducao_e_nome():
    assert cor.reduzir(1990) == 1
    assert cor.reduzir(9) == 9
    assert cor.valor_do_nome("Ánà") == cor.valor_do_nome("ANA") == 1 + 5 + 1


def test_sem_hora_conta_cinco():
    r = cor.calcular(date(2000, 1, 1), nome="Ana")
    assert len(r.frequencias) == 5 and r.avisos
    assert sum(r.pontos.values()) == 5
