#!/usr/bin/env python3
"""Point the English edition to the English versions of the plates (codice/assets/<name>-en-<size>.webp).
Idempotent; run after build_english.py and after rebuilding any en/ page."""
from pathlib import Path
import re, json
ROOT=Path(__file__).resolve().parents[1]
A=ROOT/'codice/assets'
EN={m[1]+'-'+m[2] for m in (re.match(r'(.+)-en-([^.]+)\.webp$',p.name) for p in A.glob('*-en-*.webp')) if m}
def fix(text):
    return re.sub(r'(codice/assets/)([a-z0-9-]+?)-(\d+|selo|friso)\.webp',lambda m:m[1]+(m[2]+'-en-'+m[3] if m[2]+'-'+m[3] in EN else m[2]+'-'+m[3])+'.webp',text)
n=0
for p in list((ROOT/'en').rglob('*.html')):
    s=p.read_text();t=fix(s)
    if t!=s:p.write_text(t);n+=1
js=ROOT/'en/codice/assets/edicao-ilustrada.js'
s=js.read_text()
old="const arq=(k,s)=>'/realmetaverso/codice/assets/'+k+'-'+s+'.webp';"
s=re.sub(r"const EN_IMG=new Set\([^)]*\);const arq=[^;]*;",old,s)
assert old in s,'gallery file-name helper changed'
s=s.replace(old,"const EN_IMG=new Set("+json.dumps(sorted(EN))+");const arq=(k,s)=>'/realmetaverso/codice/assets/'+k+(EN_IMG.has(k+'-'+s)?'-en':'')+'-'+s+'.webp';")
js.write_text(s)
print(f'English plates: {len(EN)} files; {n} pages updated')
