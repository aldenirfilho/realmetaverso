"""ÉGIDE 360X. Metadados agregados, lista fechada, sem credenciais nem relatos."""

from __future__ import annotations

import argparse
import calendar
import itertools
import json
import os
import re
import statistics
import sys
import unicodedata
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime
from http.client import HTTPException
from math import log, sqrt
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "egide" / "boletim.json"
SITES = {
    "procon": "https://www.procon.sp.gov.br/feed/?s=golpe&post_type=post",
    "cert": "https://cert.br/rss/certbr-rss.xml",
    "mj": "https://www.gov.br/mj/pt-br/assuntos/sua-protecao/trafico-de-pessoas/prevencao/vai-viajar-fique-atento-a-1",
    "incibe": "https://www.incibe.es/ciudadania/avisos/feed",
    "ic3": "https://www.ic3.gov/PSA/rss",
    "canada": "https://antifraudcentre-centreantifraude.ca/scams-fraudes/job-emploi-eng.htm",
    "onu": "https://www.unodc.org/southasia/en/frontpage/2026/September/south-asia_-trafficked-to-scam-an-emerging-threat.html",
    "govuk": "https://www.gov.uk/report-suspicious-emails-websites-phishing",
    "argentina": "https://www.argentina.gob.ar/seguridad/ciberdelito/recomendaciones-para-evitar-estafas-en-internet",
    "singapura": "https://www.scamshield.gov.sg/i-want-protection-from-scams/learn-to-recognise-scams/job-scams/",
    "franca": "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing",
    "zelandia": "https://www.immigration.govt.nz/contact-us/get-help-for-victims-of-migrant-exploitation/",
    "europol": "https://www.europol.europa.eu/operations-services-and-innovation/public-awareness-and-prevention-guides/money-muling",
}
GUIDES = {
    "argentina": ("argentina.gob.ar", "estafas en internet", 2),
    "singapura": ("scamshield", "job scams", 2),
    "franca": ("cybermalveillance.gouv.fr", "phishing ou hameconnage", 2),
    "zelandia": ("immigration new zealand", "migrant exploitation", 1),
    "europol": ("europol", "money muling", 2),
}
LABELS = {
    "procon": "Procon-SP",
    "cert": "CERT.br",
    "mj": "Ministério da Justiça",
    "incibe": "INCIBE",
    "ic3": "IC3",
    "canada": "Centro Antifraude do Canadá",
    "onu": "UNODC",
    "govuk": "GOV.UK",
    "argentina": "Argentina.gob.ar",
    "singapura": "ScamShield",
    "franca": "Cybermalveillance.gouv.fr",
    "zelandia": "Immigration New Zealand",
    "europol": "Europol",
}
BR = {"procon", "cert", "mj"}
FEEDS = {"procon", "cert", "incibe", "ic3"}
HOSTS = {
    "procon": {"www.procon.sp.gov.br"},
    "cert": {
        "cert.br",
        "www.cert.br",
        "cartilha.cert.br",
        "cursos.cert.br",
        "forum.cert.br",
        "stats.cert.br",
        "cidadaonarede.nic.br",
        "www.nic.br",
        "nic.br",
        "internetsegura.br",
        "www.internetsegura.br",
    },
    "incibe": {"www.incibe.es"},
    "ic3": {"www.ic3.gov", "ic3.gov"},
}
TOPICS = (
    (
        "exploracao",
        r"\b(?:trafico de pessoas|trata de personas|human trafficking|forced labor|forced labour|trafficked|exploitation|job scam|employment scam|oferta de trabalho|ofertas? de empleo)",
    ),
    (
        "fraude",
        r"\b(?:golpe|estafa|fraud|scam|suplanta|phishing|smishing|fals[oa]|impost|deceptive|extortion|chantagem|extors|impersonat)",
    ),
)
LIMIT = 2_500_000


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *a, **kw):
        return None


def get(key):
    url = SITES[key]
    req = Request(
        url, headers={"User-Agent": "Egide360X/2.0 (public institutional bulletins)", "Accept-Encoding": "identity"}
    )
    with build_opener(ProxyHandler({}), NoRedirect()).open(req, timeout=18) as r:
        if r.status != 200 or r.geturl() != url:
            raise ValueError("HTTP")
        raw = r.read(LIMIT + 1)
    if not 0 < len(raw) <= LIMIT:
        raise ValueError("size")
    return raw.decode("utf-8-sig", "strict")


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(c))


