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
            mantida = {
                **self.base["fontes"][i],
                "tentativa": "2025-01-11",
                "estado": "falha",
            }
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
        for url in (
            URL.replace("https:", "http:"),
            URL + "/../",
            URL + "?id=123",
            URL + "123456",
        ):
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

    def test_incibe_html_quando_rss_indisponivel(self):
        html = (
            f'<link rel="canonical" href="{obs.ES}" />'
            '<article class="node--type-content-incibe-avisos"><h3>'
            f'<a href="/ciudadania/avisos/mensajes-falsos-de-una-tienda" rel="bookmark" title="{TITULO}">texto</a>'
            "</h3><div>Publicado el 03/01/2025</div>Conteúdo privado</article>"
        ).encode()
        chamadas = []

        def coleta(url):
            chamadas.append(url)
            if url == obs.ES + "/feed":
                raise TimeoutError()
            return html if url == obs.ES else obter(url)

        with redirect_stderr(StringIO()):
            self.assertEqual(obs.atualizar(self.base, self.hoje, coleta), self.base)
        self.assertEqual(chamadas, [obs.ES + "/feed", obs.ES, obs.GB])
        for invalido in (
            b"",
            html.replace(b"2025", b"2026"),
            html.replace(b"www.incibe.es", b"www.incibe.es.ejemplo.org"),
            html.replace(b"mensajes-falsos", b"../otra"),
            html.replace(TITULO.encode(), b"Fraude de Persona Ejemplo"),
        ):
            with self.assertRaises(ValueError):
                obs.incibe_html(invalido, self.hoje)

    def test_titulos_e_revisoes_americanas(self):
        datas = [
            '<p id="last-updated">LAST UPDATED:  January 5, 2025 </p>',
            '<time property="dateModified">2025-01-06</time>',
            '<meta property="article:modified_time" content="2025-01-07T08:00:00-03:00" />',
        ]
        paginas = {
            url: f'<h1 id="nome">\n<span>{titulo}</span>\n</h1>{dia}<p>Conteúdo privado</p>'.encode()
            for (url, titulo), dia in zip((obs.GUIAS[c["id"]] for c in obs.AMERICAS), datas)
        }
        base = obs.atualizar(None, self.hoje, paginas.__getitem__, obs.AMERICAS)
        self.assertEqual([f["id"] for f in base["fontes"]], ["us", "ca", "ar"])
        self.assertEqual(
            [f["avisos"][0]["data"] for f in base["fontes"]],
            ["2025-01-05", "2025-01-06", "2025-01-07"],
        )
        self.assertNotIn("privado", json.dumps(base))
        for item in base["fontes"]:
            url = item["origem"]
            for errado in (
                b"",
                b"erro",
                paginas[url].replace(b"2025", b"2028"),
                paginas[url].replace(b"<h1", b"<h3"),
            ):
                with self.assertRaises(ValueError):
                    obs.guia(item["id"], errado, self.hoje)
            self.assertFalse(obs.seguro(item["id"], item["avisos"][0]["titulo"], url + "?ref=outro"))
        with redirect_stderr(StringIO()):
            falha = obs.atualizar(
                base,
                self.amanha,
                lambda url: b"erro" if url == obs.CA else paginas[url],
                obs.AMERICAS,
            )
        self.assertEqual([f["estado"] for f in falha["fontes"]], ["ok", "falha", "ok"])
        self.assertEqual(falha["fontes"][1]["avisos"], base["fontes"][1]["avisos"])
        chamadas = []

        def reforco(url):
            chamadas.append(url)
            return paginas[url]

        recuperado = obs.atualizar(falha, self.amanha, reforco, obs.AMERICAS, repetir=True)
        self.assertEqual(chamadas, [obs.CA])
        self.assertTrue(all(f["estado"] == "ok" for f in recuperado["fontes"]))

    def guias_globais(self):
        paginas = {}
        for config in obs.GLOBAL:
            pais = config["id"]
            url, titulo = obs.GUIAS[pais]
            if pais == "sg":
                metadados = json.dumps(
                    {
                        "@type": "WebPage",
                        "url": url,
                        "name": titulo,
                        "dateModified": "2025-01-06T17:20:01.158Z",
                    }
                )
                revisao = f'<script type="application/ld+json">{metadados}</script>'
            else:
                valor = "2025-01-05T10:26:42+02:00" if pais == "za" else "2025-01-07"
                revisao = f'<meta property="article:modified_time" content="{valor}" />'
            paginas[url] = (
                f'<link rel="canonical" href="{url}"/>'
                f'<h1 class="page-title"><span>{titulo}</span>\n</h1>'
                f"<footer>Conteúdo privado, 2024-12-31</footer>{revisao}"
            ).encode()
        return paginas

    def test_boletim_global_origem_revisao_e_privacidade(self):
        paginas = self.guias_globais()
        base = obs.atualizar(None, self.hoje, paginas.__getitem__, obs.GLOBAL)
        self.assertEqual([f["id"] for f in base["fontes"]], ["za", "sg", "au"])
        self.assertEqual(
            [f["avisos"][0]["data"] for f in base["fontes"]],
            ["2025-01-05", "2025-01-06", "2025-01-07"],
        )
        self.assertNotIn("privado", json.dumps(base))
        self.assertLess(len(json.dumps(base)), 10000)
        for fonte in base["fontes"]:
            url = fonte["origem"]
            html = paginas[url]
            for errado in (
                html.replace(url.encode(), b"https://outro.example", 1),
                html.replace(b"<h1", b"<h2"),
                html.replace(b"2025-", b"2026-"),
                html.replace(b"2025-", b"invalido-"),
            ):
                with self.assertRaises(ValueError):
                    obs.guia(fonte["id"], errado, self.hoje)
            with self.assertRaises(ValueError):
                obs.ler_fonte(url + "?ref=outro")
        for errado in (b"WebPage", b"dateModified", b'"url"', b'"name"'):
            with self.assertRaises(ValueError):
                obs.guia("sg", paginas[obs.SG].replace(errado, b"outro"), self.hoje)

    def test_boletim_global_tentativa_parcial_e_recuperacao(self):
        paginas = self.guias_globais()
        base = obs.atualizar(None, self.hoje, paginas.__getitem__, obs.GLOBAL)
        for i, nome in enumerate(("África do Sul", "Singapura", "Austrália")):
            url = base["fontes"][i]["origem"]
            with redirect_stderr(StringIO()):
                parcial = obs.atualizar(base, self.amanha, {**paginas, url: b"erro"}.__getitem__, obs.GLOBAL)
            antiga = base["fontes"][i]
            self.assertEqual(parcial["fontes"][i], {**antiga, "tentativa": self.amanha.isoformat(), "estado": "falha"})
            self.assertIn(nome, obs.sem_cobertura(parcial["fontes"], self.amanha))
            chamadas = []

            def reforco(origem, chamadas=chamadas):
                chamadas.append(origem)
                return paginas[origem]

            recuperado = obs.atualizar(parcial, self.amanha, reforco, obs.GLOBAL, repetir=True)
            self.assertEqual(chamadas, [url])
            self.assertTrue(all(f["estado"] == "ok" for f in recuperado["fontes"]))
            self.assertNotIn(nome, obs.sem_cobertura(recuperado["fontes"], self.amanha))

    def test_segunda_rede_so_tenta_incibe_se_pendente(self):
        def falha(url):
            if url != obs.GB:
                raise TimeoutError()
            return obter(url)

        with redirect_stderr(StringIO()):
            parcial = obs.atualizar(self.base, self.hoje, falha)
        self.assertEqual(parcial["fontes"][0]["estado"], "falha")
        chamadas = []

        def reforco(url):
            chamadas.append(url)
            return obter(url)

        self.assertEqual(obs.atualizar(parcial, self.hoje, reforco, repetir=True), self.base)
        self.assertEqual(chamadas, [obs.ES + "/feed"])
        self.assertEqual(obs.atualizar(self.base, self.hoje, reforco, repetir=True), self.base)
        self.assertEqual(len(chamadas), 1)

    def test_duas_fontes_espanholas(self):
        html = (
            f'<link href="{obs.BDE}" rel="canonical" />'
            f'<h1>{obs.TITULO_BDE}</h1><meta content="fechaModificacion=2025-01-05">'
        ).encode()

        def ler(url):
            return html if url == obs.BDE else obter(url)

        base = obs.atualizar(None, self.hoje, ler, obs.EUROPA)
        with self.assertRaises(ValueError):
            obs.guia("bde", html.replace(b"canonical", b"outro"), self.hoje)
        with self.assertRaises(ValueError):
            obs.guia("bde", html.replace(b"2025-", b"2026-"), self.hoje)
        with self.assertRaises(ValueError):
            obs.guia("bde", html.replace(b"click", b"otro"), self.hoje)

        def sem_incibe(url):
            if url.startswith(obs.ES):
                raise TimeoutError()
            return ler(url)

        with redirect_stderr(StringIO()):
            nova = obs.atualizar(base, self.amanha, sem_incibe, obs.EUROPA)
        fontes = nova["fontes"] + [
            {"id": c["id"], "estado": "ok", "atualizado": self.amanha.isoformat()} for c in obs.AMERICAS + obs.GLOBAL
        ]
        self.assertEqual(fontes[0]["estado"], "falha")
        self.assertEqual(fontes[0]["atualizado"], self.hoje.isoformat())
        self.assertEqual(fontes[2]["estado"], "ok")
        self.assertEqual(obs.sem_cobertura(fontes, self.amanha), [])
        fontes[2]["estado"] = "falha"
        self.assertEqual(obs.sem_cobertura(fontes, self.amanha), ["Espanha"])
        fontes[0]["estado"] = "ok"
        self.assertEqual(obs.sem_cobertura(fontes, self.amanha), ["Espanha"])
        fontes[0]["atualizado"] = self.amanha.isoformat()
        self.assertEqual(obs.sem_cobertura(fontes, self.amanha), [])
        fontes[3]["estado"] = "falha"
        self.assertEqual(obs.sem_cobertura(fontes, self.amanha), ["Estados Unidos"])

    def test_rejeita_configuracao_errada(self):
        with self.assertRaises(ValueError):
            obs.validar(self.base, self.hoje, obs.AMERICAS)
        for url in (obs.US, obs.CA, obs.AR):
            with self.assertRaises(ValueError):
                obs.ler_fonte(url.replace("https://", "http://"))


if __name__ == "__main__":
    unittest.main()
