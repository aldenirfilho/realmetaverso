"""Ensaios sem rede. O teste com pesos reais ocorre isolado no Actions."""

from __future__ import annotations

import copy
import json
import os
import sys
import unittest
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dados_egide_ia as publish
import egide
import egide_ia as ia
import rodar_egide_ia as engine


class TestIA(unittest.TestCase):
    def setUp(self):
        self.doc = egide.validate(json.loads(egide.TARGET.read_text()))
        self.t = egide.stamp(self.doc["utc"])
        self.calls = []

    def infer(self, key, role, stats):
        msg = engine.prompt(key, role, stats)
        self.assertIn(role["mission"], msg)
        self.assertTrue(all(s in msg for s in role["choices"].values()))
        self.assertNotIn("http", json.dumps(stats))
        self.assertNotIn("sources", stats)
        self.calls.append(key)
        return "ABC"[len(self.calls) % 3]

    def run_ia(self, method=None):
        return ia.review(self.doc, None, 777, method or self.infer, clock=self.t)

    def test_profiles(self):
        data = self.run_ia()
        self.assertEqual(self.calls, ia.IDS)
        self.assertEqual(data["days"][self.doc["utc"][:10]], "1" * 10)
        self.assertEqual(len(data["latest"]["results"]), 10)
        self.assertNotIn("http", json.dumps(data))
        self.assertNotIn("mission", json.dumps(data))

    def test_partial(self):
        def bad(k, *a):
            if k == "memoria":
                return "<script>"
            if k == "escopo":
                raise TimeoutError
            if k == "brasil":
                raise RuntimeError
            return "A"

        x = self.run_ia(bad)
        self.assertEqual(x["latest"]["errors"], {"escopo": "tempo", "memoria": "resposta", "brasil": "inferencia"})
        self.assertNotIn("<script>", json.dumps(x))
        self.assertEqual(len(x["latest"]["results"]), 7)
        fixed = ia.review(self.doc, x, 999, self.infer, clock=self.t)
        self.assertEqual(len(fixed["days"]), 1)
        self.assertEqual(fixed["latest"]["errors"], {})

    def test_no_model(self):
        data = ia.review(self.doc, None, 111, None, clock=self.t)
        self.assertEqual(len(data["latest"]["errors"]), 10)
        self.assertFalse(data["latest"]["results"])

    def test_no_duplicate(self):
        first = self.run_ia()
        again = ia.review(self.doc, first, 888, self.infer, clock=self.t)
        self.assertIs(first, again)
        self.assertEqual(len(self.calls), 10)

    def test_bad_record(self):
        data = self.run_ia()
        for key, value in [("model", "outro"), ("schema", True), ("days", {}), ("start", "x"), ("order", ia.IDS[::-1])]:
            with self.assertRaises(ValueError):
                ia.validate({**data, key: value})
        for key, value in [
            ("errors", {"fontes": "erro"}),
            ("results", {}),
            ("utc", "inválido"),
            ("run", 0),
            ("run", True),
        ]:
            with self.assertRaises(ValueError):
                ia.validate({**data, "latest": {**data["latest"], key: value}})
        wrong = copy.deepcopy(data)
        wrong["latest"]["results"]["fontes"] = "A\n<texto>"
        with self.assertRaises(ValueError):
            ia.validate(wrong)

    def test_old_bulletin(self):
        with self.assertRaises(ValueError):
            ia.review(self.doc, None, 111, self.infer, clock=self.t + timedelta(hours=37))

    def test_month(self):
        data = self.run_ia()
        month = self.doc["utc"][:7]
        part = ia.monthly_section(month, data)
        self.assertIn("10 de 10", part)
        self.assertIn("Memória", part)
        self.assertIn("Sem registro", ia.monthly_section(month, None))
        self.assertIn("antecede", ia.monthly_section("2024-01", data))
        self.assertIn(part, egide.monthly(self.doc, month, data))
        self.assertEqual(egide.monthly(self.doc, month, data).count("Revisão diária por IA"), 1)

    def test_empty_month(self):
        data = self.run_ia()
        part = ia.monthly_section("2030-02", data)
        self.assertIn("Dias sem registro, 28", part)
        self.assertNotIn("100%", part)

    def test_publish_guard(self):
        with (
            patch.object(publish, "previous", return_value=(None, None)),
            patch.object(publish, "read", return_value=(self.doc, "-")),
            patch.dict(os.environ, {"GITHUB_REPOSITORY": publish.REPO, "GITHUB_REF": "refs/heads/teste"}),
            patch.object(sys, "argv", ["script", "publicar"]),
            self.assertRaises(ValueError),
        ):
            publish.main()


if __name__ == "__main__":
    unittest.main()
