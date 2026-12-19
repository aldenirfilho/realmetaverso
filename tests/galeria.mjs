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

test('UNI-VERSO 360° mantém 20 prévias offline e só busca o 4K e a arte original sob demanda', async () => {
  const handlers = {}, cache = new Map(), requests = [];
  const self = {location: new URL('sw.js', base), addEventListener(type, handler) { handlers[type] = handler; }};
  const context = {
    self, URL, Response,
    caches: {open: async () => ({match: key => cache.get(key), keys: () => [...cache.keys()]})},
    fetch: async request => { requests.push(request.url || request); throw Error('Modo offline'); }
  };
  const {ESSENCIAIS, EXTRAS} = runInNewContext(text('sw.js') + '\n;({ESSENCIAIS, EXTRAS})', context);
  const study = runInNewContext(text('estudo/sw.js') + '\n;ARQUIVOS', {self: {addEventListener() {}}});
  for (const path of ['assets/uni-verso.css', 'assets/uni-verso.js']) assert.ok(ESSENCIAIS.includes(path), path);
  const previews = [...EXTRAS].filter(path => path.includes('/rmv-uv-'));
  assert.equal(new Set(previews).size, 20);
  assert.ok(previews.every(path => path.endsWith('-800.webp')));
  assert.ok(!ESSENCIAIS.some(path => path.includes('/rmv-uv-')));
  assert.deepEqual([...study].filter(path => path.includes('/rmv-uv-')).sort(), previews.map(path => '../' + path).sort());

  const asset = variant => new URL(previews[0].replace('-800.webp', '-' + variant + '.webp'), base).href;
  const requested = [asset('3840'), asset('origem')];
  let warming;
  handlers.message({data: {tipo: 'aquecer', urls: requested}, waitUntil(promise) { warming = promise; }});
  await warming;
  assert.deepEqual(requests, []);

  function get(url, mode = 'no-cors') {
    let result;
    handlers.fetch({
      request: {url, mode, method: 'GET', headers: new Headers()},
      respondWith(promise) { result = promise; },
      waitUntil() {}
    });
    return result;
  }
  const preview = new Response('800');
  cache.set(asset('800'), preview);
  for (const size of [480, 800, 1672]) assert.equal(await get(asset(size)), preview);
  assert.equal(await get(asset('1672') + '?v=3'), preview);
  for (const url of requested) {
    for (const mode of ['no-cors', 'navigate']) assert.equal((await get(url, mode)).type, 'error');
    const exact = new Response(url);
    cache.set(url, exact);
    assert.equal(await get(url), exact);
  }
});
