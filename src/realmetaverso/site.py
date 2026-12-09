"""Verificador do site estático: links internos, sitemap, service worker e registro."""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

from . import numeracao
from .dados import RAIZ

BASE = "https://aldenirfilho.github.io/realmetaverso/"
PASTAS_IGNORADAS = {".git", "node_modules", "ts", "src", "tests", ".github", "dados", "scripts"}


@dataclass
class Relatorio:
    erros: list[str] = field(default_factory=list)
    avisos: list[str] = field(default_factory=list)
    paginas: int = 0
    links: int = 0

    @property
    def ok(self) -> bool:
        return not self.erros


class _Links(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.urls: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for nome, valor in attrs:
            if valor and nome in ("href", "src") and tag in ("a", "link", "img", "script", "source", "iframe"):
                self.urls.append(valor)


def paginas_html(raiz: Path = RAIZ) -> list[Path]:
    return sorted(p for p in raiz.rglob("*.html") if not (set(p.relative_to(raiz).parts[:-1]) & PASTAS_IGNORADAS))


def _alvo_local(pagina: Path, url: str, raiz: Path) -> Path | None:
    """Converte um link interno em caminho de arquivo; None se for externo ou só âncora."""
    if url.startswith(BASE):
        url = "/" + url[len(BASE) :]
        partes = urlsplit(url)
        return _resolver(raiz / unquote(partes.path).lstrip("/"))
    partes = urlsplit(url)
    if partes.scheme or partes.netloc or url.startswith(("#", "javascript:", "mailto:", "tel:", "data:")):
        return None
    if not partes.path:
        return None
    if partes.path.startswith("/"):
        # Raiz do domínio github.io: só vale se começar com /realmetaverso/
        if partes.path.startswith("/realmetaverso/"):
            return _resolver(raiz / unquote(partes.path)[len("/realmetaverso/") :])
        return None
    return _resolver(pagina.parent / unquote(partes.path))


def _resolver(caminho: Path) -> Path:
    return caminho / "index.html" if (caminho.is_dir() or str(caminho).endswith("/")) else caminho


def verificar_links(raiz: Path = RAIZ, rel: Relatorio | None = None) -> Relatorio:
    rel = rel or Relatorio()
    quebrados: dict[str, set[str]] = {}
    for pagina in paginas_html(raiz):
        rel.paginas += 1
        p = _Links()
        p.feed(pagina.read_text(encoding="utf-8", errors="replace"))
        for url in p.urls:
            if "${" in url or "'+" in url or "{{" in url:
                continue  # trecho montado por JavaScript
            alvo = _alvo_local(pagina, url, raiz)
            if alvo is None:
                continue
            rel.links += 1
            if not alvo.resolve().exists():
                quebrados.setdefault(str(pagina.relative_to(raiz)), set()).add(url)
    for pagina, urls in sorted(quebrados.items()):
        for url in sorted(urls):
            rel.avisos.append(f"link interno quebrado em {pagina}: {url}")
    return rel


def verificar_sitemap(raiz: Path = RAIZ, rel: Relatorio | None = None) -> Relatorio:
    rel = rel or Relatorio()
    try:
        arvore = ET.parse(raiz / "sitemap.xml")
    except (OSError, ET.ParseError) as e:
        rel.erros.append(f"sitemap.xml ilegível: {e}")
        return rel
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    for loc in arvore.getroot().findall("s:url/s:loc", ns):
        url = (loc.text or "").strip()
        if not url.startswith(BASE):
            rel.erros.append(f"sitemap: endereço fora do site: {url}")
            continue
        alvo = _resolver(raiz / url[len(BASE) :])
        if not alvo.exists():
            rel.erros.append(f"sitemap aponta para página que não existe: {url}")
    return rel


def versao_do_sw(raiz: Path = RAIZ) -> str | None:
    m = re.search(r"const\s+VERSAO\s*=\s*'([^']+)'", (raiz / "sw.js").read_text(encoding="utf-8"))
    return m.group(1) if m else None


def verificar_tudo(raiz: Path = RAIZ, links: bool = True) -> Relatorio:
    rel = Relatorio()
    rel.erros += numeracao.problemas(numeracao.ler(raiz / "numeracao.json"), raiz)
    if versao_do_sw(raiz) is None:
        rel.erros.append("sw.js sem const VERSAO = '...'")
    verificar_sitemap(raiz, rel)
    if links:
        verificar_links(raiz, rel)
    return rel
