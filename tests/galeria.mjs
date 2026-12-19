// Execute com node --test tests/galeria.mjs. Usa apenas a biblioteca do Node.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const base = new URL('https://aldenirfilho.github.io/realmetaverso/');
const file = path => new URL('../' + path, import.meta.url);
const text = path => readFileSync(file(path), 'utf8');
const getWorks = lang => {
  const window = {};
  runInNewContext(text('assets/pranchas.js'), {window, document: {documentElement: {lang}}});
  return window.RMV_PRANCHAS;
};

const pt = getWorks('pt-BR');
const en = getWorks('en');

test('As duas edições compartilham os arquivos, as numerações e os capítulos ilustrados', () => {
  assert.ok(pt.length >= 20);
  assert.equal(new Set(pt.map(a => a.k)).size, pt.length);
  assert.equal(new Set(pt.map(a => a.n)).size, pt.length);
  assert.deepEqual(Array.from(pt, a => a.k + a.n), Array.from(en, a => a.k + a.n));
  for (const art of [...pt, ...en]) {
    assert.ok(art.alt && art.d && art.t && art.credito, art.k);
    const url = new URL(art.href, base);
    assert.ok(url.href.startsWith(base.href) && url.hash.startsWith('#arte-'), art.href);
    const page = text(url.pathname.slice(base.pathname.length) + 'index.html');
    const anchor = 'id="' + url.hash.slice(1) + '"';
    assert.equal(page.split(anchor).length, 2, art.href);
    const figure = page.split(anchor)[1].split('</figure>')[0];
    for (const width of [480, 800, 1672]) {
      assert.ok(figure.includes(art.k + '-' + width + '.webp'), art.href);
    }
  }
});

test('As pranchas têm três resoluções em WebP e uma cópia para leitura offline', () => {
  const sw = text('sw.js'), study = text('estudo/sw.js');
  for (const art of pt) {
    for (const width of [480, 800, 1672]) {
      const path = 'codice/assets/' + art.k + '-' + width + '.webp';
      const data = readFileSync(file(path));
      assert.equal(data.toString('ascii', 0, 4), 'RIFF', path);
      assert.equal(data.toString('ascii', 8, 12), 'WEBP', path);
      assert.equal(data.readUInt32LE(4) + 8, data.length, path);
      if (width === 800) assert.ok(sw.includes(path) && study.includes(path), path);
    }
  }
  for (const path of ['codice/', 'en/codice/', 'estudo/']) {
    assert.ok(text(path + 'index.html').includes('assets/pranchas.js'), path);
  }
});
