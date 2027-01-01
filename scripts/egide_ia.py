"""Registro da revisão editorial diária. Nenhuma dependência de rede ou inferência para ler os resultados."""

from __future__ import annotations

import calendar
import json
import re
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import egide

MODEL = "Qwen2.5-1.5B-Instruct-Q4_K_M"
IDS = [
    "escopo",
    "fontes",
    "linha_de_base",
    "sentinela",
    "prisma",
    "contraprova",
    "brasil",
    "mundo",
    "amparo",
    "memoria",
]
ERRORS = {"modelo", "inferencia", "resposta", "tempo"}
PROFILES = egide.TARGET.parent / "perfis-ia.json"


def valid_date(day):
    return isinstance(day, str) and egide.day_ok(day, date.max)


def validate(doc):
    if (
        not isinstance(doc, dict)
        or set(doc) != {"schema", "model", "order", "days", "start", "latest"}
        or doc["schema"] != 1
        or type(doc["schema"]) != int
        or doc["model"] != MODEL
        or doc["order"] != IDS
    ):
        raise ValueError("esquema")
    hist = doc["days"]
    last = doc["latest"]
    if type(last) != dict or set(last) != {"bulletin", "utc", "run", "results", "errors"}:
        raise ValueError("última")
    if type(last["run"]) != int or not 1 <= last["run"] < 2**53:
        raise ValueError("execução")
    stamp = egide.stamp(last["utc"])
    if egide.stamp(last["bulletin"]) > stamp or stamp > datetime.now(timezone.utc):
        raise ValueError("relógio")
    latest = last["bulletin"][:10]
    if type(hist) != dict or not 1 <= len(hist) <= 36 * 31 or not valid_date(doc["start"]) or latest not in hist:
        raise ValueError("histórico")
    for day, bits in hist.items():
        if (
            not valid_date(day)
            or not doc["start"] <= day <= latest
            or egide.month_index(latest[:7]) - egide.month_index(day[:7]) >= 36
            or type(bits) != str
            or not re.fullmatch("[01]{10}", bits)
        ):
            raise ValueError("dia")
    ok, err = last["results"], last["errors"]
    if (
        type(ok) != dict
        or type(err) != dict
        or set(ok) & set(err)
        or (set(ok) | set(err)) != set(IDS)
        or not all(type(v) == str and v in ("A", "B", "C") for v in ok.values())
        or not all(type(v) == str and v in ERRORS for v in err.values())
        or hist[latest] != "".join("1" if i in ok else "0" for i in IDS)
    ):
        raise ValueError("respostas")
    return doc


def combine(old, last):
    day = last["bulletin"][:10]
    history = {}
    start = day
    if old is not None:
        validate(old)
        if last["bulletin"] < old["latest"]["bulletin"] or last["utc"] < old["latest"]["utc"]:
            raise ValueError("regressão")
        if last["bulletin"] == old["latest"]["bulletin"] and not old["latest"]["errors"]:
            return old
        start = old["start"]
        history = {k: v for k, v in old["days"].items() if egide.month_index(day[:7]) - egide.month_index(k[:7]) < 36}
    history[day] = "".join("1" if key in last["results"] else "0" for key in IDS)
    return validate({"schema": 1, "model": MODEL, "order": IDS, "start": start, "days": history, "latest": last})


def review(boletim, previous, run, infer, clock=None):
    """Uma inferência por perfil, sem memória compartilhada entre as mensagens."""
    egide.validate(boletim)
    instant = clock or datetime.now(timezone.utc)
    if instant - egide.stamp(boletim["utc"]) > timedelta(hours=36):
        raise ValueError("boletim atrasado")
    if previous:
        validate(previous)
        if previous["latest"]["bulletin"] == boletim["utc"] and not previous["latest"]["errors"]:
            return previous
    summary = boletim["agents"]
    m = boletim["reports"][boletim["utc"][:7]]
    # Só contagens próprias e indicadores técnicos. Nada oriundo do texto das fontes.
    features = {
        "fontes válidas e previstas": summary["fontes"],
        "Brasil, leituras e itens no tema": summary["brasil"],
        "exterior, leituras e itens no tema": summary["mundo"],
        "guias de apoio lidos": len(summary["amparo"]),
        "leituras sem data editorial": sum(r["ok"] and r["values"][3] is None for r in boletim["sources"].values()),
        "falhas no mês até o corte": m["attempts"] - m["ok"],
        "dias observados e previstos no mês": [m["days"], m["expected"]],
        "meses completos comparáveis": summary["linha_de_base"][0],
        "CUSUM disponível": summary["sentinela"] is not None,
        "limiar cruzado": bool(summary["sentinela"] and summary["sentinela"][1]),
        "composição disponível": summary["prisma"] is not None,
        "dias de histórico": len(boletim["history"]),
    }
    profiles = json.loads(PROFILES.read_text(encoding="utf8"))
    if list(profiles) != IDS:
        raise ValueError("perfis")
    result = {}
    errors = {}
    for key in IDS:
        try:
            if infer is None:
                errors[key] = "modelo"
                continue
            code = infer(key, profiles[key], features.copy())
            if type(code) != str or code not in ("A", "B", "C"):
                errors[key] = "resposta"
            else:
                result[key] = code
        except TimeoutError:
            errors[key] = "tempo"
        except (ValueError, RuntimeError, LookupError, OSError, TypeError):
            errors[key] = "inferencia"
    when = clock or datetime.now(timezone.utc)
    last = {
        "utc": when.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "bulletin": boletim["utc"],
        "run": run,
        "results": result,
        "errors": errors,
    }
    return combine(previous, last)


def monthly_section(month, data):
    title = "\n## Revisão diária por IA\n\n"
    if data is None:
        return title + "Sem registro de IA disponível para este fechamento. Não inferir sucesso ou falha.\n"
    validate(data)
    y, m = map(int, month.split("-"))
    end = date(y, m, calendar.monthrange(y, m)[1])
    start = max(date(y, m, 1), date.fromisoformat(data["start"]))
    if start > end:
        return title + "O mês antecede a primeira rodada documentada de IA.\n"
    masks = [v for day, v in data["days"].items() if day[:7] == month]
    expected = (end - start).days + 1
    ok = sum(row.count("1") for row in masks)
    lines = [
        (
            f"Modelo {data['model']}. Dez perfis por rodada, na data UTC do boletim. "
            "Cada perfil escolhe uma prioridade de revisão entre três opções. As escolhas não alteram os dados de origem."
        ),
        "",
        f"- Dias com registro desde a ativação no período, {len(masks)} de {expected}.",
        f"- Dias sem registro, {expected - len(masks)}.",
        f"- Respostas válidas, {ok} de {10 * len(masks)}. Falhas registradas, {10 * len(masks) - ok}.",
        "",
        "| Perfil | Respostas válidas | Falhas |",
        "| --- | ---: | ---: |",
    ]
    profiles = json.loads(PROFILES.read_text(encoding="utf8"))
    for j, k in enumerate(IDS):
        count = sum(row[j] == "1" for row in masks)
        lines.append(f"| {profiles[k]['name']} | {count} | {len(masks) - count} |")
    lines += [
        "",
        (
            "Uma resposta válida indica conclusão técnica. A qualidade das recomendações exige revisão humana. "
            "A disponibilidade das fontes usa outro denominador."
        ),
        "",
    ]
    return title + "\n".join(lines)
