import json

from realmetaverso import numeracao


def _reg(*eds, ultima=None):
    r = {"edicoes": [{"edicao": e, "atos": [a], "titulo": t, "onde": "", "estado": s} for e, a, t, s in eds]}
    if ultima:
        r["ultima_publicada"] = {"edicao": ultima[0], "ato": ultima[1]}
    return r


def test_registro_real_esta_em_ordem():
    assert numeracao.problemas(numeracao.ler()) == []


def test_proximo_conta_reservas():
    r = _reg(("049", 79, "A", "publicada"), ("050", 80, "B", "reservada"), ultima=("049", 79))
    assert numeracao.proximo(r) == ("051", 81)


def test_detecta_numero_repetido_e_ultima_errada():
    r = _reg(("023", 53, "Guildas", "publicada"), ("023", 53, "Outro", "publicada"), ultima=("022", 52))
    erros = " | ".join(numeracao.problemas(r))
    assert "edição 023 repetida" in erros
    assert "Ato nº 53 repetido" in erros
    assert "ultima_publicada" in erros


def test_reservar_preserva_indentacao(tmp_path):
    arq = tmp_path / "numeracao.json"
    arq.write_text(json.dumps(_reg(("001", 1, "A", "publicada"), ultima=("001", 1)), indent=1), encoding="utf-8")
    e = numeracao.reservar("Do Teste", "teste/", arq)
    assert (e.edicao, e.atos) == ("002", (2,))
    texto = arq.read_text(encoding="utf-8")
    assert texto.splitlines()[1].startswith(' "')
    assert json.loads(texto)["edicoes"][-1]["estado"] == "reservada"
