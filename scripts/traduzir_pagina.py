#!/usr/bin/env python3
"""Gera a edição em inglês de uma página a partir de traduções revisadas em i18n/en/paginas/.

Uso:
  python3 scripts/traduzir_pagina.py extract CAMINHO        # lista os textos da página em PT
  python3 scripts/traduzir_pagina.py build CAMINHO          # grava en/CAMINHO/index.html
  python3 scripts/traduzir_pagina.py extractjs ARQUIVO.js   # textos de um script
  python3 scripts/traduzir_pagina.py buildjs ARQUIVO.js     # grava ARQUIVO.en.js
Depende de esprima (scripts/requirements-i18n.txt) para os scripts.
"""
import re, sys, json, os, html as H
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = 'https://aldenirfilho.github.io/realmetaverso/'
SKIP = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->|<svg\b.*?</svg>)', re.S | re.I)
TAG = re.compile(r'<[^>]+>')
ATTR = re.compile(r'\b(alt|title|aria-label|placeholder|data-index)="([^"]*)"')
META = re.compile(r'(<meta\s+(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"\s+content=")([^"]*)(")')
LETTER = re.compile(r'[A-Za-zÀ-ÿ]')


def segments(src):
    """Yield (kind, text) where kind in 'keep','text','tag'."""
    pos = 0
    for m in SKIP.finditer(src):
        yield from _plain(src[pos:m.start()])
        yield ('keep', m.group(0))
        pos = m.end()
    yield from _plain(src[pos:])


def _plain(s):
    pos = 0
    for m in TAG.finditer(s):
        if m.start() > pos:
            yield ('text', s[pos:m.start()])
        yield ('tag', m.group(0))
        pos = m.end()
    if pos < len(s):
        yield ('text', s[pos:])


def strings(src):
    out = []
    for k, t in segments(src):
        if k == 'text':
            s = t.strip()
            if LETTER.search(s):
                out.append(H.unescape(s))
        elif k == 'tag':
            for m in ATTR.finditer(t):
                if LETTER.search(m.group(2)):
                    out.append(H.unescape(m.group(2)))
            mm = META.search(t)
            if mm and LETTER.search(mm.group(2)):
                out.append(H.unescape(mm.group(2)))
    seen = {}
    for s in out:
        seen.setdefault(s, '')
    return seen


def esc(s, attr=False):
    s = s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return s.replace('"', '&quot;') if attr else s


def tr_text(t, D):
    s = t.strip()
    if not LETTER.search(s):
        return t
    v = D.get(H.unescape(s))
    if not v:
        return t
    a = t[:len(t) - len(t.lstrip())]
    b = t[len(t.rstrip()):]
    return a + esc(v) + b


def tr_tag(t, D):
    def fa(m):
        v = D.get(H.unescape(m.group(2)))
        return f'{m.group(1)}="{esc(v, True)}"' if v else m.group(0)
    t = ATTR.sub(fa, t)

    def fm(m):
        v = D.get(H.unescape(m.group(2)))
        return m.group(1) + esc(v, True) + m.group(3) if v else m.group(0)
    return META.sub(fm, t)


