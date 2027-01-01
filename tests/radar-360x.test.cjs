const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const root = join(__dirname, '..', 'radar-360x');
const read = p => readFileSync(join(root, p), 'utf8');
const archive = read('acervo/index.html');
const highlights = JSON.parse(read('acervo/axiomas.json'));
const ids = [...archive.matchAll(/class="registro" id="([^"]+)"/g)].map(m=>m[1]);

test('Cada registro tem endereço único e as séries preservam a numeração original', () => {
  assert.equal(ids.length, new Set(ids).size);
  for (const [prefix,n] of Object.entries({corpus:84, '360x':157, amb:46, juizo:7, diario:67})){
    for(let i=1;i<=n;i++){
      const key=prefix+'-'+String(i).padStart(prefix==='diario'?3:1,'0');
      assert.ok(ids.includes(key),key);
    }
  }
  assert.ok(ids.includes('diario-Extra'));
  assert.ok(archive.includes('codice/#diario--do-Extra'));
  for (const [,url] of archive.matchAll(/href="(\.\.\/\.\.\/pdf\/[^"]+)"/g)){
    assert.ok(existsSync(join(root, 'acervo',url)),url);
  }
});

test('As fontes dos destaques correspondem aos textos no índice', () => {
  assert.equal(highlights.length,new Set(highlights.map(i=>i.id)).size);
  for(const item of highlights){
    assert.equal(item.destaque,true);
    assert.ok(ids.includes(item.id),item.id);
    const entry=archive.split('class="registro" id="'+item.id+'"')[1].split('</li>')[0];
    assert.ok(entry.includes(item.texto.replaceAll('&','&amp;')),item.id);
    assert.ok(entry.includes('href="../../'+item.href+'"'),item.href);
    assert.match(item.href,/^[a-z0-9-]+\/(?:#[a-z0-9-]+)?$/);
  }
});

test('A reflexão de lançamento aponta para notícias da própria edição e para o texto do autor', () => {
  const issue=JSON.parse(read('edicoes/2026-12-31.json'));
  const r=issue.reflexao;
  const selected=highlights.find(a=>a.id===r.axioma);
  assert.ok(selected && r.texto && r.pergunta && r.notas.length>0);
  for(const html of [archive,read('index.html')]){
    for(const text of [selected.texto,r.texto,r.pergunta])assert.ok(html.includes(text));
    for(const i of r.notas){
      assert.ok(html.includes('?data='+issue.data+'#nota-'+i+'">'+issue.noticias[i-1].titulo));
    }
  }
});