def feed(key, txt, today):
    if len(txt) > LIMIT or re.search(r"<!\s*(DOCTYPE|ENTITY)", txt, re.IGNORECASE):
        raise ValueError("xml")
    channel = ET.fromstring(txt).find("channel")
    if channel is None or not 1 <= len(channel.findall("item")) <= 100:
        raise ValueError("feed")
    source = urlsplit(channel.findtext("link", "").strip())
    if source.scheme != "https" or source.netloc not in HOSTS[key]:
        raise ValueError("channel")
    hits = [0, 0]
    seen = set()
    dates = []
    matching = []
    for item in channel.findall("item"):
        title = " ".join(item.findtext("title", "").split())
        link = item.findtext("link", "").strip()
        u = urlsplit(link)
        if u.scheme != "https" or u.netloc not in HOSTS[key] or not 3 <= len(title) <= 500:
            continue
        try:
            dt = parsedate_to_datetime(re.sub(r"([+-]\d\d):(\d\d)$", r"\1\2", item.findtext("pubDate", "").strip()))
        except (ValueError, TypeError, OverflowError):
            continue
        if not dt or dt.tzinfo is None:
            continue
        day = dt.astimezone(timezone.utc).date()
        unique = (title, day)
        if day > today or day.year < 1995 or unique in seen:
            continue
        seen.add(unique)
        dates.append(day)
        for n, (_, pat) in enumerate(TOPICS):
            if re.search(pat, norm(title)):
                hits[n] += 1
                matching.append(day)
                break
    if not seen:
        raise ValueError("empty")
    return [len(seen), *hits, max(dates).isoformat(), max(matching).isoformat() if matching else None]


def guide(key, txt, today):
    if len(txt) > LIMIT:
        raise ValueError("size")
    if key in GUIDES:
        institution, topic, category = GUIDES[key]
        page = norm(txt)
        if not (institution in page and topic in page and len(txt) >= 1000):
            raise ValueError("page")
        pat = r'(?:property="?article:modified_time"?\s+content=|"dateModified"\s*:\s*)"(\d{4}-\d\d-\d\d)'
        dates = re.findall(pat, txt, re.IGNORECASE) if key != "zelandia" else []
        when = max((date.fromisoformat(v) for v in dates), default=None)
        if when and not date(1995, 1, 1) <= when <= today:
            raise ValueError("future")
        if not when and key not in {"zelandia", "franca"}:
            raise ValueError("missing date")
        value = when.isoformat() if when else None
        return [1, int(category == 1), int(category == 2), value, value]
    if key == "mj":
        if "viajar" not in txt.lower() or "tráfico" not in txt.lower():
            raise ValueError("page")
        rows = re.findall(
            r'class="document(?:Published|Modified)"[\s\S]{0,600}?class="value"[^>]*>\s*(\d\d/\d\d/\d{4})', txt
        )
        when = max(datetime.strptime(v, "%d/%m/%Y").date() for v in rows)
    else:
        pat, word = {
            "onu": (r'name="posting-date"\s+content="(\d{4}-\d\d-\d\d)', "trafficked to scam"),
            "canada": (r'property="dateModified"[^>]*>\s*(\d{4}-\d\d-\d\d)', "job"),
            "govuk": (r'"dateModified"\s*:\s*"(\d{4}-\d\d-\d\d)', "phishing"),
        }[key]
        if word not in txt.lower():
            raise ValueError("topic")
        matches = re.findall(pat, txt, re.IGNORECASE)
        when = max(date.fromisoformat(v) for v in matches)
    if not date(1995, 1, 1) <= when <= today:
        raise ValueError("future")
    return [1, int(key in ("onu", "mj")), int(key not in ("onu", "mj")), when.isoformat(), when.isoformat()]


def day_ok(s, ref):
    return (
        type(s) == str
        and len(s) == 10
        and date(1995, 1, 1) <= date.fromisoformat(s) <= ref
        and date.fromisoformat(s).isoformat() == s
    )


def stamp(s):
    if type(s) != str or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", s):
        raise ValueError("utc")
    return datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)


