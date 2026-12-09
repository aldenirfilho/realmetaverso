from realmetaverso import site


def test_site_publicado_sem_erros():
    r = site.verificar_tudo()
    assert r.erros == []
    assert r.paginas > 10


def test_sw_tem_versao():
    assert site.versao_do_sw()


def test_dados_seguem_o_schema():
    import json

    jsonschema = __import__("pytest").importorskip("jsonschema")
    from realmetaverso.dados import PASTA_DADOS

    schema = json.loads((PASTA_DADOS / "schema" / "espectros.schema.json").read_text(encoding="utf-8"))
    jsonschema.validate(json.loads((PASTA_DADOS / "espectros.json").read_text(encoding="utf-8")), schema)
