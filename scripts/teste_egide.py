"""Testes locais sem internet ou relatos."""

import calendar
import copy
import json
import unittest
from datetime import date, datetime, timezone

import egide as m

D = date(2026, 12, 28)
T = datetime(2026, 12, 28, 10, tzinfo=timezone.utc)
RSS = """<rss><channel><link>https://www.ic3.gov/</link><item><title>Fraud alert</title><link>https://www.ic3.gov/PSA/2026/example</link><pubDate>Thu, 17 Dec 2026 17:00:00 -05:00</pubDate></item></channel></rss>"""


def mock(k):
    if k in m.FEEDS:
        return RSS.replace("www.ic3.gov", m.urlsplit(m.SITES[k]).netloc)
    return {
        "mj": 'tráfico viajar <span class="documentModified"><span class="value">21/12/2026</span></span>',
        "govuk": 'phishing "dateModified":"2026-01-01"',
        "canada": 'job <time property="dateModified">2026-01-15</time>',
        "onu": 'trafficked to scam <meta name="posting-date" content="2026-01-01T03:00:00Z">',
    }[k]


class Test(unittest.TestCase):
    def test_complete(self):
        doc = m.collect(None, mock, T)
        self.assertEqual(doc["agents"]["fontes"], [8, 8])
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
        self.assertEqual(two["agents"]["fontes"], [7, 8])
        self.assertEqual(one["months"], two["months"])
        self.assertEqual(one["sources"]["canada"]["last"], two["sources"]["canada"]["last"])
        self.assertFalse(two["sources"]["canada"]["ok"])
        self.assertEqual(two["agents"]["mundo"][1], 4)
        three = m.collect(two, mock, T.replace(day=29))
        self.assertEqual(three["months"]["2026-12"], [16, 0, 0])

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
        sample["months"] = {f"2026-{i:02}": [8 * calendar.monthrange(2026, i)[1], 1, 1] for i in range(1, 13)}
        sample["months"].update({"2027-01": [248, 18, 18], "2027-02": [8, 0, 0]})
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
        self.assertEqual(d["agents"]["amparo"], ["mj", "onu"])


if __name__ == "__main__":
    unittest.main()
