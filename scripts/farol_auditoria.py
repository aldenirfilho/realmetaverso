"""FAROL 360X: auditoria anônima e somente de endereços públicos aprovados.

O resultado comprova acessibilidade HTTP no momento da coleta, não presença
no índice nem posição em buscadores. Não lê Search Console, dados pessoais,
credenciais ou conteúdo das páginas; somente os sitemaps são analisados.
"""

from __future__ import annotations

import argparse
import json
import ssl
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ORIGIN = "https://aldenirfilho.github.io"
REALMETAVERSO = f"{ORIGIN}/realmetaverso/"
ALDENIRMED89 = f"{ORIGIN}/aldenirmed89/"
SITEMAP_URL = f"{REALMETAVERSO}sitemap.xml"
ALDENIRMED_SITEMAP_URL = f"{ALDENIRMED89}sitemap.xml"
SITEMAPS = {
    "realmetaverso": (SITEMAP_URL, REALMETAVERSO),
    "aldenirmed89": (ALDENIRMED_SITEMAP_URL, ALDENIRMED89),
}
WIKI_PREFIXES = ("", "en/", "ar/", "zh/", "es/", "fr/")
WIKI_URLS_BY_PORTAL = {
    "realmetaverso": tuple(f"{REALMETAVERSO}{prefix}wiki/" for prefix in WIKI_PREFIXES),
    "aldenirmed89": tuple(f"{ALDENIRMED89}ecossistema/wiki-360x/{prefix}" for prefix in WIKI_PREFIXES),
}
WIKI_URLS = tuple(url for urls in WIKI_URLS_BY_PORTAL.values() for url in urls)
PUBLIC_URLS = (
    tuple(
        f"{REALMETAVERSO}{path}"
        for path in (
            "",
            "ecossistema/",
            "en/ecossistema/",
            "global-360x/",
            "en/global-360x/",
            "zh/global-360x/",
            "codice/",
            "nexus-360x/",
            "paradoxos/",
            "cinema-360x/",
            "radar-360x/",
            "plano-d/",
            "dignitas-360x/",
            "libertas-360x/",
            "preservacao-360x/",
            "honra-acima-do-poder/",
            "resgate-360x/",
            "farol-360x/",
            "en/farol-360x/",
            "ar/ecossistema/",
        )
    )
    + tuple(
        f"{ORIGIN}/{path}"
        for path in (
            "projeto-360x-mundo/",
            "NEXUS-360-X-IA/",
            "PARADOXOS-INEXORAVEIS/",
            "escolhidos-360x/",
            "aldenirmed89/",
        )
    )
    + WIKI_URLS
)

