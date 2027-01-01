"""Ensaios locais do monitor. Sem rede, sem avisos e sem alteração do boletim."""

import io
import json
import sys
import tempfile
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
        roles = list(self.doc["agents"])
        self.ai = {
            "schema": 1,
            "model": "Qwen2.5-1.5B-Instruct-Q4_K_M",
            "order": roles,
            "start": self.doc["utc"][:10],
            "days": {self.doc["utc"][:10]: "1" * 10},
            "latest": {
                "utc": self.doc["utc"],
                "bulletin": self.doc["utc"],
                "run": 42,
                "results": {role: "A" for role in roles},
                "errors": {},
            },
        }
        self.flow = {"state": "active"}
        self.html = '<title>ÉGIDE 360X</title><p id="status"></p>'

    def read(self, key):
        latest = self.ai["latest"]
        day = latest["bulletin"][:10]
        self.ai["start"] = day
        self.ai["days"] = {day: "".join("1" if k in latest["results"] else "0" for k in self.ai["order"])}
        return {
            "fluxo": json.dumps(self.flow),
            "rodadas": json.dumps({"workflow_runs": self.rows}),
            "pagina": self.html,
            "boletim": json.dumps(self.doc),
            "ia": json.dumps(self.ai),
        }[key]

    def check(self, *codes, delta=timedelta()):
        result = m.monitor(self.read, self.now + delta)
        self.assertEqual(result["codigos"], sorted(codes))
        self.assertEqual(result["ok"], not codes)
        return result

    def test_ai_counts(self):
        result = m.monitor(self.read, self.now)
        self.assertEqual(result["cobertura"], self.doc["agents"]["fontes"])
        self.assertEqual(result["ia"]["cobertura"], [10, 10])
        self.assertEqual(result["ia"]["link"], f"https://github.com/{m.REPO}/actions/runs/42")
        self.assertEqual(result["ia"]["utc"], self.doc["utc"])
        self.assertFalse(result["ia"]["em_processamento"])

    def test_ai_unavailable(self):
        def unreachable(key):
            if key == "ia":
                raise TimeoutError()
            return self.read(key)

        result = m.monitor(unreachable, self.now)
        self.assertEqual(result["codigos"], ["ia"])
        self.assertIsNone(result["ia"]["cobertura"])
        self.assertIsNotNone(result["cobertura"])

    def test_ai_validation(self):
        with patch.object(m.egide_ia, "validate", side_effect=ValueError("inconsistência")):
            result = m.monitor(self.read, self.now)
        self.assertEqual(result["codigos"], ["ia_formato"])
        self.assertIsNone(result["ia"]["link"])

    def test_ai_future(self):
        self.ai["latest"]["utc"] = utc(self.now + timedelta(seconds=1))
        self.check("ia_futuro")

    def test_ai_not_same_bulletin(self):
        self.ai["latest"]["bulletin"] = utc(self.now - timedelta(minutes=1))
        self.check("ia_divergente")

    def test_ai_earlier_than_its_bulletin(self):
        self.ai["latest"]["utc"] = utc(self.now - timedelta(seconds=20))
        self.check("ia_formato")

    def test_ai_malformed_role_not_printed(self):
        self.ai["latest"]["errors"]["desconhecido"] = "falha"
        self.check("ia_formato")

    def test_ai_partial(self):
        latest = self.ai["latest"]
        del latest["results"]["brasil"]
        latest["errors"]["brasil"] = "resposta"
        result = m.monitor(self.read, self.now)
        self.assertEqual(result["ia"]["cobertura"], [9, 10])
        self.assertEqual(result["ia"]["falhas"], ["brasil"])
        self.assertEqual(result["codigos"], ["ia_parcial"])
        self.assertEqual(m.transition(None, result), "incidente")
        self.assertEqual(m.transition(result, result), "sem_aviso")
        latest["results"]["brasil"] = "B"
        del latest["results"]["mundo"]
        latest["errors"] = {"mundo": "tempo"}
        other = m.monitor(self.read, self.now)
        self.assertEqual(m.transition(result, other), "incidente")
        latest["errors"] = {}
        latest["results"]["mundo"] = "C"
        self.assertEqual(m.transition(other, m.monitor(self.read, self.now)), "recuperacao")

    def test_ai_grace(self):
        self.rows.append(dict(self.run, id=43, status="in_progress", conclusion=None))
        self.ai["latest"]["bulletin"] = utc(self.now - timedelta(minutes=10))
        self.ai["latest"]["utc"] = self.ai["latest"]["bulletin"]
        during = m.monitor(self.read, self.now + timedelta(minutes=45))
        self.assertTrue(during["ia"]["em_processamento"])
        self.assertEqual(during["codigos"], [])
        late = m.monitor(self.read, self.now + timedelta(minutes=46))
        self.assertFalse(late["ia"]["em_processamento"])
        self.assertEqual(set(late["codigos"]), {"pendente", "ia_divergente"})

    def test_ai_missing_during_grace(self):
        self.rows.append(dict(self.run, id=43, status="in_progress", conclusion=None))

        def absent(key):
            if key == "ia":
                raise OSError("em publicação")
            return self.read(key)

        during = m.monitor(absent, self.now + timedelta(minutes=1))
        self.assertTrue(during["ia"]["em_processamento"])
        self.assertEqual(during["codigos"], [])
        self.rows[-1]["status"] = "completed"
        self.rows[-1]["conclusion"] = "success"
        after = m.monitor(absent, self.now + timedelta(minutes=2))
        self.assertEqual(after["codigos"], ["ia"])

    def test_pending_does_not_clear_alerts(self):
        incident = self.check("atraso", "ia_atraso", "sem_execucao", delta=timedelta(days=2))
        self.rows.append(dict(self.run, id=43, status="in_progress", conclusion=None))
        self.ai["latest"]["bulletin"] = utc(self.now - timedelta(minutes=10))
        self.ai["latest"]["utc"] = self.ai["latest"]["bulletin"]
        pending = self.check()
        self.ai["latest"]["bulletin"] = self.doc["utc"]
        self.ai["latest"]["utc"] = self.doc["utc"]
        normal = self.check()
        with tempfile.NamedTemporaryFile() as local:
            path = Path(local.name)
            m.save(path, incident)
            m.save(path, pending)
            self.assertEqual(pending["mudanca"], "sem_aviso")
            m.save(path, normal)
            self.assertEqual(normal["mudanca"], "recuperacao")
            m.save(path, normal)
            self.assertEqual(normal["mudanca"], "sem_aviso")

    def test_ai_summary(self):
        latest = self.ai["latest"]
        del latest["results"]["fontes"]
        latest["errors"]["fontes"] = "inferencia"
        result = self.check("ia_parcial")
        with patch.dict(m.os.environ, {"GITHUB_ACTIONS": "false"}), redirect_stdout(io.StringIO()) as output:
            m.report(result)
        self.assertIn("9 de 10 agentes de IA", output.getvalue())
        self.assertIn(
            "[Execução da IA](https://github.com/aldenirfilho/realmetaverso/actions/runs/42)", output.getvalue()
        )
        self.assertIn("Agentes sem resposta válida · fontes", output.getvalue())
        self.assertIn("fontes com leitura válida", output.getvalue())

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
        self.check("atraso", "ia_atraso", "sem_execucao", delta=timedelta(hours=36, seconds=1))
        self.check("futuro", "ia_futuro", delta=timedelta(seconds=-1))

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
