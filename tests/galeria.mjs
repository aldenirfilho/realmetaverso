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
const sections = `comece origem orion eras-perdidas recomeco academias biblioteca livro guildas patrimonio-vivo
  cor anjo protetores camadas querubins ciclo intuicao extrato ordens cubo
  tradicoes concordia biblia365 gratidao gratuidade cubo-vivo arca diversamente brasil-2040 atos`.split(/\s+/);
const sports = `boxe judo jiu-jitsu muay-thai esgrima karate taekwondo capoeira luta-livre greco-romana
  kendo kickboxing sanda sambo sumo savate boxe-adaptado parajudo luta-marajoara mma`.split(/\s+/);
const scenes = [...sections, ...sports].map((slug, i) => ({
  id: `cena-${71 + i}-${slug}`,
  section: sections[i] || 'ordens'
}));

test('As 30 cenas e os 20 esportes abrem na seção correta em cada idioma', () => {
  assert.equal(sections.length, 30);
  assert.equal(sports.length, 20);
  for (const [lang, works] of [['', pt], ['en/', en]]) {
    for (const {id, section} of scenes) {
      const art = works.find(a => a.k === 'rmv-' + id);
      assert.equal(art?.href, `${base.pathname}${lang}${section}/#arte-${id}`, lang + id);
    }
  }
});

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
    if (art.k.startsWith('rmv-cena-')) {
      const path = base.pathname + 'codice/assets/' + art.k;
      assert.ok(figure.includes(`href="${path}-1672.webp"`), 'Ampliação ' + art.href);
      const download = figure.match(/<a\b[^>]*>/g)?.find(tag => tag.includes(`href="${path}-3840.webp"`));
      assert.ok(download && /\sdownload(?:[\s=>])/.test(download), 'Download 4K ' + art.href);
      assert.ok(page.includes('assets/ampliar.js'), art.href);
    }
  }
});

// O cabeçalho do WebP comum, sem perdas ou estendido informa as dimensões em posições diferentes.
function webpSize(data) {
  switch (data.toString('ascii', 12, 16)) {
    case 'VP8 ': return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
    case 'VP8L': return [(data.readUInt32LE(21) & 0x3fff) + 1, ((data.readUInt32LE(21) >>> 14) & 0x3fff) + 1];
    case 'VP8X': return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
  }
}

test('As pranchas têm prévias em WebP, cópia offline e versão 4K nas cenas', () => {
  const sw = text('sw.js'), study = text('estudo/sw.js');
  for (const art of pt) {
    const widths = /^rmv-(?:uv|cena)-/.test(art.k) ? [480, 800, 1672, 3840] : [480, 800, 1672];
    for (const width of widths) {
      const path = 'codice/assets/' + art.k + '-' + width + '.webp';
      const data = readFileSync(file(path));
      assert.equal(data.toString('ascii', 0, 4), 'RIFF', path);
      assert.equal(data.toString('ascii', 8, 12), 'WEBP', path);
      assert.equal(data.readUInt32LE(4) + 8, data.length, path);
      const size = webpSize(data);
      assert.equal(size?.[0], width, path);
      if (width === 3840) assert.equal(size[1], 2160, path);
      if (width === 800) assert.ok(sw.includes(path) && study.includes(path), path);
    }
  }
  for (const path of ['codice/', 'en/codice/', 'estudo/']) {
    assert.ok(text(path + 'index.html').includes('assets/pranchas.js'), path);
  }
});

test('UNI-VERSO 360° e cenas mantêm prévias offline e só buscam o 4K e a arte original sob demanda', async () => {
  const handlers = {}, cache = new Map(), requests = [];
  const self = {location: new URL('sw.js', base), addEventListener(type, handler) { handlers[type] = handler; }};
  const context = {
    self, URL, Response,
    caches: {open: async () => ({match: key => cache.get(key), keys: () => [...cache.keys()]})},
    fetch: async request => { requests.push(request.url || request); throw Error('Modo offline'); }
  };
  const {ESSENCIAIS, EXTRAS} = runInNewContext(text('sw.js') + '\n;({ESSENCIAIS, EXTRAS})', context);
  const study = runInNewContext(text('estudo/sw.js') + '\n;ARQUIVOS', {self: {addEventListener() {}}});
  for (const path of ['assets/uni-verso.css', 'assets/uni-verso.js']) {
    assert.ok(ESSENCIAIS.includes(path), path);
  }
  const inCollection = path => /\/rmv-(?:uv|cena)-/.test(path);
  const previews = [...EXTRAS].filter(inCollection);
  const uv = previews.filter(path => path.includes('/rmv-uv-'));
  assert.equal(new Set(uv).size, 20);
  for (const {id} of scenes) assert.ok(previews.includes(`codice/assets/rmv-${id}-800.webp`), id);
  assert.equal(new Set(previews).size, previews.length);
  assert.ok(previews.every(path => path.endsWith('-800.webp')));
  assert.ok(!ESSENCIAIS.some(inCollection));
  assert.deepEqual([...study].filter(inCollection).sort(), previews.map(path => '../' + path).sort());

  const asset = (path, variant) => new URL(path.replace('-800.webp', '-' + variant + '.webp'), base).href;
  const requested = [...previews.map(path => asset(path, 3840)), ...uv.map(path => asset(path, 'origem'))];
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
  for (const path of previews) {
    const preview = new Response(path);
    cache.set(asset(path, 800), preview);
    for (const size of [480, 800, 1672]) assert.equal(await get(asset(path, size)), preview, path);
    assert.equal(await get(asset(path, 1672) + '?v=3'), preview, path);
  }
  for (const url of requested) {
    for (const mode of ['no-cors', 'navigate']) assert.equal((await get(url, mode)).type, 'error');
    const exact = new Response(url);
    cache.set(url, exact);
    assert.equal(await get(url), exact);
  }
});
