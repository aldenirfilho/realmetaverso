const test = require('node:test');
const assert = require('node:assert/strict');
const { conferir } = require('../egide/egide.js');

const casos = {
  'https://aldenirfilho.github.io/realmetaverso/': 'reconhecido',
  'aldenirfilho.github.io': 'reconhecido',
  'https://GitHub.com/AldenirFilho/realmetaverso': 'reconhecido',
  'https://blog.aldenirmed.chatgpt.site/': 'temporario',
  'https://aldenirfilho.github.io.golpe.com/': 'desconhecido',
  'https://golpe.com/aldenirfilho.github.io': 'desconhecido',
  'https://aldenirfi1ho.github.io/': 'desconhecido',
  'https://aldenirfіlho.github.io/': 'desconhecido', // "і" cirílico
  'https://github.com/aldenirfilho2/x': 'desconhecido',
  'https://github.com/': 'desconhecido',
  'https://xaldenirmed.chatgpt.site/': 'desconhecido',
  'https://aldenirfilho.github.io@golpe.com/': 'inseguro',
  'http://aldenirfilho.github.io/': 'inseguro',
  'javascript://aldenirfilho.github.io/': 'inseguro',
  '': 'invalido', 'oi tudo bem': 'invalido', golpe: 'invalido',
};
for (const [endereco, esperado] of Object.entries(casos)) {
  test(`${endereco || '(vazio)'} → ${esperado}`, () => assert.equal(conferir(endereco), esperado));
}

const { pausa, validade } = require('../egide/salas.js');
test('pausa: segredo ou três gatilhos pedem uma noite', () => {
  assert.equal(pausa(['segredo'], false), 'amanha');
  assert.equal(pausa(['medo', 'pressa', 'afeto'], false), 'amanha');
  assert.equal(pausa(['medo'], false), 'pausa');
  assert.equal(pausa([], true), 'pausa');
  assert.equal(pausa([], false), 'seguir');
});
test('validade: sem data não há validade; fim de mês e vencimento', () => {
  assert.equal(validade(null, 6, '2027-01-01').estado, 'sem');
  assert.equal(validade('2030-01-01', 6, '2027-01-01').estado, 'sem');
  assert.deepEqual(validade('2026-08-31', 6, '2027-02-28'), { estado: 'valida', ate: '2027-02-28' });
  assert.equal(validade('2026-08-31', 6, '2027-03-01').estado, 'vencida');
});
const lab = require('../egide/laboratorio.js');
test('laboratório: CUSUM de Poisson e falso sinal publicados', () => {
  const a = lab.avaliar('mudanca', 15, 5);
  assert.equal(a.first, 14);
  // média 10 que dobra: cada mês soma 20·ln2 − 10
  assert.ok(Math.abs(a.det.curve[1] - 2 * (20 * Math.LN2 - 10)) < 1e-9);
  assert.equal((100 * lab.estudo()[0][5].prop).toFixed(2), '1.72');
});
test('laboratório: volume, canal e mudança de regra não viram alerta', () => {
  for (const k of ['volume', 'mix']) assert.equal(lab.avaliar(k, 18, 5).first, null);
  for (const k of ['revisao', 'lacuna', 'unidades']) assert.ok(lab.avaliar(k, 18, 5).block);
  assert.throws(() => lab.avaliar('mudanca', 99, 5));
});