def fix_urls(src, rel, en_pages):
    """rel = page dir relative to ROOT, e.g. 'paradoxos/equilibrio'. EN lives at en/<rel>."""
    base_pt = os.path.join(ROOT, rel)
    base_en = os.path.join(ROOT, 'en', rel)

    def fix(u):
        if not u or re.match(r'^(#|[a-z]+:|//|data:|\$|\{)', u) or '${' in u:
            return u
        if u.startswith('/realmetaverso/'):
            p = u[len('/realmetaverso/'):]
            path = p.split('#')[0].split('?')[0]
            if path.rstrip('/') in en_pages:
                return '/realmetaverso/en/' + p
            return u
        path, sep, frag = re.match(r'([^#?]*)([#?]?)(.*)', u).groups()
        if not path:
            return u
        absol = os.path.normpath(os.path.join(base_pt, path))
        relroot = os.path.relpath(absol, ROOT)
        key = relroot[:-len('/index.html')] if relroot.endswith('/index.html') else relroot
        if key in en_pages or (key == '.' and '' in en_pages):
            target = os.path.join(ROOT, 'en', '' if key == '.' else key)
            newp = os.path.relpath(target, base_en) + ('/' if path.endswith('/') or path.endswith('index.html') or key == '.' else '')
            if path.endswith('index.html'):
                newp = newp.rstrip('/') + '/index.html' if not newp.endswith('index.html') else newp
        else:
            newp = os.path.relpath(absol, base_en) + ('/' if path.endswith('/') else '')
        return newp + sep + frag

    def sub(m):
        attr, q, val = m.group(1), m.group(2), m.group(3)
        if attr.lower() in ('srcset', 'imagesrcset'):
            val = ', '.join(' '.join([fix(x.strip().split(' ')[0])] + x.strip().split(' ')[1:]) for x in val.split(','))
        else:
            val = fix(val)
            if attr.lower() == 'src' and val.endswith('.js') and not val.startswith('/'):
                ptjs = os.path.normpath(os.path.join(base_en, val))
                cand = ptjs[:-3] + '.en.js'
                if os.path.exists(cand):
                    val = val[:-3] + '.en.js'
        return f'{attr}={q}{val}{q}'
    src = re.sub(r'\b(src|href|srcset|imagesrcset|poster|data-src|action)=(["\'])(.*?)\2', sub, src)
    # url(...) em <style> embutido e em style="": caminhos relativos também mudam de pasta
    return re.sub(r'url\((["\']?)([^)"\']+)\1\)', lambda m: 'url(' + m.group(1) + fix(m.group(2)) + m.group(1) + ')', src)


def busca_bilingue(s):
    """Cartões com data-busca (texto de filtro em português) passam a aceitar também o texto traduzido."""
    def sub(m):
        corpo = m.group(3).split('>', 1)[1]
        texto = H.escape(H.unescape(re.sub(r'<[^>]+>', ' ', corpo)).lower(), quote=True)
        return m.group(1) + m.group(2) + ' ' + ' '.join(texto.split()) + m.group(3)
    return re.sub(r'(<article\b[^>]*?\bdata-busca=")([^"]*)("[^>]*>.*?</article>)', sub, s, flags=re.S)


def build(rel, D, en_pages):
    src = open(os.path.join(ROOT, rel, 'index.html'), encoding='utf-8').read()
    src = re.sub(r'<a class="rm-lang-pill"[^>]*>[^<]*</a>\n?', '', src)
    src = re.sub(r' data-language-peer="[^"]*"', '', src, count=1)
    out = []
    for k, t in segments(src):
        if k == 'text':
            out.append(tr_text(t, D))
        elif k == 'tag':
            out.append(tr_tag(t, D))
        else:
            out.append(INLINE.sub(lambda m: m.group(1) + js_translate(m.group(2), D) + m.group(3), t))
    s = ''.join(out)
    s = busca_bilingue(s)
    s = fix_urls(s, rel, en_pages)
    pt_url = PUB + rel + '/'
    en_url = PUB + 'en/' + rel + '/'
    s = re.sub(r'<html\b([^>]*)\blang="pt-BR"', lambda m: f'<html{m.group(1)}lang="en" data-language-peer="/realmetaverso/{rel}/"', s, count=1)
    s = re.sub(r'<link rel="(?:canonical|alternate)"[^>]*>\s*', '', s)
    s = s.replace('content="' + pt_url + '"', 'content="' + en_url + '"')
    s = s.replace('og:locale" content="pt_BR"', 'og:locale" content="en_US"')
    links = (f'<link rel="canonical" href="{en_url}">\n<link rel="alternate" hreflang="pt-BR" href="{pt_url}">'
             f'<link rel="alternate" hreflang="en" href="{en_url}"><link rel="alternate" hreflang="x-default" href="{pt_url}">\n')
    s = s.replace('</head>', links + '</head>', 1)
    if 'leitura.js' not in s:
        s = s.replace('</body>', pill(f'/realmetaverso/{rel}/', 'pt-BR', 'Português') + '</body>', 1)
    dest = os.path.join(ROOT, 'en', rel, 'index.html')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, 'w', encoding='utf-8').write(s)
    missing = [k for k, v in D.items() if not v]
    return dest, missing


