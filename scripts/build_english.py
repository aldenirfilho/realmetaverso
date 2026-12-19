#!/usr/bin/env python3
"""Build the English static edition from reviewed translations; no live translation service.
Development dependency: python -m pip install -r scripts/requirements-i18n.txt
"""
from pathlib import Path
import copy, hashlib, json, os, re, subprocess
import esprima
ROOT = Path(__file__).resolve().parents[1]
I18N = ROOT / 'i18n/en'
BASE = '/realmetaverso/'
PUBLIC = 'https://aldenirfilho.github.io' + BASE
PAGES = ['index.html','codice/index.html','concordia/index.html','origem/index.html','guildas/index.html','ordens/index.html','codice/publicacoes/manifesto.html']
UI={}
for path in sorted(I18N.glob('ui-*.json')): UI.update(json.loads(path.read_text()))
EXACT_UI=json.loads((I18N/'ui-exact.json').read_text())
PHRASES=sorted(((k,v) for k,v in UI.items() if len(k)>3 and (re.search(r'\s',k) or re.search('[À-ÿ]',k))),key=lambda x:len(x[0]),reverse=True)
NORMALIZE={'Origin City':'City of Origin','Guild Board':'Guild Council','Partnership Action':'Partnership Share','Magistral Plan':'Master Plan','Master Project':'Master Plan','Talha of the Calling':'Talha of Duty','Talha of Calling':'Talha of Duty','Talha of Vocation':'Talha of Duty','Laws of the Calling':'Laws of Vocation','Law of Fair Measure':'Law of Just Measure','Protected status of the attained level and Talha':'Protected Attainment and Talha'}
def words(value):
    key=value.strip()
    if key in UI:
        return value[:len(value)-len(value.lstrip())]+UI[key]+value[len(value.rstrip()):]
    # Handle a short fragment split by dynamic text or markup without touching identifiers.
    for pt,en in PHRASES:
        if pt in value: value=value.replace(pt,en)
    return value

def fragment(value):
    value=re.sub(r'(^|>)([^<>]*)(?=<|$)',lambda m:m[1]+words(m[2]),value)
    value=re.sub(r'(^|>)(\s*)(O|A|e|ou)(\s*)(?=<|$)',lambda m:m[1]+m[2]+{'O':'The','A':'The','e':'and','ou':'or'}[m[3]]+m[4],value)
    value=re.sub(r'((?:alt|title|aria-label|placeholder|content)=")([^"]*)(")',lambda m:m[1]+words(m[2])+m[3],value)
    return value

def javascript(source):
    edits=[]
    for token in esprima.tokenize(source,{'range':True,'tolerant':True}):
        if token.type!='String':continue
        value=esprima.parseScript('('+token.value+')').body[0].expression.value
        if not isinstance(value,str):continue
        translated=EXACT_UI[value] if value in EXACT_UI else (fragment(value) if '<' in value or '>' in value else words(value))
        if value=='pt-BR': translated='en-US'
        if translated!=value:edits.append((*token.range,json.dumps(translated,ensure_ascii=False)))
    for a,b,replacement in reversed(edits):source=source[:a]+replacement+source[b:]
    source=source.replace("' de '","' of '").replace("' itens'","' items'")
    source=source.replace("' no '","' in '")
    return source

def internal_links(text):
    # Repoint only companion HTML pages. PDFs and source assets remain their original files.
    return re.sub(r'https://aldenirfilho\.github\.io/realmetaverso/(?!en/)(?=(?:(?:codice|concordia|origem|guildas|ordens)/)?(?:["\'\s<#]|$))',PUBLIC+'en/',text)

def normalize(value):
    if isinstance(value,str):
        for a,b in NORMALIZE.items():value=value.replace(a,b)
        return internal_links(value)
    if isinstance(value,list):return [normalize(x) for x in value]
    if isinstance(value,dict):return {k:normalize(v) for k,v in value.items()}
    return value