def check_record(r, d, key):
    if type(r) != dict or set(r) != {"ok", "last", "values"} or type(r["ok"]) != bool:
        raise ValueError("shape")
    v = r["values"]
    if r["last"] is None and v is None and not r["ok"]:
        return
    if stamp(r["last"]) > d or (r["ok"] and stamp(r["last"]) != d):
        raise ValueError("stamp")
    if type(v) != list or len(v) != 5 or not all(type(a) == int and 0 <= a <= 100 for a in v[:3]):
        raise ValueError("totals")
    if key in GUIDES:
        category = GUIDES[key][2]
        if v[:3] != [1, int(category == 1), int(category == 2)] or v[3] != v[4]:
            raise ValueError("guide category")
        if key in {"zelandia", "franca"} and v[3] is None:
            return
    if not 0 <= v[1] + v[2] <= v[0] or v[0] == 0 or not day_ok(v[3], stamp(r["last"]).date()):
        raise ValueError("data")
    if key not in FEEDS and (v[0] != 1 or v[1] + v[2] != 1):
        raise ValueError("guide")
    if v[1] + v[2]:
        if not day_ok(v[4], date.fromisoformat(v[3])):
            raise ValueError("date")
    elif v[4] is not None:
        raise ValueError("date")


def month_index(code):
    year, month = map(int, code.split("-"))
    if code != f"{year:04}-{month:02}" or not 1 <= month <= 12 or year < 1995:
        raise ValueError("month")
    return year * 12 + month


# Um caractere por fonte e dia UTC. A tentativa mais recente substitui a anterior.
# "-" indica que a fonte ainda não integrava o conjunto. Ausência do dia é uma lacuna.
KEEP = 36
ORDER = list(SITES)
ALL_KEYS = set(ORDER)
BASE_KEYS = set(ORDER[:8])


def code_at(i):
    y, m = divmod(i - 1, 12)
    return f"{y:04}-{m + 1:02}"


def mask(rows):
    return "".join(("1" if rows[k]["ok"] else "0") if k in rows else "-" for k in ORDER)


def reports_for(history, start, cutoff):
    """Derivação completa e determinística, inclusive meses inteiros sem execução."""
    end = month_index(cutoff[:7])
    first = max(month_index(start[:7]), end - KEEP + 1)
    reports = {}
    full = {}
    for index in range(first, end + 1):
        m = code_at(index)
        reports[m] = {
            "days": 0,
            "expected": calendar.monthrange(*map(int, m.split("-")))[1] if index < end else int(cutoff[8:10]),
            "attempts": 0,
            "ok": 0,
            "br": [0, 0],
            "world": [0, 0],
            "bySource": {k: [0, 0] for k in ORDER},
            "closed": index < end,
            "comparable": False,
        }
        full[m] = True
    for day, row in history.items():
        m = day[:7]
        rep = reports[m]
        rep["days"] += 1
        full[m] &= "-" not in row
        for k, bit in zip(ORDER, row):
            if bit == "-":
                continue
            ok = int(bit)
            rep["ok"] += ok
            rep["attempts"] += 1
            for pair in (rep["bySource"][k], rep["br" if k in BR else "world"]):
                pair[0] += ok
                pair[1] += 1
    for m, rep in reports.items():
        rep["comparable"] = full[m] and rep["days"] == rep["expected"]
    return reports


def comparable_months(reports):
    # A linha de base recomeça após interrupção ou alteração do conjunto de fontes.
    months = {}
    for m, rep in reports.items():
        if rep["closed"] and not rep["comparable"]:
            months.clear()
            continue
        br, world = rep["br"], rep["world"]
        months[m] = [rep["attempts"], br[1] - br[0], world[1] - world[0]]
    return dict(list(months.items())[-19:])


def same(a, b):
    return json.dumps(a, sort_keys=True, allow_nan=False) == json.dumps(b, sort_keys=True, allow_nan=False)