TIMEOUT_SECONDS = 10
MAX_REDIRECTS = 3
MAX_XML_BYTES = 2 * 1024 * 1024
MAX_WORKERS = 6
REDIRECT_STATUSES = {301, 302, 303, 307, 308}
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
USER_AGENT = "FAROL360X/1.0 (public-link-audit)"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    """Não delega redirecionamentos a destinos arbitrários."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def build_opener():
    return urllib.request.build_opener(
        urllib.request.HTTPSHandler(context=ssl.create_default_context()),
        NoRedirect(),
    )


def check_result(url, status=None, ok=False, final_url=None, error=None):
    return {
        "url": url,
        "status": status,
        "ok": ok,
        "final_url": final_url,
        "error": error,
    }


def network_error(exc):
    """Classifica sem publicar detalhes de rede, cabeçalhos ou mensagens do servidor."""
    reason = getattr(exc, "reason", exc)
    if isinstance(reason, TimeoutError):
        return "timeout"
    if isinstance(reason, ssl.SSLError):
        return "tls_error"
    return "network_error"


def fetch(url, allowed_urls, *, read_body=False, opener=None):
    """Verifica apenas URL explicitamente aprovada; segue redireção só na lista.

    O corpo HTML não é lido: HTTP GET comprova resposta e status. Para o mapa
    XML, há limite de bytes. Resultado público nunca inclui headers nem corpo.
    """
    allowed = frozenset(allowed_urls)
    if url not in allowed:
        return check_result(url, error="url_not_allowed"), None

    if opener is None:
        try:
            opener = build_opener()
        except (ssl.SSLError, OSError) as exc:
            return check_result(url, error=network_error(exc)), None

    current = url
    visited = {current}
    for hop in range(MAX_REDIRECTS + 1):
        request = urllib.request.Request(
            current,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/xml, text/xml;q=0.9, */*;q=0.5" if read_body else "text/html, */*;q=0.5",
            },
            method="GET",
        )
        try:
            # O HTTPError também contém o status e permite fechar a resposta.
            try:
                response = opener.open(request, timeout=TIMEOUT_SECONDS)
            except urllib.error.HTTPError as exc:
                response = exc
            with response:
                status = response.getcode()
                if status in REDIRECT_STATUSES:
                    location = response.headers.get("Location")
                    if not location:
                        return check_result(url, status, final_url=current, error="redirect_missing_location"), None
                    try:
                        destination = urljoin(current, location)
                    except ValueError:
                        return check_result(url, status, final_url=current, error="redirect_not_allowed"), None
                    if destination not in allowed:
                        return check_result(url, status, final_url=current, error="redirect_not_allowed"), None
                    if destination in visited:
                        return check_result(url, status, final_url=current, error="redirect_loop"), None
                    if hop == MAX_REDIRECTS:
                        return check_result(url, status, final_url=current, error="too_many_redirects"), None
                    visited.add(destination)
                    current = destination
                    continue
                if not 200 <= status < 300:
                    return check_result(url, status, final_url=current, error="http_error"), None
                if not read_body:
                    return check_result(url, status, True, current), None
                body = response.read(MAX_XML_BYTES + 1)
                if len(body) > MAX_XML_BYTES:
                    return check_result(url, status, final_url=current, error="response_too_large"), None
                return check_result(url, status, True, current), body
        except (urllib.error.URLError, TimeoutError, ssl.SSLError, OSError) as exc:
            return check_result(url, final_url=current, error=network_error(exc)), None
    raise AssertionError("unreachable redirect loop")


def audit_url(url):
    result, _ = fetch(url, PUBLIC_URLS)
    return result


def parse_sitemap(body, scope=REALMETAVERSO):
    """Retorna URLs únicas de um escopo público aprovado; recusa XML inválido."""
    if scope not in {REALMETAVERSO, ALDENIRMED89}:
        raise ValueError("unapproved_sitemap_scope")
    if not isinstance(body, bytes) or len(body) > MAX_XML_BYTES:
        raise ValueError("response_too_large")
    # A origem é pública, não confiável. Bloqueia DTD/entidades antes do parser.
    upper = body.upper().replace(b"\x00", b"")
    if b"<!DOCTYPE" in upper or b"<!ENTITY" in upper:
        raise ValueError("invalid_xml")
    try:
        root = ET.fromstring(body)
    except ET.ParseError as exc:
        raise ValueError("invalid_xml") from exc
    if root.tag != f"{SITEMAP_NS}urlset":
        raise ValueError("unexpected_sitemap_format")
    urls = root.findall(f"{SITEMAP_NS}url")
    if not urls or len(urls) > 50_000:
        raise ValueError("invalid_url_count")
    found = set()
    for entry in urls:
        locations = entry.findall(f"{SITEMAP_NS}loc")
        if len(locations) != 1 or locations[0].text is None:
            raise ValueError("invalid_sitemap_url")
        location = locations[0].text.strip()
        try:
            parts = urlsplit(location)
        except ValueError as exc:
            raise ValueError("invalid_sitemap_url") from exc
        if (
            not location.startswith(scope)
            or parts.scheme != "https"
            or parts.netloc != "aldenirfilho.github.io"
            or parts.query
            or parts.fragment
            or any(segment in {".", ".."} for segment in parts.path.split("/"))
        ):
            raise ValueError("out_of_scope_url")
        if location in found:
            raise ValueError("duplicate_sitemap_url")
        found.add(location)
    return found


def count_sitemap(body, scope=REALMETAVERSO):
    """Conta URLs canônicas do escopo (compatibilidade com a primeira edição)."""
    return len(parse_sitemap(body, scope))


def audit_scoped_sitemap(url, scope):
    if (url, scope) not in SITEMAPS.values():
        return {"url": url, "count": None, "ok": False, "error": "unapproved_sitemap_scope"}, None
    result, body = fetch(url, (url,), read_body=True)
    if not result["ok"]:
        return {"url": url, "count": None, "ok": False, "error": result["error"]}, None
    try:
        locations = parse_sitemap(body, scope)
    except ValueError as exc:
        return {"url": url, "count": None, "ok": False, "error": str(exc)}, None
    return {"url": url, "count": len(locations), "ok": True, "error": None}, locations


def audit_sitemap():
    """A primeira chave de relatório continua representando o Realmetaverso."""
    return audit_scoped_sitemap(SITEMAP_URL, REALMETAVERSO)[0]


def perform_audit():
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        checks = list(pool.map(audit_url, PUBLIC_URLS))
    realmetaverso, rm_locations = audit_scoped_sitemap(SITEMAP_URL, REALMETAVERSO)
    aldenirmed89, am_locations = audit_scoped_sitemap(ALDENIRMED_SITEMAP_URL, ALDENIRMED89)
    wiki_checks = [check for check in checks if check["url"] in WIKI_URLS]
    locations_by_portal = {"realmetaverso": rm_locations, "aldenirmed89": am_locations}
    wiki_by_portal = {}
    for name, urls in WIKI_URLS_BY_PORTAL.items():
        portal_checks = [check for check in wiki_checks if check["url"] in urls]
        locations = locations_by_portal[name]
        wiki_by_portal[name] = {
            "expected_routes": len(urls),
            "checked_routes": len(portal_checks),
            "reachable_routes": sum(check["ok"] for check in portal_checks),
            "sitemap_listed_routes": None if locations is None else sum(url in locations for url in urls),
        }
    sitemap_counts = [portal["sitemap_listed_routes"] for portal in wiki_by_portal.values()]
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "checks": checks,
        "sitemap": realmetaverso,  # Compatibilidade com os retratos anteriores.
        "sitemaps": {"realmetaverso": realmetaverso, "aldenirmed89": aldenirmed89},
        "wiki": {
            "expected_routes": len(WIKI_URLS),
            "checked_routes": len(wiki_checks),
            "reachable_routes": sum(check["ok"] for check in wiki_checks),
            "sitemap_listed_routes": None if None in sitemap_counts else sum(sitemap_counts),
            "by_portal": wiki_by_portal,
        },
        "indexation": {
            name: {"status": "not_checked", "indexed_urls": None, "impressions": None, "clicks": None}
            for name in SITEMAPS
        },
        "independent_coverage": {name: {"status": "not_checked", "qualifying_sources": None} for name in SITEMAPS},
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "farol-360x" / "dados" / "auditoria.json",
    )
    args = parser.parse_args(argv)
    report = perform_audit()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    result_count = sum(check["ok"] for check in report["checks"])
    print(f"Coleta: {result_count}/{len(report['checks'])} endereços com resposta HTTP 2xx.")
    for name, sitemap in report.get("sitemaps", {"realmetaverso": report["sitemap"]}).items():
        count = sitemap["count"] if sitemap["ok"] else "não confirmado"
        print(f"Sitemap {name}: {count} URLs.")
    print(f"Relatório: {args.output}. Acessibilidade HTTP não equivale a indexação.")
    # Uma falha de link é um resultado válido de monitoramento, não uma
    # falha da execução: o workflow deve preservar o artefato de auditoria.
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