def structure(a,b,path=''):
    if isinstance(a,dict):
        assert isinstance(b,dict) and a.keys()==b.keys(),f'Object mismatch: {path}'
        for k in a:structure(a[k],b[k],path+'/'+k)
    elif isinstance(a,list):
        assert isinstance(b,list) and len(a)==len(b),f'Array mismatch: {path}'
        for i,(x,y) in enumerate(zip(a,b)):structure(x,y,path+'/'+str(i))
    elif re.search(r'/(?:id|d|to/[01]|o/[01])$',path) or (isinstance(a,str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}',a)):
        assert a==b,f'Route or date changed in translation: {path}'
    elif not isinstance(a,str):assert a==b,f'Non-text value changed: {path}'
    else:assert isinstance(b,str),f'Text missing: {path}'

def load_data(source_script):
    node=os.environ.get('CODEX_PRIMARY_RUNTIME_NODE','node')
    run="const vm=require('vm'),fs=require('fs');let s=fs.readFileSync(0,'utf8'),c=vm.createContext({});vm.runInContext(s+';this.result={D,PZ,CT};',c);process.stdout.write(JSON.stringify(c.result));"
    original=json.loads(subprocess.run([node,'-e',run],input=source_script,text=True,check=True,capture_output=True).stdout)
    full=I18N/'codice-data.json'
    if full.exists():
        # Full reviewed English data for the current Portuguese canon (rebuilt 15 Dec 2026).
        merged=json.loads(full.read_text())
        structure(original,merged)
        sha=hashlib.sha256(source_script.encode()).hexdigest()
        info=json.loads((I18N/'source.json').read_text())
        assert info.get('codice_data_sha256')==sha,'Portuguese canonical data changed; update i18n/en/codice-data.json before rebuilding.'
        return normalize(merged),original
    merged={}
    for path in sorted(I18N.glob('part-*.json'))+[I18N/'stories.json']:
        data=json.loads(path.read_text())
        for k,v in data.items():
            if k=='D':
                for dk,dv in v.items():
                    assert dk not in merged.setdefault('D',{}),f'Duplicate translation: {dk}'
                    merged['D'][dk]=dv
            else:
                assert k not in merged,f'Duplicate translation: {k}'
                merged[k]=v
    structure(original,merged)
    manifest=I18N/'source.json'
    sha=hashlib.sha256(source_script.encode()).hexdigest()
    if manifest.exists():assert json.loads(manifest.read_text())['data_sha256']==sha,'Portuguese canonical data changed; review translations before rebuilding.'
    else:manifest.write_text(json.dumps({'translated_on':'2026-11-28','source_commit':'45620699d98f36d44c7d73260d1b76eb877fb223','data_sha256':sha,'scope':'All published HTML pages and Codex data; external PDFs remain Portuguese sources.'},indent=2)+'\n')
    return normalize(merged),original

def page_url(path,english=False):
    route=path[:-10] if path.endswith('index.html') else path
    return PUBLIC+('en/' if english else '')+route

def common_controls(path,original,english):
    s=path.read_text()
    counterpart=BASE+('' if english else 'en/')+(original[:-10] if original.endswith('index.html') else original)
    s=re.sub(r'<html\b[^>]*>',lambda m: re.sub(r'\sdata-(?:language-peer|pele|fonte)="[^"]*"','',m[0])[:-1]+f' data-language-peer="{counterpart}" data-pele="pergaminho" data-fonte="dys">',s,count=1)
    # Idempotent shared reader assets and alternate language metadata.
    s=re.sub(r'\s*<(?:link|script)\b[^>]*data-rmv-bilingual[^>]*>(?:</script>)?','',s)
    s=re.sub(r'\s*<link\b(?=[^>]*rel="alternate")(?=[^>]*hreflang=)[^>]*>','',s)
    block='\n'.join([
      f'<link rel="alternate" hreflang="pt-BR" href="{page_url(original)}" data-rmv-bilingual>',
      f'<link rel="alternate" hreflang="en" href="{page_url(original,True)}" data-rmv-bilingual>',
      f'<link rel="alternate" hreflang="x-default" href="{page_url(original)}" data-rmv-bilingual>',
      f'<link rel="stylesheet" href="{BASE}assets/leitura.css" data-rmv-bilingual>',
      f'<script src="{BASE}assets/leitura.js" defer data-rmv-bilingual></script>'
    ])
    s=s.replace('</head>',block+'\n</head>')
    path.write_text(s)

def build():
    pt_path=ROOT/'codice/index.html'; html=pt_path.read_text()
    matches=[m for m in re.finditer(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>',html) if m[1].strip() and 'ld+json' not in m[0][:60]]
    data,original_data=load_data(matches[0][1])
    runtime=javascript(matches[-1][1])
    runtime=runtime.replace("const dBR=d=>{const p=d.split('-');return p[2]+'/'+p[1]+'/'+p[0];};","const dBR=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});")
    # Keep status keys and matching route IDs intact; count act labels in both languages.
    runtime=runtime.replace('/^Ato nº (\\d+)$/','/^(?:Ato nº|Act No\\.) (\\d+)$/')
    runtime=runtime.replace("+(n<10?'º':'.')",'')
    runtime=runtime.replace('esc(a.t),a.l,nBR(a.xp)','esc(a.t),a.l.replace(\' e \',\' and \'),nBR(a.xp)')
    runtime=runtime.replace('" · Book "+a.l,a.t', '" · Book "+a.l.replace(\' e \',\' and \'),a.t')
    chunks=[];cursor=0
    for m in matches:
        chunks.append(html[cursor:m.start()]);chunks.append('<!--EN-DATA-->' if m==matches[0] else '<!--EN-RUNTIME-->');cursor=m.end()
    chunks.append(html[cursor:]);shell=''.join(chunks)
    # Preserve CSS verbatim and translate only markup outside styles.
    shell=''.join(part if part.startswith('<style') else fragment(part) for part in re.split(r'(<style\b[^>]*>[\s\S]*?</style>)',shell))
    shell=shell.replace('lang="pt-BR"','lang="en"').replace('content="pt_BR"','content="en_US"')
    shell=internal_links(shell)
    shell=shell.replace('href="../manifest.webmanifest"',f'href="{BASE}manifest-en.webmanifest"')
    shell=re.sub(r'(src|href)="assets/([^"]+)"',lambda m:f'{m[1]}="{BASE}{"en/" if m[2].endswith(".js") else ""}codice/assets/{m[2]}"',shell)
    shell=shell.replace('<!--EN-DATA-->','<script>\n'+''.join('const '+k+'='+json.dumps(data[k],ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n' for k in ['D','PZ','CT'])+'</script>')
    shell=shell.replace('<!--EN-RUNTIME-->','<script>\n'+runtime+'\n</script>')
    dest=ROOT/'en/codice';dest.mkdir(parents=True,exist_ok=True);(dest/'assets').mkdir(exist_ok=True)
    (dest/'index.html').write_text(shell)
    for name in ['portal-360x.js','edicao-ilustrada.js','aplicativo.js']:
        source=(ROOT/'codice/assets'/name).read_text();en=internal_links(javascript(source))
        if name!='aplicativo.js':
            en=en.replace("'assets/'", "'/realmetaverso/codice/assets/'").replace('src="assets/','src="/realmetaverso/codice/assets/').replace('srcset="assets/','srcset="/realmetaverso/codice/assets/').replace('800w, assets/','800w, /realmetaverso/codice/assets/')
        en=en.replace('/^Ato nº (\\d+)$/','/^(?:Ato nº|Act No\\.) (\\d+)$/')
        if name=='edicao-ilustrada.js':
            original_ids="const idGlos=unicos(D.glos.map(g=>g[0]),'termo-'),idAcervo=unicos(D.acervo.map(a=>a[2]),'fonte-');"
            canonical_names="const idGlos=unicos("+json.dumps([g[0] for g in original_data['D']['glos']],ensure_ascii=False)+",'termo-'),idAcervo=unicos("+json.dumps([a[2] for a in original_data['D']['acervo']],ensure_ascii=False)+",'fonte-');"
            assert original_ids in en,'Glossary/archive ID builder changed; review canonical anchors.'
            en=en.replace(original_ids,canonical_names)
            en=en.replace('publicacoes/Manifesto_Amor_Fe_Humanidade_360X.pdf', '/realmetaverso/codice/publicacoes/Manifesto_Amor_Fe_Humanidade_360X.pdf')
            en=en.replace("MESA_CHAVE='rmv-mesa'","MESA_CHAVE='rmv-mesa-en-20261128'")
            start=en.index('  async function lerBlog(){');end=en.index('  let mesaLendo=null;',start)
            en=en[:start]+"  async function lerBlog(){\n    const response=await fetch('assets/mesa.json',{credentials:'same-origin'});\n    if(!response.ok)throw new Error('English reading cards unavailable');\n    const snapshot=await response.json();\n    return {...snapshot,em:Date.now()};\n  }\n"+en[end:]
        (dest/'assets'/name).write_text(en)
    if (I18N/'mesa.json').exists():(dest/'assets/mesa.json').write_text((I18N/'mesa.json').read_text())
    for original in PAGES:
        for english in [False,True]:
            path=ROOT/('en/'+original if english else original)
            if path.exists():common_controls(path,original,english)
    subprocess.run(['python3',str(ROOT/'scripts/en_images.py')],check=True)
    print('Built English Codex; applied language and reading controls to available pages.')

if __name__=='__main__':build()