def validate(doc):
    fields = {"schema", "utc", "order", "start", "sources", "months", "agents", "history", "reports", "initial"}
    if type(doc) != dict or set(doc) != fields or doc["schema"] != 3 or doc["order"] != ORDER:
        raise ValueError("schema")
    dt = stamp(doc["utc"])
    if dt > datetime.now(timezone.utc) or type(doc["sources"]) != dict or set(doc["sources"]) != ALL_KEYS:
        raise ValueError("sources")
    for k, r in doc["sources"].items():
        check_record(r, dt, k)
    if not day_ok(doc["start"], dt.date()):
        raise ValueError("start")
    current = month_index(doc["utc"][:7])
    initial = doc["initial"]
    if initial is not None:
        if type(initial) != dict or set(initial) != {"utc", "row", "months"}:
            raise ValueError("initial")
        if stamp(initial["utc"]) > dt or initial["utc"][:10] != doc["start"]:
            raise ValueError("origin")
        if not isinstance(initial["row"], str) or not re.fullmatch(r"[01]{8}", initial["row"]):
            raise ValueError("initial_row")
        check_legacy_months(initial["months"], initial["utc"])
    history = doc["history"]
    if type(history) != dict or not 1 <= len(history) <= KEEP * 31 or list(history) != sorted(history):
        raise ValueError("history")
    for day, row in history.items():
        if not day_ok(day, dt.date()) or day < doc["start"] or current - month_index(day[:7]) >= KEEP:
            raise ValueError("day")
        is_legacy = initial and day == doc["start"] and row == initial["row"] + "-" * (len(ORDER) - 8)
        if not is_legacy and (type(row) != str or len(row) != len(ORDER) or set(row) - {"0", "1"}):
            raise ValueError("mask")
    if history.get(doc["utc"][:10]) != mask(doc["sources"]):
        raise ValueError("latest")
    reports = reports_for(history, doc["start"], doc["utc"])
    if not same(doc["reports"], reports) or not same(doc["months"], comparable_months(reports)):
        raise ValueError("reports")
    if not same(doc["agents"], run_agents(doc)):
        raise ValueError("agents")
    return doc


def checked(doc):
    if type(doc) == dict and doc.get("schema") == 2:
        return legacy(doc)
    return validate(doc)


def compose(previous, rows, utc):
    initial = None
    start = utc[:10]
    history = {}
    if previous:
        checked(previous)
        if previous["utc"] > utc:
            raise ValueError("clock")
        if previous["schema"] == 2:
            start = previous["utc"][:10]
            history[start] = mask(previous["sources"])
            initial = {"utc": previous["utc"], "row": history[start][:8], "months": previous["months"]}
        else:
            start = previous["start"]
            history = dict(previous["history"])
            initial = previous["initial"]
    history[utc[:10]] = mask(rows)
    cutoff = month_index(utc[:7]) - KEEP
    history = {d: v for d, v in history.items() if month_index(d[:7]) > cutoff}
    reports = reports_for(history, start, utc)
    doc = {
        "schema": 3,
        "utc": utc,
        "initial": initial,
        "start": start,
        "order": ORDER,
        "sources": rows,
        "history": history,
        "reports": reports,
        "months": comparable_months(reports),
    }
    doc["agents"] = run_agents(doc)
    return validate(doc)


def legacy(doc):
    if type(doc) != dict or set(doc) != {"schema", "utc", "sources", "months", "agents"} or doc["schema"] != 2:
        raise ValueError("schema")
    d = stamp(doc["utc"])
    if d > datetime.now(timezone.utc):
        raise ValueError("future")
    if set(doc["sources"]) != BASE_KEYS:
        raise ValueError("sources")
    for k, r in doc["sources"].items():
        check_record(r, d, k)
    check_legacy_months(doc["months"], doc["utc"])
    if json.dumps(doc["agents"], sort_keys=True) != json.dumps(run_agents(doc), sort_keys=True):
        raise ValueError("agents")
    return doc


def check_legacy_months(months, utc):
    if (
        type(months) != dict
        or not 1 <= len(months) <= 19
        or list(months) != sorted(months)
        or list(months)[-1] != utc[:7]
    ):
        raise ValueError("months")
    for m, nums in months.items():
        month_index(m)
        if (
            type(nums) != list
            or len(nums) != 3
            or not all(type(i) == int and 0 <= i <= 100000 for i in nums)
            or nums[0] < 1
            or sum(nums[1:]) > nums[0]
        ):
            raise ValueError("series")
        if nums[0] % 8 or nums[1] > nums[0] * len(BR) // 8 or nums[2] > nums[0] * (8 - len(BR)) // 8:
            raise ValueError("series")


