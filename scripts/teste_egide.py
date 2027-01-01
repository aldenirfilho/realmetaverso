"""Testes locais sem internet ou relatos."""

import calendar
import copy
import json
import tempfile
import unittest
from datetime import date, datetime, timezone
from pathlib import Path

import egide as m

D = date(2026, 12, 28)
T = datetime(2026, 12, 28, 10, tzinfo=timezone.utc)
RSS = """<rss><channel><link>https://www.ic3.gov/</link><item><title>Fraud alert</title><link>https://www.ic3.gov/PSA/2026/example</link><pubDate>Thu, 17 Dec 2026 17:00:00 -05:00</pubDate></item></channel></rss>"""


def mock(k):
    if k in m.FEEDS:
        return RSS.replace("www.ic3.gov", m.urlsplit(m.SITES[k]).netloc)
    if k in m.GUIDES:
        institution, marker, _ = m.GUIDES[k]
        return " " * 1100 + institution + " " + marker + ' "dateModified":"2026-01-20"'
    return {
        "mj": 'tráfico viajar <span class="documentModified"><span class="value">21/12/2026</span></span>',
        "govuk": 'phishing "dateModified":"2026-01-01"',
        "canada": 'job <time property="dateModified">2026-01-15</time>',
        "onu": 'trafficked to scam <meta name="posting-date" content="2026-01-01T03:00:00Z">',
    }[k]


