const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {calcular} = require('../dignitas-360x/simulador.js');

function exemplo(idioma) {
  const pagina = readFileSync(join(__dirname, '..', idioma, 'dignitas-360x/index.html'), 'utf8');
  const linhas = pagina.matchAll(/value="(\d+)" data-inicial="(\d+)" data-proposto="(\d+)"/g);
  return Array.from(linhas, ([, n, base, meta]) => ({n: +n, base: +base, meta: +meta}));
}

const equipe = exemplo('');
test('As duas páginas usam os mesmos cinco cargos e reproduzem o exemplo', () => {
  assert.equal(equipe.length, 5);
  assert.deepEqual(equipe, exemplo('en'));
  assert.deepEqual(calcular(equipe, 10000, 100), {
    pessoas: 21, inicial: 107000, final: 159000, aumento: 52000, porUnidade: 5.2,
    razaoInicial: 50000 / 1500, razaoFinal: 50000 / 3500
  });
});

test('A parcela incide sobre a diferença e o volume afeta só o rateio', () => {
  for (const parte of [0, 25, 50, 75, 100]) {
    const r = calcular(equipe, 20000, parte);
    assert.equal(r.aumento, 520 * parte);
    assert.equal(r.porUnidade, 520 * parte / 20000);
    assert.equal(r.razaoFinal, 50000 / (1500 + 20 * parte));
  }
});

test('Um único cargo ocupado tem razão 1, mesmo com outras funções previstas', () => {
  const r = calcular(equipe.map((c, i) => ({...c, n: i === 1 ? 2 : 0})), 1, 100);
  assert.equal(r.razaoInicial, 1);
  assert.equal(r.razaoFinal, 1);
  assert.equal(r.aumento, 5000);
});

test('Campos vazios, fracionários e fora dos limites não geram indicadores', () => {
  for (const n of [-1, 0.5, NaN, Infinity, 1000001]) {
    assert.equal(calcular([{...equipe[0], n}], 1, 100), null);
  }
  for (const volume of [NaN, 0, -1, 0.5, 1000000001]) {
    assert.equal(calcular(equipe, volume, 100), null);
  }
  assert.equal(calcular(equipe, 1, 120), null);
  assert.equal(calcular(equipe.map(c => ({...c, n: 0})), 1, 100), null);
});

test('O preço com salário digno é o mesmo nas duas edições e fecha com a conta', () => {
  const total = (atual, reajuste, extras) => atual * reajuste + extras;
  const alvo = [
    total(60, 4015 * 60 / 40 / 4050 * 1.1 - 1, 5.5),
    total(60, 9294701 / 7505000 * 1.1 - 1, 5.5)
  ].map(x => x.toFixed(2));
  assert.deepEqual(alvo, ['43.64', '27.24']);
  const pt = readFileSync(join(__dirname, '../dignitas-360x/index.html'), 'utf8');
  const en = readFileSync(join(__dirname, '../en/dignitas-360x/index.html'), 'utf8');
  for (const v of alvo) {
    assert.ok(pt.includes('<b>US$ ' + v.replace('.', ',') + '</b>'));
    assert.ok(en.includes('<b>US$' + v + '</b>'));
  }
});

test('Os impostos do iPhone no Brasil fecham com o preço de loja', () => {
  const p = 11999, icms = p * 0.2, ipi = p * 0.15 / 1.15;
  const total = icms + ipi + (p - icms - ipi) * 0.0925 + p * 0.35 * 0.16;
  const comSalario = p + 43.644444 * 5.6768 / (1 - total / p);
  const pt = readFileSync(join(__dirname, '../dignitas-360x/index.html'), 'utf8');
  for (const v of [total, p - total, comSalario]) {
    assert.ok(pt.includes('R$ ' + Math.round(v).toLocaleString('pt-BR')), String(v));
  }
});
