"""Verifica a ÉGIDE publicada sem executar a coleta, alterar o site ou gravar conteúdo recebido.

Uso no Mac: python3 -B monitor_egide.py --estado /caminho/estado.json --notificar
Sem opções: consulta em modo de leitura, com código 0 para normal e 1 para incidente.
"""

from __future__ import annotations

import argparse
import json
import os
import signal
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from http.client import HTTPException
from pathlib import Path
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

sys.path.insert(0, str(Path(__file__).resolve().parent))
import egide
import egide_ia

REPO = "aldenirfilho/realmetaverso"
FLOW = f"https://api.github.com/repos/{REPO}/actions/workflows/egide.yml"
URLS = {
    "fluxo": FLOW,
    "rodadas": FLOW + "/runs?branch=main&per_page=12",
    "pagina": "https://aldenirfilho.github.io/realmetaverso/egide/",
    "ia": f"https://raw.githubusercontent.com/{REPO}/dados-egide-360x/egide/ia.json",
    "boletim": f"https://raw.githubusercontent.com/{REPO}/dados-egide-360x/egide/boletim.json",
}
LIMIT = 1_500_000
LATE = timedelta(hours=36)
GRACE = timedelta(minutes=45)
ROLES = frozenset(
    ("escopo", "fontes", "linha_de_base", "sentinela", "prisma", "contraprova", "brasil", "mundo", "amparo", "memoria")
)
MESSAGES = {
    "ia": "Não foi possível obter o registro público da revisão por IA.",
    "ia_formato": "O registro de IA não passou pela validação de integridade.",
    "ia_futuro": "A revisão por IA contém horário posterior ao relógio do monitor.",
    "ia_atraso": "A última revisão por IA tem mais de 36 horas.",
    "ia_divergente": "A revisão por IA corresponde a outro boletim.",
    "ia_parcial": "Faltam respostas válidas de um ou mais agentes de IA.",
    "fluxo": "Não foi possível conferir a configuração do coletor.",
    "inativo": "O fluxo de coleta está desativado.",
    "rodadas": "Não foi possível consultar as execuções do coletor.",
    "ausente": "Nenhuma coleta concluída na main foi localizada.",
    "pendente": "Há uma execução sem conclusão há mais de 45 minutos.",
    "falha": "A última coleta concluída na main não teve sucesso.",
    "sem_execucao": "A última execução concluída na main tem mais de 36 horas.",
    "pagina": "A página pública não respondeu como esperado.",
    "boletim": "Não foi possível obter o boletim público.",
    "formato": "O boletim não passou pela validação de integridade.",
    "futuro": "O horário da coleta é posterior ao relógio do monitor.",
    "atraso": "A última coleta publicada tem mais de 36 horas.",
    "parcial": "Há fontes sem leitura válida na rodada publicada.",
    "limite": "A consulta ultrapassou o tempo máximo de verificação.",
}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def get(key):
    url = URLS[key]
    headers = {"User-Agent": "Egide360X-monitor/1.0", "Accept-Encoding": "identity"}
    if key in ("fluxo", "rodadas"):
        headers["Accept"] = "application/vnd.github+json"
    request = Request(url, headers=headers)
    with build_opener(ProxyHandler({}), NoRedirect()).open(request, timeout=9) as response:
        if response.status != 200 or response.geturl() != url:
            raise ValueError("resposta")
        body = response.read(LIMIT + 1)
    if not 0 < len(body) <= LIMIT:
        raise ValueError("tamanho")
    return body.decode("utf-8-sig")


def check_runs(rows, now, codes, outcome):
    # Os testes de propostas e as execuções em outros ramos não atestam a coleta.
    relevant = [
        row
        for row in rows
        if row["head_branch"] == "main" and row["event"] in ("push", "schedule", "workflow_dispatch")
    ]
    completed = [row for row in relevant if row["status"] == "completed"]
    waiting = [now - egide.stamp(row["created_at"]) for row in relevant if row["status"] != "completed"]
    running = any(timedelta() <= elapsed <= GRACE for elapsed in waiting)
    if any(elapsed > GRACE for elapsed in waiting):
        codes.add("pendente")
    if not completed:
        if not running:
            codes.add("ausente")
        return running
    last = max(completed, key=lambda row: egide.stamp(row["created_at"]))
    if type(last["id"]) is not int or last["id"] <= 0:
        raise ValueError("execução")
    outcome["execucao"] = last["id"]
    if last["conclusion"] != "success":
        codes.add("falha")
    if now - egide.stamp(last["created_at"]) > LATE:
        codes.add("sem_execucao")
    return running


