"""Testes da auditoria FAROL 360X: sem acessar a internet."""

from __future__ import annotations

import importlib.util
import io
import json
import ssl
import urllib.error
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "farol_auditoria.py"
SPEC = importlib.util.spec_from_file_location("farol_auditoria", SCRIPT)
farol = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(farol)

URL = farol.REALMETAVERSO
DESTINATION = URL + "ecossistema/"


class FakeResponse(io.BytesIO):
    def __init__(self, status=200, location=None, body=b""):
        super().__init__(body)
        self.status = status
        self.headers = {} if location is None else {"Location": location}
        self.read_count = 0

    def getcode(self):
        return self.status

    def read(self, *args):
        self.read_count += 1
        return super().read(*args)


class FakeOpener:
    def __init__(self, *responses):
        self.responses = iter(responses)
        self.calls = []

    def open(self, req, timeout):
        assert timeout == farol.TIMEOUT_SECONDS
        assert req.get_method() == "GET"
        self.calls.append(req.full_url)
        response = next(self.responses)
        if isinstance(response, Exception):
            raise response
        return response


def xml(*urls):
    items = "".join(f"<url><loc>{url}</loc><lastmod>2026-12-31</lastmod></url>" for url in urls)
    return f'<?xml version="1.0"?><urlset xmlns="{farol.SITEMAP_NS[1:-1]}">{items}</urlset>'.encode()


def test_public_urls_are_a_small_valid_allowlist():
    assert len(farol.PUBLIC_URLS) == len(set(farol.PUBLIC_URLS))
    assert 10 <= len(farol.PUBLIC_URLS) <= 40
    assert all(url.startswith(farol.ORIGIN + "/") for url in farol.PUBLIC_URLS)
    assert all(url not in farol.PUBLIC_URLS for url, _scope in farol.SITEMAPS.values())
    assert len(farol.WIKI_URLS) == len(set(farol.WIKI_URLS)) == 12
    assert set(farol.WIKI_URLS).issubset(farol.PUBLIC_URLS)
    assert all(len(urls) == 6 for urls in farol.WIKI_URLS_BY_PORTAL.values())


def test_status_probe_does_not_read_html():
    response = FakeResponse(body=b"body must never be read")
    opener = FakeOpener(response)
    result, body = farol.fetch(URL, (URL,), opener=opener)
    assert result == {"url": URL, "status": 200, "ok": True, "final_url": URL, "error": None}
    assert body is None
    assert response.closed and not response.read_count


def test_refuses_to_request_arbitrary_url():
    opener = FakeOpener()
    result, body = farol.fetch("https://example.com/", (URL,), opener=opener)
    assert result["error"] == "url_not_allowed" and not result["ok"] and body is None
    assert not opener.calls


@pytest.mark.parametrize("status", [403, 404, 429, 500, 503])
def test_http_error_is_observed_conservatively(status):
    opener = FakeOpener(FakeResponse(status))
    result, _ = farol.fetch(URL, (URL,), opener=opener)
    assert result["status"] == status and not result["ok"] and result["error"] == "http_error"


def test_urllib_http_error_status_is_preserved():
    failure = urllib.error.HTTPError(URL, 404, "secret must not appear", {}, io.BytesIO())
    result, _ = farol.fetch(URL, (URL,), opener=FakeOpener(failure))
    assert result["status"] == 404
    assert result["error"] == "http_error"
    assert "secret" not in json.dumps(result)


def test_redirect_to_another_approved_url():
    opener = FakeOpener(FakeResponse(301, "ecossistema/"), FakeResponse())
    result, _ = farol.fetch(URL, (URL, DESTINATION), opener=opener)
    assert result["ok"] and result["final_url"] == DESTINATION
    assert opener.calls == [URL, DESTINATION]


@pytest.mark.parametrize(
    "destination",
    (
        "https://example.com/",
        "http://aldenirfilho.github.io/realmetaverso/",
        "https://aldenirfilho.github.io/unknown/",
        "https://aldenirfilho.github.io/realmetaverso/?unapproved=1",
        "//example.com/",
        "http://127.0.0.1/",
    ),
)
def test_redirect_outside_allowlist_is_not_followed(destination):
    opener = FakeOpener(FakeResponse(302, destination))
    result, _ = farol.fetch(URL, (URL, DESTINATION), opener=opener)
    assert not result["ok"] and result["error"] == "redirect_not_allowed"
    assert opener.calls == [URL]
    assert destination not in json.dumps(result)


def test_redirect_loop_and_missing_location():
    loop = FakeOpener(FakeResponse(302, URL))
    missing = FakeOpener(FakeResponse(301))
    assert farol.fetch(URL, (URL,), opener=loop)[0]["error"] == "redirect_loop"
    assert farol.fetch(URL, (URL,), opener=missing)[0]["error"] == "redirect_missing_location"


def test_redirect_limit_never_reports_unrequested_destination(monkeypatch):
    monkeypatch.setattr(farol, "MAX_REDIRECTS", 1)
    third = URL + "global-360x/"
    opener = FakeOpener(FakeResponse(302, DESTINATION), FakeResponse(302, third))
    result, _ = farol.fetch(URL, (URL, DESTINATION, third), opener=opener)
    assert not result["ok"] and result["error"] == "too_many_redirects"
    assert result["final_url"] == DESTINATION and opener.calls == [URL, DESTINATION]


