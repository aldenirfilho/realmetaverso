"""Ensaios locais do monitor. Sem rede, sem avisos e sem alteração do boletim."""

import io
import json
import sys
import unittest
from contextlib import redirect_stdout
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import monitor_egide as m


def utc(dt):
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


class TestMonitor(unittest.TestCase):
    def setUp(self):
        self.doc = json.loads(m.egide.TARGET.read_text(encoding="utf-8"))
        self.now = m.egide.stamp(self.doc["utc"])
        self.run = {
            "head_branch": "main",
            "event": "schedule",
            "status": "completed",
            "conclusion": "success",
            "created_at": self.doc["utc"],
            "id": 42,
        }
        self.rows = [self.run]
        self.flow = {"state": "active"}
        self.html = '<title>ÉGIDE 360X</title><p id="status"></p>'

    def read(self, key):
        return {
            "fluxo": json.dumps(self.flow),
            "rodadas": json.dumps({"workflow_runs": self.rows}),
            "pagina": self.html,
            "boletim": json.dumps(self.doc),
        }[key]

    def check(self, *codes, delta=timedelta()):
        result = m.monitor(self.read, self.now + delta)
        self.assertEqual(result["codigos"], sorted(codes))
        self.assertEqual(result["ok"], not codes)
        return result

    def test_backup_and_filter(self):
        self.rows.insert(0, {**self.run, "event": "pull_request", "id": 99, "conclusion": "failure"})
        self.rows.insert(0, {**self.run, "head_branch": "teste", "id": 98, "conclusion": "failure"})
        result = self.check()
        self.assertEqual(result["execucao"], 42)
        self.assertEqual(result["cobertura"], self.doc["agents"]["fontes"])

    def test_disabled_unavailable(self):
        self.flow["state"] = "disabled_inactivity"
        self.rows.clear()
        self.html = "<p>404</p>"
        self.check("inativo", "ausente", "pagina")

    def test_in_progress(self):
        self.rows.insert(0, {**self.run, "status": "in_progress", "id": 43})
        self.check()
        self.check("pendente", delta=timedelta(minutes=46))

    def test_latest_main(self):
        self.rows.append(
            {
                **self.run,
                "id": 91,
                "created_at": utc(self.now + timedelta(seconds=3)),
                "event": "workflow_dispatch",
                "conclusion": "timed_out",
            }
        )
        result = self.check("falha", delta=timedelta(minutes=1))
        self.assertEqual(result["execucao"], 91)

    def test_delay_and_future(self):
        self.check(delta=timedelta(hours=36))
        self.check("atraso", "sem_execucao", delta=timedelta(hours=36, seconds=1))
        self.check("futuro", delta=timedelta(seconds=-1))

    def test_partial(self):
        self.doc = {"utc": self.doc["utc"], "schema": 3, "agents": {"fontes": [8, 12]}}
        with patch.object(m.egide, "validate", return_value=self.doc) as validator:
            result = self.check("parcial")
            validator.assert_called_once_with(self.doc)
        self.assertEqual(result["cobertura"], [8, 12])

    def test_transition_schema(self):
        self.doc = {"utc": self.doc["utc"], "schema": 2, "agents": {"fontes": [8, 8]}}
        with patch.object(m.egide, "legacy", return_value=self.doc, create=True) as legacy:
            self.check()
            legacy.assert_called_once_with(self.doc)

    def test_corrupt(self):
        self.doc["agents"]["fontes"] = [-1, 8]
        self.check("formato")
        self.doc = []
        self.check("formato")

    def test_failures_independent(self):
        def failures(key):
            if key == "pagina":
                raise TimeoutError()
            if key == "fluxo":
                return "dados incompletos"
            return self.read(key)

        result = m.monitor(failures, self.now)
        self.assertEqual(result["codigos"], ["fluxo", "pagina"])
        self.assertEqual(result["coleta"], self.doc["utc"])

    def test_no_network(self):
        def offline(key):
            raise OSError("sem acesso")

        result = m.monitor(offline, self.now)
        self.assertEqual(result["codigos"], sorted(m.URLS))
        self.assertIsNone(result["coleta"])
        with patch.object(m, "monitor", side_effect=m.Deadline):
            self.assertEqual(m.run_bounded()["codigos"], ["limite"])

    def test_notifications(self):
        normal = self.check()
        self.run["conclusion"] = "failure"
        problem = self.check("falha")
        self.html = ""
        worsening = self.check("falha", "pagina")
        self.assertEqual(m.transition(None, normal), "sem_aviso")
        self.assertEqual(m.transition(None, problem), "incidente")
        self.assertEqual(m.transition(normal, problem), "incidente")
        self.assertEqual(m.transition(problem, problem), "sem_aviso")
        self.assertEqual(m.transition(problem, worsening), "incidente")
        self.assertEqual(m.transition(worsening, problem), "sem_aviso")
        self.assertEqual(m.transition(problem, normal), "recuperacao")
        self.assertEqual(m.transition(normal, normal), "sem_aviso")

    def test_actions(self):
        self.html = ""
        result = self.check("pagina")
        with (
            patch.dict(m.os.environ, {"GITHUB_ACTIONS": "true", "GITHUB_STEP_SUMMARY": ""}),
            patch.object(sys, "argv", ["monitor_egide.py"]),
            patch.object(m, "run_bounded", return_value=result),
            redirect_stdout(io.StringIO()) as output,
        ):
            self.assertEqual(m.main(), 1)
        self.assertIn("::error title=ÉGIDE", output.getvalue())
        self.assertIn("actions/runs/42", output.getvalue())


if __name__ == "__main__":
    unittest.main()