def pill(href, lang, label):
    return (f'<a class="rm-lang-pill" href="{href}" lang="{lang}" hreflang="{lang}" '
            'style="position:fixed;right:12px;bottom:12px;z-index:9999;padding:6px 12px;border-radius:999px;'
            'background:#111c;color:#fff;font:600 13px/1.2 system-ui,sans-serif;text-decoration:none;'
            f'box-shadow:0 2px 8px #0005">🌐 {label}</a>\n')


def add_pt_alternates(rel):
    p = os.path.join(ROOT, rel, 'index.html')
    s = open(p, encoding='utf-8').read()
    pt_url = PUB + rel + '/'
    en_url = PUB + 'en/' + rel + '/'
    if 'data-language-peer' not in s:
        s = re.sub(r'<html\b([^>]*)\blang="pt-BR"', lambda m: f'<html{m.group(1)}lang="pt-BR" data-language-peer="/realmetaverso/en/{rel}/"', s, count=1)
    if 'leitura.js' not in s and 'class="rm-lang-pill"' not in s:
        s = s.replace('</body>', pill(f'/realmetaverso/en/{rel}/', 'en', 'English') + '</body>', 1)
    if 'hreflang="en"' in s:
        open(p, 'w', encoding='utf-8').write(s)
        return
    links = (f'<link rel="alternate" hreflang="pt-BR" href="{pt_url}"><link rel="alternate" hreflang="en" href="{en_url}">'
             f'<link rel="alternate" hreflang="x-default" href="{pt_url}">\n')
    s = s.replace('</head>', links + '</head>', 1)
    open(p, 'w', encoding='utf-8').write(s)


def en_pages():
    pages = set()
    for d, _, fs in os.walk(os.path.join(ROOT, 'en')):
        if 'index.html' in fs:
            pages.add(os.path.relpath(d, os.path.join(ROOT, 'en')).replace('.', '') if d.endswith('/en') else os.path.relpath(d, os.path.join(ROOT, 'en')))
    return pages


def js_strings(path, src=None):
    import esprima
    if src is None:
        src = open(path, encoding='utf-8').read()
    out = {}
    for tok in esprima.tokenize(src, {'range': True, 'tolerant': True}):
        if tok.type not in ('String', 'Template'):
            continue
        raw = tok.value
        if tok.type == 'String':
            val = esprima.parseScript('(' + raw + ')').body[0].expression.value
        else:
            val = raw.strip('`').rstrip('${').lstrip('}')
        if isinstance(val, str) and LETTER.search(val) and (re.search(r'[À-ÿ]', val) or re.search(r'[a-z] [a-z]', val, re.I) or re.search(r'>[^<]*[A-Za-z]', val)):
            if re.fullmatch(r'[\w.#\-\[\]=:" >*,()]+', val) and not re.search(r'[À-ÿ]', val) and ' ' not in val.strip():
                continue
            out.setdefault(val, '')
    return src, out