def check_data(doc, now, codes, outcome):
    t = egide.stamp(doc["utc"])
    if t > now:
        codes.add("futuro")
        return
    if doc.get("schema") == 2 and hasattr(egide, "legacy"):
        egide.legacy(doc)
    else:
        egide.validate(doc)
    ok, total = doc["agents"]["fontes"]
    if type(ok) is not int or type(total) is not int or not 0 <= ok <= total or total == 0:
        raise ValueError("cobertura")
    outcome["coleta"] = doc["utc"]
    outcome["cobertura"] = [ok, total]
    if now - t > LATE:
        codes.add("atraso")
    if ok < total:
        codes.add("parcial")


def check_ai(doc, now, codes, outcome):
    latest = doc["latest"]
    reviewed = egide.stamp(latest["utc"])
    seen = egide.stamp(latest["bulletin"])
    if max(reviewed, seen) > now:
        codes.add("ia_futuro")
        return
    egide_ia.validate(doc)
    run = latest["run"]
    if type(run) is not int or run < 1 or seen > reviewed:
        raise ValueError("cronologia da revisão")
    roles = doc["order"]
    ok, errors = set(latest["results"]), set(latest["errors"])
    if len(roles) != 10 or set(roles) != ROLES or ok & errors or ok | errors != ROLES:
        raise ValueError("papéis de IA")
    outcome["ia"].update(
        utc=latest["utc"],
        boletim=latest["bulletin"],
        execucao=run,
        link=f"https://github.com/{REPO}/actions/runs/{run}",
        cobertura=[len(ok), len(roles)],
        falhas=[role for role in roles if role in errors],
    )
    if now - reviewed > LATE:
        codes.add("ia_atraso")
    if errors:
        codes.add("ia_parcial")


def match_ai(now, codes, outcome, running):
    # Não atribuir a uma coleta nova as revisões da coleta anterior.
    if not outcome["coleta"]:
        return
    ai = outcome["ia"]
    bulletin = egide.stamp(outcome["coleta"])
    if ai["boletim"] == outcome["coleta"]:
        return
    if ai["boletim"]:
        codes.add("ia_divergente")
    if (
        running
        and now - bulletin <= GRACE
        and ("ia" in codes or (ai["boletim"] and egide.stamp(ai["boletim"]) < bulletin))
    ):
        ai["em_processamento"] = True
        codes.difference_update({"ia", "ia_divergente", "ia_atraso", "ia_parcial"})


def empty_state(now):
    return {
        "utc": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "execucao": None,
        "coleta": None,
        "cobertura": None,
        "ia": {
            "utc": None,
            "boletim": None,
            "execucao": None,
            "link": None,
            "cobertura": None,
            "falhas": [],
            "em_processamento": False,
        },
    }


def monitor(reader=get, instant=None):
    now = instant or datetime.now(timezone.utc)
    outcome = empty_state(now)
    running = False
    codes = set()
    for key in URLS:
        try:
            body = reader(key)
        except (OSError, ValueError, HTTPException):
            codes.add(key)
            continue
        try:
            if key == "fluxo":
                if json.loads(body)["state"] != "active":
                    codes.add("inativo")
            elif key == "rodadas":
                running = check_runs(json.loads(body)["workflow_runs"], now, codes, outcome)
            elif key == "ia":
                check_ai(json.loads(body), now, codes, outcome)
            elif key == "pagina":
                if "égide" not in body.lower() or 'id="status"' not in body:
                    codes.add("pagina")
            else:
                check_data(json.loads(body), now, codes, outcome)
        except (ValueError, TypeError, LookupError, AttributeError, OverflowError, RecursionError):
            codes.add({"boletim": "formato", "ia": "ia_formato"}.get(key, key))
    match_ai(now, codes, outcome, running)
    return finish(outcome, codes)


def finish(outcome, codes):
    outcome["codigos"] = sorted(codes)
    outcome["motivos"] = [MESSAGES[key] for key in outcome["codigos"]]
    outcome["ok"] = not codes
    return outcome


class Deadline(Exception):
    pass


def stop(*args):
    raise Deadline


def run_bounded():
    # O alarme também abrange resolução de DNS e respostas que não terminam.
    previous = signal.signal(signal.SIGALRM, stop)
    signal.alarm(60)
    try:
        return monitor()
    except Deadline:
        return finish(empty_state(datetime.now(timezone.utc)), {"limite"})
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, previous)