def run_agents(doc):
    # A única série operacional é a disponibilidade técnica das fontes.
    # Nunca se contam ou pontuam indivíduos. Os 10 perfis humanos são complementares.
    data = doc["sources"]
    pool = BASE_KEYS if doc.get("schema") == 2 else ALL_KEYS
    ok = {k for k, r in data.items() if r["ok"]}
    base = {k: sum(data[k]["values"][1:3]) for k in ok}
    months = doc["months"]
    keys = list(months)[:-1]
    series = [months[k] for k in keys]
    complete = len(keys) >= 13 and all(month_index(b) - month_index(a) == 1 for a, b in itertools.pairwise(keys))
    # Só meses com ao menos 90% dos dias esperados (uma ou mais rodadas/dia).
    complete = complete and all(
        months[k][0] >= 0.9 * len(pool) * calendar.monthrange(*map(int, k.split("-")))[1] for k in keys
    )
    stats = None
    cum = None
    comp = None
    if complete:
        rates = [10000 * (a + b) / n for n, a, b in series]
        ref = series[:12]
        prev = sum(a + b for n, a, b in ref)
        exposure = sum(n for n, a, b in ref)
        stats = [
            round(x, 4)
            for x in (
                rates[-1],
                rates[-1] - rates[-2],
                rates[-1] - 2 * rates[-2] + rates[-3],
                statistics.stdev(rates[:12]),
            )
        ]
        if prev:
            s = 0
            first = None
            for m, (e, a, b) in zip(keys[12:], series[12:]):
                s = max(0, s + (a + b) * log(2) - e * prev / exposure)
                if s >= 5 and not first:
                    first = m
            cum = [round(s, 4), first]
            _, a, b = series[-1]
            if a + b:
                p = sum(r[1] for r in ref) / prev
                q = a / (a + b)
                f = min(1, (sqrt(p * q) + sqrt((1 - p) * (1 - q))) ** 2)
                comp = [round(f, 5), round(sqrt(1 - f), 5)]
    return {
        "escopo": set(data) == pool,
        "fontes": [len(ok), len(data)],
        "linha_de_base": [len(keys), stats],
        "sentinela": cum,
        "prisma": comp,
        "contraprova": "parcial" if len(ok) < len(data) else "verificar_cobertura",
        "brasil": [len(ok & BR), sum(base[k] for k in ok & BR)],
        "mundo": [len(ok - BR), sum(base[k] for k in ok - BR)],
        "amparo": sorted(k for k in ok if data[k]["values"][1]),
        "memoria": doc["utc"],
    }


def collect(previous=None, reader=get, instant=None):
    dt = instant or datetime.now(timezone.utc).replace(microsecond=0)
    utc = dt.strftime("%Y-%m-%dT%H:%M:%SZ")
    if previous:
        checked(previous)
        if stamp(previous["utc"]) > dt:
            raise ValueError("clock")

    def one(k):
        try:
            v = (feed if k in FEEDS else guide)(k, reader(k), dt.date())
            r = {"ok": True, "last": utc, "values": v}
            check_record(r, dt, k)
            return r
        except (ValueError, TypeError, OSError, OverflowError, ET.ParseError, HTTPException, RecursionError) as error:
            print(f"{k} · leitura indisponível ({type(error).__name__})", file=sys.stderr)
            old = previous["sources"].get(k, {}) if previous else {}
            return {"ok": False, "last": old.get("last"), "values": old.get("values")}

    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = dict(zip(SITES, pool.map(one, SITES)))
    return compose(previous, rows, utc)


def proportion(ok, n):
    if not n:
        return "sem tentativas"
    return f"{ok}/{n} ({100 * ok / n:.1f}%)".replace(".", ",")


