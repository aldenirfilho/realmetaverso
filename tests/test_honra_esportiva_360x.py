"""Discovery integration for the bilingual sports integrity audit."""

import json
import xml.etree.ElementTree as ET

from realmetaverso.dados import RAIZ
from realmetaverso.site import BASE
from test_seo_public import NS, Tags


def test_sports_integrity_discovery_and_cache():
    slug = "honra-esportiva-360x/"
    alternatives = {"pt-BR": BASE + slug, "en": BASE + "en/" + slug, "x-default": BASE + slug}
    sitemap = ET.parse(RAIZ / "sitemap.xml")
    records = {u.find("s:loc", NS).text: u for u in sitemap.findall("s:url", NS)}
    sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
    for prefix, lang in [("", "pt-BR"), ("en/", "en")]:
        url = BASE + prefix + slug
        page = Tags(RAIZ / prefix / slug / "index.html")
        assert page.matching("html", lang=lang)
        assert [tag["href"] for tag in page.matching("link", rel="canonical")] == [url]
        assert {tag["hreflang"]: tag["href"] for tag in page.matching("link", rel="alternate")} == alternatives
        assert {
            tag.attrib["hreflang"]: tag.attrib["href"] for tag in records[url].findall("h:link", NS)
        } == alternatives
        assert repr(prefix + slug) in sw
        for path in ("index.html", "global-360x/index.html", "ecossistema/index.html", "nexus-360x/index.html"):
            links = {a.get("href") for a in Tags(RAIZ / prefix / path).matching("a")}
            assert url in links or "/realmetaverso/" + prefix + slug in links
        index = json.loads((RAIZ / prefix / "busca/indice.json").read_text(encoding="utf-8"))
        assert any(item[1] == slug for item in index)
        directory = (RAIZ / prefix / "ecossistema/index.html").read_text(encoding="utf-8")
        schema = json.loads(directory.split('<script type="application/ld+json">')[1].split("</script>")[0])
        assert any(item["url"] == url for item in schema["mainEntity"]["itemListElement"])
