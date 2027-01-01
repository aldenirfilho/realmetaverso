"""Public aggregate data, privacy safeguards and navigation for Solidarity 2027."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
ROUTE = "resgate-360x/solidariedade-2027/"
BASE = "https://aldenirfilho.github.io/realmetaverso/"
LANGUAGES = ("", "en/")


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = []
        self.links = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if attributes.get("id"):
            self.ids.append(attributes["id"])
        if tag in ("a", "link") and attributes.get("href"):
            self.links.append(attributes["href"])


def read_data(prefix):
    text = (ROOT / prefix / ROUTE / "index.html").read_text(encoding="utf-8")
    match = re.search(r'<script type="application/json" id="solidarity-data">\s*(.*?)\s*</script>', text, re.DOTALL)
    assert match
    return text, json.loads(match.group(1))


def test_aggregate_and_empty_periods_are_consistent():
    records = []
    for prefix in LANGUAGES:
        _, data = read_data(prefix)
        rows = data["institutions"]
        assert data["currency"] == "BRL"
        assert data["unit"] == "integer_cents"
        assert len(rows) == data["annual2026InstitutionCategoryCount"] == 17
        assert sum(row["annual"] for row in rows) == data["annual2026Cents"] == 653450
        assert sum(row["december"] for row in rows) == data["december2026Cents"] == 267200
        assert sum(row["count"] for row in rows) == data["december2026DonationCount"] == 22
        assert sum(row["december"] > 0 for row in rows) == data["december2026InstitutionCount"] == 10
        assert data["janNov2026Cents"] + data["december2026Cents"] == data["annual2026Cents"]
        assert data["monthlyReferenceGoalConditional"] is True
        assert data["institutions2027"] == []
        months = data["monthly2027"]
        assert [month["month"] for month in months] == list(range(1, 13))
        assert all(month["amountCents"] is None for month in months)
        assert months[0]["status"] == "no_record"
        assert all(month["status"] == "future_at_cutoff" for month in months[1:])
        assert all(set(row) == {"name", "annual", "december", "count"} for row in rows)
        records.append(data)
    assert records[0] == records[1]


def test_dashboard_routes_and_privacy():
    sitemap = ElementTree.parse(ROOT / "sitemap.xml")
    urls = {node.text for node in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")
    for prefix in LANGUAGES:
        text, _ = read_data(prefix)
        page = Page(text)
        assert len(page.ids) == len(set(page.ids))
        assert all(link[1:] in page.ids for link in page.links if link.startswith("#"))
        assert BASE + prefix + ROUTE in page.links and BASE + prefix + ROUTE in urls
        assert repr(prefix + ROUTE) in sw
        assert "solidariedade-2027/" in (ROOT / prefix / "resgate-360x/index.html").read_text()
        assert BASE + prefix + ROUTE in (ROOT / prefix / "ecossistema/index.html").read_text()
        assert "localStorage" not in text and "sessionStorage" not in text
        assert "XMLHttpRequest" not in text and "fetch(" not in text
        assert "chatgpt.com/library" not in text and "libfile_" not in text
        assert "https://www.acaatinga.org.br/transparencia/" in page.links
        assert "https://apaebrasil.org.br/transparencia" in page.links