def js_build(path, D, base=None, pasta='assets/'):
    """base: prefixo para caminhos relativos a `pasta` (a página EN fica em outra pasta)."""
    src = js_translate(open(path, encoding='utf-8').read(), D)
    if base:
        src = re.sub(r'(?<=["\'`\s,])' + re.escape(pasta), base + pasta, src)
    # Ajustes de código que o dicionário não alcança (ex.: rótulo traduzido de uma chave de dados).
    # Arquivo opcional ao lado do dicionário: js__<arquivo>.pos.json = [[trecho_original, trecho_novo], ...]
    pos = os.path.join(ROOT, 'i18n/en/paginas', 'js__' + os.path.relpath(path, ROOT).replace(os.sep, '__') + '.pos.json')
    if os.path.exists(pos):
        for velho, novo in json.load(open(pos, encoding='utf-8')):
            if velho not in src:
                raise SystemExit('pos.json: trecho não encontrado: ' + velho[:60])
            src = src.replace(velho, novo)
    out = path[:-3] + '.en.js'
    open(out, 'w', encoding='utf-8').write(src)
    return out


INLINE = re.compile(r'(<script\b(?![^>]*\bsrc=)(?![^>]*application/(?:ld\+)?json)[^>]*>)(.*?)(</script>)', re.S | re.I)


def inline_scripts(src):
    """Conteúdo dos <script> embutidos na página (sem src e sem JSON)."""
    return [m.group(2) for m in INLINE.finditer(src)]


def js_translate(src, D):
    import esprima
    edits = []
    for tok in esprima.tokenize(src, {'range': True, 'tolerant': True}):
        if tok.type == 'String':
            val = esprima.parseScript('(' + tok.value + ')').body[0].expression.value
            if isinstance(val, str) and D.get(val):
                q = tok.value[0]
                new = D[val].replace('\\', '\\\\').replace(q, '\\' + q).replace('\n', '\\n')
                edits.append((tok.range[0], tok.range[1], q + new + q))
        elif tok.type == 'Template':
            raw = tok.value
            a = 1 if raw.startswith('`') or raw.startswith('}') else 0
            b = 2 if raw.endswith('${') else (1 if raw.endswith('`') else 0)
            inner = raw[a:len(raw) - b]
            if D.get(inner):
                edits.append((tok.range[0] + a, tok.range[1] - b, D[inner].replace('`', '\\`')))
    for a, b, r in sorted(edits, reverse=True):
        src = src[:a] + r + src[b:]
    return src


if __name__ == '__main__' and sys.argv[1] in ('extractjs', 'buildjs'):
    path = os.path.join(ROOT, sys.argv[2])
    j = os.path.join(ROOT, 'i18n/en/paginas/') + 'js__' + sys.argv[2].replace('/', '__') + '.json'
    if sys.argv[1] == 'extractjs':
        _, d = js_strings(path)
        json.dump(d, open(j, 'w'), ensure_ascii=False, indent=0)
        print(len(d), 'strings ->', j)
    else:
        base = sys.argv[3] if len(sys.argv) > 3 else None  # ex.: ../../../arena-infinita/dist/
        pasta = sys.argv[4] if len(sys.argv) > 4 else 'assets/'  # ex.: dados/
        print(js_build(path, json.load(open(j)), base, pasta))


if __name__ == '__main__' and sys.argv[1] in ('extract','build'):
    cmd, rel = sys.argv[1], sys.argv[2].strip('/')
    slug = rel.replace('/', '__')
    j = os.path.join(ROOT, 'i18n/en/paginas', slug + '.json')
    if cmd == 'extract':
        os.makedirs(os.path.join(ROOT, 'i18n/en/paginas'), exist_ok=True)
        src = open(os.path.join(ROOT, rel, 'index.html'), encoding='utf-8').read()
        d = strings(src)
        for code in inline_scripts(src):
            for k in js_strings(None, code)[1]:
                d.setdefault(k, '')
        json.dump(d, open(j, 'w'), ensure_ascii=False, indent=0)
        print(len(d), 'strings ->', j)
    elif cmd == 'build':
        D = json.load(open(j))
        ep = en_pages() | {rel} | set(sys.argv[3:])
        dest, missing = build(rel, D, ep)
        add_pt_alternates(rel)
        print(dest, 'faltando:', len(missing), missing[:5])