def transition(before, after):
    new = set(after["codigos"])
    prior = set(before["codigos"]) if before else set()
    if new - prior:
        return "incidente"
    if "ia_parcial" in new and before and set(after["ia"]["falhas"]) - set(before.get("ia", {}).get("falhas", [])):
        return "incidente"
    if prior and not new and not after["ia"]["em_processamento"]:
        return "recuperacao"
    return "sem_aviso"


def notify(change):
    if change == "incidente":
        command = 'display notification "A consulta apontou uma falha. Confira o monitor." with title "ÉGIDE 360X"'
    else:
        command = 'display notification "A verificação voltou ao normal." with title "ÉGIDE 360X"'
    try:
        subprocess.run(
            ["/usr/bin/osascript", "-e", command],
            timeout=6,
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except (OSError, subprocess.SubprocessError):
        return False
    return True


def save(path, result, announce=False):
    try:
        before = json.loads(path.read_text(encoding="utf-8"))
        before = before.get("ultimo_confirmado", before)
        if (
            not isinstance(before["codigos"], list)
            or not set(before["codigos"]) <= MESSAGES.keys()
            or not set(before.get("ia", {}).get("falhas", [])) <= ROLES
        ):
            before = None
    except (OSError, TypeError, ValueError, KeyError, AttributeError):
        before = None
    # Não anunciar recuperação antes da nova resposta nem esquecer incidentes em aberto.
    if result["ia"]["em_processamento"] and not result["codigos"] and before and before["codigos"]:
        result["ultimo_confirmado"] = {
            "codigos": before["codigos"],
            "ia": {"falhas": before.get("ia", {}).get("falhas", [])},
        }
    change = transition(before, result)
    result["mudanca"] = change
    if announce and change != "sem_aviso":
        result["aviso_solicitado"] = notify(change)
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=path.parent, delete=False) as pending:
        tmp = Path(pending.name)
        try:
            json.dump(result, pending, ensure_ascii=False, indent=2)
            pending.write("\n")
            pending.flush()
            os.fsync(pending.fileno())
            pending.close()
            os.replace(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)


def report(result):
    title = "Conferência sem falhas" if result["ok"] else "Verificação requer atenção"
    ai = result["ia"]
    if result["ok"] and ai["em_processamento"]:
        title = "Aguardando a revisão por IA"
    body = [
        f"## ÉGIDE 360X · {title}",
        f"Verificação em {result['utc']}.",
        "Último boletim validado em " + result["coleta"] + "." if result["coleta"] else "Sem boletim validado.",
    ]
    if result["cobertura"]:
        ok, total = result["cobertura"]
        body.append(f"{ok} de {total} fontes com leitura válida.")
    if ai["em_processamento"]:
        body.append("A revisão do boletim atual está dentro da tolerância de 45 minutos.")
    if ai["cobertura"]:
        reviews, expected = ai["cobertura"]
        body.append(
            f"Última revisão registrada em {ai['utc']} para o boletim de {ai['boletim']}. "
            f"{reviews} de {expected} agentes de IA com resposta válida."
        )
        body.append(f"[Execução da IA]({ai['link']})")
        if ai["falhas"]:
            body.append("Agentes sem resposta válida · " + ", ".join(ai["falhas"]))
    else:
        body.append("Sem registro de IA validado.")
    if result["execucao"]:
        body.append(f"[Última execução concluída](https://github.com/{REPO}/actions/runs/{result['execucao']})")
    body.extend(f"- {reason}" for reason in result["motivos"])
    summary = "\n\n".join(body) + "\n"
    print(summary)
    if os.environ.get("GITHUB_ACTIONS") == "true":
        for reason in result["motivos"]:
            print(f"::error title=ÉGIDE 360X::{reason}")
        if os.environ.get("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as handle:
                handle.write(summary)


def main():
    parser = argparse.ArgumentParser(description="Verifica o boletim público e o agendamento da ÉGIDE 360X.")
    parser.add_argument("--estado", type=Path, help="arquivo JSON local, em diretório existente")
    parser.add_argument(
        "--notificar", action="store_true", help="solicita aviso local de falha nova ou recuperação no Mac"
    )
    args = parser.parse_args()
    if args.notificar and (args.estado is None or sys.platform != "darwin"):
        parser.error("--notificar requer macOS e --estado")
    result = run_bounded()
    report(result)
    if args.estado:
        save(args.estado, result, args.notificar)
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
