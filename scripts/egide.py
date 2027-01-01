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
    if code != f"{year:04}-{month:02}" or not 1 <= month <= 12 or year < 2026:
        raise ValueError("month")
    return year * 12 + month


def validate(doc):
    if type(doc) != dict or set(doc) != {"schema", "utc", "sources", "months", "agents"} or doc["schema"] != 2:
        raise ValueError("schema")
    d = stamp(doc["utc"])
    if d > datetime.now(timezone.utc):
        raise ValueError("future")
    if set(doc["sources"]) != set(SITES):
        raise ValueError("sources")
    for k, r in doc["sources"].items():
        check_record(r, d, k)
    months = doc["months"]
    if (
        type(months) != dict
        or not 1 <= len(months) <= 19
        or list(months) != sorted(months)
        or list(months)[-1] != doc["utc"][:7]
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
        if (
            nums[0] % len(SITES)
            or nums[1] > nums[0] * len(BR) // len(SITES)
            or nums[2] > nums[0] * (len(SITES) - len(BR)) // len(SITES)
        ):
            raise ValueError("series")
    if json.dumps(doc["agents"], sort_keys=True) != json.dumps(run_agents(doc), sort_keys=True):
        raise ValueError("agents")
    return doc


def run_agents(doc):
    # A única série operacional é a disponibilidade técnica das fontes.
    # Nunca se contam ou pontuam indivíduos. Os 10 perfis humanos são complementares.
    data = doc["sources"]
    ok = {k for k, r in data.items() if r["ok"]}
    base = {k: sum(data[k]["values"][1:3]) for k in ok}
    months = doc["months"]
    keys = list(months)[:-1]
    series = [months[k] for k in keys]
    complete = len(keys) >= 13 and all(month_index(b) - month_index(a) == 1 for a, b in itertools.pairwise(keys))
    # Só meses com ao menos 90% dos dias esperados (uma ou mais rodadas/dia).
    complete = complete and all(
        months[k][0] >= 0.9 * len(SITES) * calendar.monthrange(*map(int, k.split("-")))[1] for k in keys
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
        "escopo": len(data) == len(SITES) and set(data) == set(SITES),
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
        validate(previous)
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
            old = previous["sources"][k] if previous else {}
            return {"ok": False, "last": old.get("last"), "values": old.get("values")}

    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = dict(zip(SITES, pool.map(one, SITES)))
    months = dict(previous["months"]) if previous else {}
    # Uma rodada contabilizada por dia UTC. Leituras extras no mesmo dia renovam apenas o painel.
    if not previous or previous["utc"][:10] != utc[:10]:
        counts = months.get(utc[:7], [0, 0, 0])
        failed = {k for k, v in rows.items() if not v["ok"]}
        months[utc[:7]] = [counts[0] + len(SITES), counts[1] + len(failed & BR), counts[2] + len(failed - BR)]
    doc = {"schema": 2, "utc": utc, "sources": rows, "months": dict(list(months.items())[-19:])}
    doc["agents"] = run_agents(doc)
    return validate(doc)


def save(file, data):
    tmp = file.with_suffix(file.suffix + ".new")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n")
    os.replace(tmp, file)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--validar", action="store_true")
    ap.add_argument("--local", action="store_true")
    args = ap.parse_args()
    old = validate(json.loads(TARGET.read_text())) if TARGET.exists() else None
    if args.validar:
        if not old:
            raise ValueError("sem boletim")
        print("Boletim validado", old["utc"])
        return
    doc = collect(old)
    save(TARGET, doc)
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
