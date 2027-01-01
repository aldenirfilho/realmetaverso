const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

require('../en/cinema-360x/dados.js');
require('../en/cinema-360x/pautas.js');
const D = globalThis.CineDados;
const P = globalThis.CinePautas;

test('English cinema preserves Brazilian seed measurements and spellings', () => {
  assert.equal(D.seed.dados.length, 35);
  assert.equal(D.ranking(D.seed.dados, 'indice')[0].termo, 'música');
  assert.equal(D.ranking(D.seed.dados, 'alta')[0].termo, 'cuba');
  assert.equal(D.ranking(D.seed.dados, 'op').length, 0);
  assert.match(D.seed.origem, /YouTube Brazil/);
  const original = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../cinema-360x/dados.js'), 'utf8'), original);
  assert.equal(JSON.stringify(D.seed.dados), JSON.stringify(original.CineDados.seed.dados));
});

test('English cinema imports English and Portuguese CSV and compact bulletins', () => {
  const ed = D.ler('term;index;growth;competition\nultrasound;75;150;25\nculture;50;18;', '2026-12-31');
  assert.equal(ed.dados.length, 2);
  assert.equal(D.ranking(ed.dados, 'op').length, 1);
  const original = D.ler('TOP\nmúsica,100\nRISING\nmúsica,+200%', '2026-12-31');
  assert.equal(original.dados[0].alta, 200);
  assert.equal(original.dados[0].indice, 100);
  const packet = D.ler('2026-12-31|keyword;70;Breakout;28', '2026-12-31');
  assert.equal(packet.dados[0].alta, 'salto');
  assert.throws(() => D.ler('term;199;5;3', '2026-12-31'), /Invalid value/);
});

test('English and Portuguese keywords select the corresponding projects', () => {
  for (const [term, id] of [
    ['música', 'dignitas'], ['music', 'dignitas'],
    ['artificial intelligence', 'nexus'], ['inteligência artificial', 'nexus'],
    ['ultrasound', 'pocus'], ['new year', 'sobral'],
  ]) assert.equal(P.sugerir(term)[0], id);
  assert.equal(P.projetos.length, 12);
  assert.equal(P.projetos.filter(x => x.caminho.startsWith('en/')).length, 10);
  for (const p of P.projetos) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', p.caminho, 'index.html')), p.caminho);
  }
});

test('All three formats and variations retain scene timing and produce English script suggestions', () => {
  for (const term of [...D.seed.dados.map(x => x.termo), 'AI', 'health', 'new year', 'Honor', 'magic', 'original']) {
    assert.equal(P.sugerir(term).length, 3);
    for (const id of P.sugerir(term)) {
      for (const [format,last,count] of [['short','00:45',4], ['video','03:00',6], ['doc','10:00',8]]) {
        for (let variation = 0; variation < 3; variation++) {
          const r = P.gerar(term,id,format,variation);
          assert.equal(r.titulos.length,3);
          assert.equal(r.cenas.length,count);
          assert.ok(r.cenas.at(-1).tempo.endsWith(last));
          assert.ok(r.gancho.length > 3 && r.revisao.length > 10);
          assert.ok(r.cenas.every(c => c.imagem.length > 5 && c.fala.length > 4));
        }
      }
    }
  }
  const music = P.gerar('música','dignitas','short');
  assert.equal(music.gancho,'How many people contribute to a chorus?');
  assert.ok(music.cenas.some(c => c.imagem.includes('Rebuild the track')));
});

test('English page keeps language alternates, project, radar and script navigation links', () => {
  const html = fs.readFileSync(path.join(__dirname, '../en/cinema-360x/index.html'), 'utf8');
  assert.match(html, /<html lang="en"/);
  assert.match(html, /hreflang="pt-BR" href="https:\/\/aldenirfilho\.github\.io\/realmetaverso\/cinema-360x\/"/);
  assert.match(html, /href="\.\.\/radar-360x\/buscas\/"/);
  assert.match(html, /Script workshop/);
  assert.match(html, /Production center/);
  for (const script of ['dados.js','pautas.js','estudio.js','radar.js']) {
    assert.ok(html.includes('src="' + script + '"'));
    assert.ok(fs.existsSync(path.join(__dirname, '../en/cinema-360x/', script)));
  }
});