class Test(unittest.TestCase):
    def test_complete(self):
        doc = m.collect(None, mock, T)
        self.assertEqual(doc["agents"]["fontes"], [13, 13])
        self.assertEqual(len(doc["agents"]), 10)
        self.assertNotIn("Fraud alert", json.dumps(doc))
        self.assertNotIn("https:", json.dumps(doc))
        self.assertIsNone(doc["agents"]["sentinela"])

    def test_format(self):
        self.assertEqual(m.feed("ic3", RSS, D), [1, 0, 1, "2026-12-17", "2026-12-17"])
        with self.assertRaises(ValueError):
            m.feed("ic3", RSS.replace("www.ic3.gov", "not-a-source.example"), D)
        with self.assertRaises(ValueError):
            m.feed("ic3", "<!DOCTYPE bad>" + RSS, D)
        with self.assertRaises(ValueError):
            m.feed("ic3", RSS.replace("Dec 2026", "Dec 2032"), D)
        with self.assertRaises(ValueError):
            m.feed("ic3", "x" * (m.LIMIT + 1), D)

    def test_zero_is_valid(self):
        self.assertEqual(m.feed("ic3", RSS.replace("Fraud alert", "General information"), D)[1:3], [0, 0])

    def test_duplicate(self):
        dup = RSS.replace("</channel>", RSS[RSS.index("<item>") : RSS.index("</channel>")] + "</channel>")
        self.assertEqual(m.feed("ic3", dup, D)[0], 1)

    def test_independent_failure(self):
        one = m.collect(None, mock, T)

        def incomplete(k):
            if k == "canada":
                raise TimeoutError()
            return mock(k)

        two = m.collect(one, incomplete, T.replace(hour=20))
        self.assertEqual(two["agents"]["fontes"], [12, 13])
        self.assertEqual(two["months"]["2026-12"], [13, 0, 1])
        self.assertEqual(one["sources"]["canada"]["last"], two["sources"]["canada"]["last"])
        self.assertFalse(two["sources"]["canada"]["ok"])
        self.assertEqual(two["agents"]["mundo"][1], 9)
        three = m.collect(two, mock, T.replace(day=29))
        self.assertEqual(three["months"]["2026-12"], [26, 0, 1])

    def test_bad_input(self):
        d = m.collect(None, mock, T)
        for path, value in [
            (("sources", "ic3", "values"), [1, 3, 1, "2026-12-17", None]),
            (("sources", "mj", "private"), "x"),
            (("agents", "memoria"), "x"),
            (("months", "2026-12"), [8, 5, 5]),
        ]:
            z = copy.deepcopy(d)
            a = z
            for k in path[:-1]:
                a = a[k]
            a[path[-1]] = value
            with self.assertRaises(ValueError):
                m.validate(z)

    def test_stats(self):
        sample = m.collect(None, mock, T)
        sample["months"] = {f"2026-{i:02}": [13 * calendar.monthrange(2026, i)[1], 1, 1] for i in range(1, 13)}
        sample["months"].update({"2027-01": [403, 18, 18], "2027-02": [8, 0, 0]})
        out = m.run_agents(sample)
        self.assertEqual(out["prisma"], [1, 0])
        self.assertEqual(out["sentinela"][1], "2027-01")
        sample["months"]["2026-03"] = [8, 0, 0]
        self.assertIsNone(m.run_agents(sample)["sentinela"])

    def test_invalid_guide(self):
        for k in set(m.SITES) - m.FEEDS:
            with self.assertRaises(ValueError):
                m.guide(k, "<article>text</article>", D)

    def test_aggregate(self):
        d = m.collect(None, mock, T)
        self.assertEqual(
            set(d["agents"]),
            {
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
            },
        )
        self.assertEqual(d["agents"]["amparo"], ["mj", "onu", "zelandia"])

    def test_new_guides(self):
        for k in m.GUIDES:
            with self.assertRaises(ValueError):
                m.guide(k, mock(k).replace(m.GUIDES[k][1], "outro"), D)
        self.assertEqual(m.guide("zelandia", mock("zelandia"), D), [1, 1, 0, None, None])
        self.assertEqual(m.guide("franca", mock("franca"), D)[4], "2026-01-20")
        with self.assertRaises(ValueError):
            m.guide("singapura", mock("singapura").replace("2026-01", "2032-01"), D)

    def test_upgrade(self):
        a = m.collect(None, mock, T)
        old = {
            "schema": 2,
            "utc": a["utc"],
            "sources": {k: a["sources"][k] for k in m.ORDER[:8]},
            "months": {"2026-12": [8, 0, 0]},
        }
        old["agents"] = m.run_agents(old)
        before = copy.deepcopy(old)
        b = m.collect(old, mock, T.replace(day=29))
        self.assertEqual(b["history"]["2026-12-28"], "11111111-----")
        self.assertEqual(b["reports"]["2026-12"]["attempts"], 21)
        self.assertEqual(b["reports"]["2026-12"]["bySource"]["argentina"], [1, 1])
        self.assertEqual(b["initial"]["months"], old["months"])
        self.assertEqual(old, before)
        c = m.collect(old, mock, T.replace(hour=11))
        self.assertEqual(c["reports"]["2026-12"]["attempts"], 13)
        self.assertEqual(c["initial"]["row"], "1" * 8)
        with self.assertRaises(ValueError):
            m.collect(c, mock, T)

    def test_reporting(self):
        jan = T.replace(month=1, day=1)
        jan_doc = m.collect(None, mock, jan)
        # A rodada é válida mesmo se parte das publicações sintéticas vier de meses posteriores.
        b = m.collect(jan_doc, mock, T.replace(month=3, day=3))
        self.assertEqual(list(b["reports"]), ["2026-01", "2026-02", "2026-03"])
        a, empty, open_month = b["reports"].values()
        self.assertEqual((a["days"], a["expected"], a["closed"]), (1, 31, True))
        self.assertEqual((empty["days"], empty["attempts"], empty["expected"]), (0, 0, 28))
        self.assertFalse(open_month["closed"])
        self.assertEqual(open_month["expected"], 3)
        with tempfile.TemporaryDirectory() as tmp:
            m.write_reports(b, Path(tmp))
            self.assertEqual(sorted(p.name for p in Path(tmp).iterdir()), ["2026-01.md", "2026-02.md"])
            self.assertIn("Nenhuma rodada", (Path(tmp) / "2026-02.md").read_text())
            f = Path(tmp) / "2026-01.md"
            f.write_text("arquivo preservado")
            m.write_reports(b, Path(tmp))
            self.assertEqual(f.read_text(), "arquivo preservado")

    def test_series_integrity(self):
        orig = m.collect(None, mock, T)
        for field in ["days", "expected", "br", "world", "closed", "attempts", "comparable", "bySource", "ok"]:
            d = copy.deepcopy(orig)
            d["reports"]["2026-12"][field] = None
            with self.assertRaises(ValueError):
                m.validate(d)
        for row in ["", "1" * 12 + "-", "1" * 12 + "0", "1" * 12 + "x"]:
            d = copy.deepcopy(orig)
            d["history"]["2026-12-28"] = row
            with self.assertRaises(ValueError):
                m.validate(d)
        d = copy.deepcopy(orig)
        d["order"].reverse()
        with self.assertRaises(ValueError):
            m.validate(d)

    def test_long_series(self):
        import datetime

        start = datetime.date(2023, 1, 1)
        end = datetime.date(2026, 12, 28)
        h = {(start + datetime.timedelta(days=i)).isoformat(): "1" * 13 for i in range((end - start).days + 1)}
        rows = m.collect(None, mock, T)["sources"]
        prev = m.compose(None, rows, "2026-12-28T10:00:00Z")
        prev.update(start="2023-01-01", history={d: v for d, v in h.items() if d >= "2024-01-01"})
        prev["reports"] = m.reports_for(prev["history"], prev["start"], prev["utc"])
        prev["months"] = m.comparable_months(prev["reports"])
        prev["agents"] = m.run_agents(prev)
        b = m.collect(m.validate(prev), mock, T.replace(day=29))
        self.assertLess(len(json.dumps(b, indent=2)), 220000)
        self.assertEqual(len(b["reports"]), 36)
        self.assertEqual(b["reports"]["2024-02"]["expected"], 29)
        self.assertEqual(b["agents"]["linha_de_base"], [18, [0, 0, 0, 0]])
        self.assertIsNone(b["agents"]["sentinela"])
        del b["history"]["2026-11-15"]
        r = m.reports_for(b["history"], b["start"], b["utc"])
        self.assertFalse(r["2026-11"]["comparable"])
        self.assertEqual(list(m.comparable_months(r)), ["2026-12"])


if __name__ == "__main__":
    unittest.main()
