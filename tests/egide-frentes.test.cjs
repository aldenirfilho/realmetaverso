const test = require('node:test'), assert = require('node:assert/strict');
const { pausa, validade } = require('../egide-360x/frentes.js');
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