@pytest.mark.parametrize(
    ("exc", "error"),
    [
        (TimeoutError(), "timeout"),
        (urllib.error.URLError(TimeoutError()), "timeout"),
        (ssl.SSLError("secret"), "tls_error"),
        (urllib.error.URLError(ssl.SSLError("secret")), "tls_error"),
        (urllib.error.URLError("private network detail"), "network_error"),
    ],
)
def test_unknown_network_state_does_not_leak_error_details(exc, error):
    result, body = farol.fetch(URL, (URL,), opener=FakeOpener(exc))
    assert result["status"] is None and not result["ok"] and body is None
    assert result["error"] == error
    assert "secret" not in json.dumps(result) and "private" not in json.dumps(result)


def test_sitemap_xml_counts_unique_public_urls():
    assert farol.count_sitemap(xml(URL, DESTINATION)) == 2


@pytest.mark.parametrize(
    ("body", "error"),
    [
        (b"<broken", "invalid_xml"),
        (b"<html>not an XML map</html>", "unexpected_sitemap_format"),
        (b'<!DOCTYPE urlset [<!ENTITY x "expansion">]><urlset/>', "invalid_xml"),
        (xml(), "invalid_url_count"),
        (xml(URL, URL), "duplicate_sitemap_url"),
        (xml("https://example.com/"), "out_of_scope_url"),
        (xml(farol.ORIGIN + "/unapproved/"), "out_of_scope_url"),
        (xml(URL + "?private=1"), "out_of_scope_url"),
    ],
)
def test_sitemap_invalid_or_out_of_scope(body, error):
    with pytest.raises(ValueError, match=error):
        farol.count_sitemap(body)


def test_sitemap_response_limit(monkeypatch):
    monkeypatch.setattr(farol, "MAX_XML_BYTES", 16)
    result, body = farol.fetch(URL, (URL,), opener=FakeOpener(FakeResponse(body=b"x" * 17)), read_body=True)
    assert not result["ok"] and result["error"] == "response_too_large" and body is None


def test_sitemap_non_200_has_unknown_count(monkeypatch):
    monkeypatch.setattr(farol, "fetch", lambda *_args, **_kwargs: (farol.check_result(URL, error="timeout"), None))
    assert farol.audit_sitemap() == {"url": farol.SITEMAP_URL, "count": None, "ok": False, "error": "timeout"}


def test_cli_writes_report_without_claiming_indexation(monkeypatch, tmp_path):
    report = {
        "generated_at": "2027-01-01T03:00:00Z",
        "checks": [farol.check_result(URL, 200, True, URL)],
        "sitemap": {"url": farol.SITEMAP_URL, "count": 2, "ok": True, "error": None},
    }
    monkeypatch.setattr(farol, "perform_audit", lambda: report)
    output = tmp_path / "audit.json"
    assert farol.main(["--output", str(output)]) == 0
    assert json.loads(output.read_text()) == report


def test_each_sitemap_has_its_own_scope():
    medical = farol.ALDENIRMED89
    assert farol.count_sitemap(xml(medical, medical + "ecossistema/wiki-360x/"), medical) == 2
    with pytest.raises(ValueError, match="out_of_scope_url"):
        farol.count_sitemap(xml(medical, URL), medical)
    with pytest.raises(ValueError, match="out_of_scope_url"):
        farol.count_sitemap(xml(URL, medical), URL)
    with pytest.raises(ValueError, match="unapproved_sitemap_scope"):
        farol.count_sitemap(xml(URL), farol.ORIGIN + "/unapproved/")


@pytest.mark.parametrize("medical_ok", [True, False])
def test_extended_audit_keeps_legacy_sitemap_and_unknown_official_metrics(monkeypatch, medical_ok):
    def audit(url):
        return farol.check_result(url, 200, True, url)

    def fake_sitemap(url, scope):
        name = "realmetaverso" if scope == farol.REALMETAVERSO else "aldenirmed89"
        urls = set(farol.WIKI_URLS_BY_PORTAL[name])
        if name == "aldenirmed89" and not medical_ok:
            return {"url": url, "count": None, "ok": False, "error": "timeout"}, None
        return {"url": url, "count": len(urls), "ok": True, "error": None}, urls

    monkeypatch.setattr(farol, "audit_url", audit)
    monkeypatch.setattr(farol, "audit_scoped_sitemap", fake_sitemap)
    report = farol.perform_audit()
    assert report["sitemap"] == report["sitemaps"]["realmetaverso"]
    assert report["sitemaps"]["aldenirmed89"]["ok"] is medical_ok
    assert report["wiki"]["checked_routes"] == report["wiki"]["reachable_routes"] == 12
    assert report["wiki"]["sitemap_listed_routes"] == (12 if medical_ok else None)
    assert report["wiki"]["by_portal"]["realmetaverso"]["sitemap_listed_routes"] == 6
    assert all(
        item["status"] == "not_checked" and item["indexed_urls"] is None and item["clicks"] is None
        for item in report["indexation"].values()
    )
    assert all(
        item["status"] == "not_checked" and item["qualifying_sources"] is None
        for item in report["independent_coverage"].values()
    )