def monthly(doc, month, ai=None):
    """Versão para arquivo. O painel também oferece impressão e exportação."""
    rep = doc["reports"][month]
    label = "Mês encerrado" if rep["closed"] else "Prévia do mês em curso"
    missing = rep["expected"] - rep["days"]
    lines = [
        f"# ÉGIDE 360X · Disponibilidade das fontes em {month}",
        "",
        f"**{label}** · Série em UTC · Análise descritiva automatizada, pendente de revisão humana.",
        "",
        "## Pergunta e método",
        "",
        (
            "Qual fração das consultas previstas nos dias observados obteve conteúdo institucional válido? "
            "A unidade é uma fonte por dia UTC. Conta a última tentativa de cada dia. Uma leitura válida "
            "exige conexão, formato e critérios temáticos ou editoriais definidos para a fonte. "
            "Dias sem rodada e fontes ainda ausentes do painel ficam fora do denominador de tentativas."
        ),
        "",
        "## Resultados",
        "",
        f"- Cobertura do calendário de {proportion(rep['days'], rep['expected'])}. Dias sem rodada até o corte, {missing}.",
        f"- Disponibilidade geral de {proportion(rep['ok'], rep['attempts'])}.",
        f"- Brasil com {proportion(*rep['br'])} e exterior com {proportion(*rep['world'])}.",
        "",
        "| Fonte institucional | Leituras válidas por tentativa | Falhas |",
        "| --- | ---: | ---: |",
    ]
    for k, (ok, n) in rep["bySource"].items():
        lines.append(f"| [{LABELS[k]}]({SITES[k]}) | {proportion(ok, n)} | {n - ok} |")
    lines += [
        "",
        "## Limitações e interpretação",
        "",
        (
            "Consultas sucessivas à mesma instituição são dependentes. Disponibilidade técnica e atualização editorial são "
            "medidas distintas. Guias permanentes e feeds podem repetir conteúdo. O painel não mede ocorrência de crimes, "
            "vítimas ou eficácia de ações preventivas. A análise é descritiva e não pressupõe amostragem aleatória."
        ),
        "",
    ]
    if not rep["attempts"]:
        lines.append("Nenhuma rodada registrada. Não é possível estimar disponibilidade neste mês.")
    elif not rep["closed"] or not rep["comparable"]:
        lines.append(
            "Período aberto, com lacunas ou com alteração do conjunto de fontes. Suspender comparações mensais."
        )
    elif rep["ok"] == rep["attempts"]:
        lines.append(
            "Todas as consultas observadas passaram pelos critérios técnicos. A atualidade editorial requer leitura própria."
        )
    else:
        lines.append(
            "Houve falhas técnicas. Revisar datas, mudanças de formato e disponibilidade de cada origem antes de comparar."
        )
    lines += [
        "",
        "## Reprodutibilidade",
        "",
        (
            "[Método e código](https://github.com/aldenirfilho/realmetaverso/blob/main/docs/EGIDE.md) · "
            "[Painel](https://aldenirfilho.github.io/realmetaverso/egide/#historico)"
        ),
        "",
        "Matriz diária na ordem das fontes da tabela. 1 indica leitura válida, 0 indica falha e o traço indica fonte fora do painel.",
        "",
        "```text",
    ]
    lines.extend(f"{day} {row}" for day, row in doc["history"].items() if day[:7] == month)
    import egide_ia
    return "\n".join(lines + ["```", ""]) + egide_ia.monthly_section(month,ai)


def write_reports(doc, directory, ai=None):
    validate(doc)
    directory.mkdir(parents=True, exist_ok=True)
    for m, r in doc["reports"].items():
        target = directory / (m + ".md")
        if r["closed"] and not target.exists():
            tmp = target.with_suffix(".md.new")
            tmp.write_text(monthly(doc, m, ai), encoding="utf8")
            os.replace(tmp, target)


def save(file, data):
    tmp = file.with_suffix(file.suffix + ".new")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n")
    os.replace(tmp, file)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--validar", action="store_true")
    ap.add_argument("--local", action="store_true")
    ap.add_argument("--relatorios", type=Path)
    ap.add_argument("--ia",type=Path)
    args = ap.parse_args()
    old = checked(json.loads(TARGET.read_text())) if TARGET.exists() else None
    if args.validar:
        if not old:
            raise ValueError("sem boletim")
        print("Boletim validado", old["utc"])
        return
    doc = collect(old)
    save(TARGET, doc)
    if args.relatorios or args.local:
        if str(ROOT/"scripts") not in sys.path:
            sys.path.insert(0,str(ROOT/"scripts"))
        ai=json.loads(args.ia.read_text()) if args.ia and args.ia.exists() else None
        write_reports(doc, args.relatorios or TARGET.parent / "relatorios", ai)
    if args.local:
        html = (TARGET.parent / "modelo.html").read_text()
        assert html.count("<!--BOLETIM-->") == 1
        # Apenas dados próprios e validados. Nenhuma string baixada entra no HTML.
        tmp = TARGET.with_name("index.new")
        tmp.write_text(html.replace("<!--BOLETIM-->", json.dumps(doc, ensure_ascii=True).replace("<", r"\u003c")))
        os.replace(tmp, TARGET.with_name("index.html"))
    print(doc["utc"], doc["agents"]["fontes"], "fontes ·", len(doc["agents"]), "agentes", flush=True)


if __name__ == "__main__":
    main()
