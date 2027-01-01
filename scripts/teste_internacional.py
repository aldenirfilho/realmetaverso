"""Testes locais. Execute com python3 -B scripts/teste_internacional.py."""

import json
import unittest
from contextlib import redirect_stderr
from datetime import date, timedelta
from io import StringIO

import internacional_360x as obs

URL = obs.ES + "/mensajes-falsos-de-una-tienda"
TITULO = "Mensajes falsos de una tienda"
ITEM = f"""<item><link>{URL}</link><title>{TITULO}</title>
<pubDate>Fri, 03 Jan 2025 10:00:00 +0100</pubDate>
<description>Conteúdo privado</description></item>"""
RSS = f"<rss><channel><link>https://www.incibe.es/</link>{ITEM}{ITEM}</channel></rss>".encode()
GUIA = (
    f'<script type="application/ld+json">{{"@type":"Article","mainEntityOfPage":{{"@id":"{obs.GB}"}},'
    '"name":"Avoid and report internet scams and phishing","dateModified":"2025-01-02T10:00:00Z"}'
    "</script>"
).encode()


def obter(url):
    return {obs.ES + "/feed": RSS, obs.GB: GUIA}[url]


class Testes(unittest.TestCase):
    def setUp(self):
        self.hoje = date(2025, 1, 10)
        self.amanha = self.hoje + timedelta(days=1)
        self.base = obs.atualizar(None, self.hoje, obter)

    def test_metadados(self):
        es, gb = self.base["fontes"]
        self.assertEqual(es["avisos"], [{"titulo": TITULO, "url": URL, "data": "2025-01-03"}])
        self.assertEqual(gb["avisos"][0]["data"], "2025-01-02")
        self.assertNotIn("privado", json.dumps(self.base))
        self.assertLess(len(json.dumps(self.base)), 10000)

    def test_falhas_independentes_e_recuperacao(self):
        for i in (0, 1):

            def falha(url, i=i):
                if (url == obs.GB) == bool(i):
                    raise TimeoutError()
                return obter(url)

            with redirect_stderr(StringIO()):
                parcial = obs.atualizar(self.base, self.amanha, falha)
            mantida = {**self.base["fontes"][i], "tentativa": "2025-01-11", "estado": "falha"}
            self.assertEqual(parcial["fontes"][i], mantida)
            self.assertEqual(parcial["fontes"][1 - i]["atualizado"], "2025-01-11")
            normal = obs.atualizar(parcial, self.amanha, obter)
            self.assertTrue(all(f["estado"] == "ok" for f in normal["fontes"]))

    def test_preservar_avisos_sem_novidades(self):
        def sem_novo(url):
            return obter(url).replace(TITULO.encode(), b"Guia de internet")

        self.assertEqual(obs.atualizar(self.base, self.hoje, sem_novo), self.base)

    def test_origem_e_privacidade(self):
        for url in (URL, "https://www.gov.uk.ejemplo.org", obs.GB + "?redir=1"):
            with self.assertRaises(ValueError):
                obs.ler_fonte(url)
        for url in (URL.replace("https:", "http:"), URL + "/../", URL + "?id=123", URL + "123456"):
            self.assertFalse(obs.seguro("es", TITULO, url))
        for texto in (
            "Vulnerabilidad y phishing",
            "Fraude de Persona Ejemplo",
            "Fraude de detenidos",
            "Fraude por <b>SMS</b>",
            "Mensajes falsos 1234",
            "Falsos avisos de malware",
        ):
            self.assertFalse(obs.seguro("es", texto, URL))

    def test_rejeita_respostas_invalidas(self):
        for conteudo in (
            b"",
            b"x" * (obs.LIMITE + 1),
            b"<!DOCTYPE rss>" + RSS,
            RSS.replace(b"incibe.es", b"incibe.es.ejemplo.org"),
            RSS.replace(b"2025", b"2026"),
            GUIA.replace(b"gov.uk", b"gov.uk.ejemplo.org"),
            GUIA.replace(b"scams", b"fraud"),
            GUIA.replace(b"2025", b"2024"),
        ):
            with redirect_stderr(StringIO()):
                copia = obs.atualizar(self.base, self.amanha, lambda url, conteudo=conteudo: conteudo)
            for i, fonte in enumerate(copia["fontes"]):
                self.assertEqual(fonte["estado"], "falha")
                self.assertEqual(fonte["avisos"], self.base["fontes"][i]["avisos"])

    def test_rejeita_copia_alterada(self):
        for campo, valor in [
            ("id", "outro"),
            ("origem", obs.GB),
            ("estado", "ativo"),
            ("avisos", []),
            ("tentativa", "2100-01-01"),
            ("descricao", "privado"),
        ]:
            copia = json.loads(json.dumps(self.base))
            copia["fontes"][0][campo] = valor
            with self.assertRaises(ValueError):
                obs.validar(copia, self.hoje)


if __name__ == "__main__":
    unittest.main()
