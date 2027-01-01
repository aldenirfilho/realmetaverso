"""Testes sem rede. Executar com python3 scripts/teste_protecao.py."""
import json
import unittest
from datetime import date
from pathlib import Path

if Path(__file__).with_name("atualizar_protecao.py").is_file():
    import atualizar_protecao as obs
else:
    import atualizar as obs


class Testes(unittest.TestCase):
    def setUp(self):
        arquivo = Path("protecao/avisos.json")
        if not arquivo.is_file():
            arquivo = Path(__file__).with_name("avisos.json")
        self.anterior = json.loads(arquivo.read_text(encoding="utf-8"))
        self.hoje = date.fromisoformat(self.anterior["tentativa"])
        obs.validar(self.anterior, self.hoje)

    def test_falha(self):
        def falhar():
            raise TimeoutError()
        for baixar in [falhar, lambda: b"<html/>", lambda: b"<!DOCTYPE malicioso>", lambda: b"x" * (obs.LIMITE+1)]:
            resultado = obs.atualizar(self.anterior, self.hoje, baixar)
            self.assertEqual(resultado["estado"], "falha")
            self.assertEqual(resultado["avisos"], self.anterior["avisos"])
            self.assertEqual(resultado["atualizado"], self.anterior["atualizado"])
            obs.validar(resultado, self.hoje)

    def test_origem_e_conteudo(self):
        ok = self.anterior["avisos"][0]
        self.assertTrue(obs.permitido(ok["titulo"], ok["url"]))
        for url in ["http://www.procon.sp.gov.br/alerta-de-golpe/", obs.BASE + "../fraude/",
                    obs.BASE + "golpe-prevencao/?x=1", "https://www.procon.sp.gov.br.exemplo.org/"]:
            self.assertFalse(obs.permitido(ok["titulo"], url))
        for titulo in ["Procon-SP alerta sobre golpes <html>", "Procon-SP alerta sobre golpes de Pessoa Exemplo",
                       "Procon-SP alerta para golpes 1234", "Procon-SP acusa de golpes"]:
            self.assertFalse(obs.permitido(titulo, ok["url"]))

    def test_duplicatas_e_metadados(self):
        item = self.anterior["avisos"][0]
        artigo = f"""<item><title>{item['titulo']}</title><link>{item['url']}</link>
                 <pubDate>Tue, 01 Apr 2025 11:00:00 +0000</pubDate>
                 <description>Não enviar este texto</description></item>"""
        rss = f"<rss><channel><link>{obs.BASE}</link>{artigo}{artigo}</channel></rss>"
        dados = obs.atualizar(None, self.hoje, lambda: rss.encode())
        obs.validar(dados, self.hoje)
        self.assertEqual(len(dados["avisos"]), 1)
        self.assertNotIn("description", str(dados))
        sem_novo = rss.replace(item["titulo"], "Orientação geral sem alertas")
        self.assertEqual(obs.atualizar(dados, self.hoje, lambda: sem_novo.encode()), dados)


if __name__ == "__main__":
    unittest.main()
