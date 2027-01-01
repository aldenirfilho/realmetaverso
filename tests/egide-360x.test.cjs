const test = require('node:test');
const assert = require('node:assert/strict');
const { conferir } = require('../egide-360x/egide.js');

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
