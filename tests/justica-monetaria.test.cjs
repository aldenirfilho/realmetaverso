/* Ato nº 99 · a calculadora precisa dar o mesmo resultado do motor em Python do agente. */
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../justica-monetaria/motor.js');
const casos = require('./paridade/justica-monetaria.json');

const entrada = e => ({
  custos: e.custos, horas: e.horas, valorHora: e.valor_hora, faixa: e.faixa, xp: e.xp, fixos: e.fixos,
  reserva: e.reserva, porDentro: e.por_dentro, porFora: e.por_fora, mercado: e.mercado || [],
  vulneravel: e.vulneravel, cobrado: e.cobrado, vetos: e.vetos || []
});
const perto = (a, b, m) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${m}: ${a} ≠ ${b}`);

test('60 casos iguais aos do motor em Python', () => {
  casos.forEach((c, i) => {
    const r = M.preco(entrada(c.entrada)), s = c.saida;
    for (const [js, py] of [['trabalho', 'trabalho'], ['piso', 'piso'], ['lucroPct', 'lucro_pct'], ['lucroRs', 'lucro_rs'],
      ['minimoDigno', 'minimo_digno'], ['precoJusto', 'preco_justo'], ['seProvarTudo', 'se_provar_tudo'],
      ['tetoHonrado', 'teto_honrado'], ['excedenteRs', 'excedente_rs'], ['lucroEmbutidoPct', 'lucro_embutido_pct']]) perto(r[js], s[py], `caso ${i} ${js}`);
    if (s.mediana_mercado != null) perto(r.medianaMercado, s.mediana_mercado, `caso ${i} mediana`);
    assert.equal(r.veredito, s.veredito, `caso ${i}`);
    assert.equal(r.alertaUmQuinto, s.alerta_um_quinto, `caso ${i} alerta`);
    assert.deepEqual(r.pendentes, s.pendentes);
  });
});

test('as partes somam o preço justo', () => {
  for (const c of casos) {
    const e = entrada(c.entrada), r = M.preco(e);
    perto(e.custos + r.trabalho + e.fixos + r.reservaRs + r.lucroRs + r.tributosRs, r.precoJusto, 'soma');
  }
});

test('o XP não mexe no piso, não é negativo e não passa do teto', () => {
  const e = { custos: 100, horas: 2, valorHora: 30, faixa: [0.1, 0.25] };
  const nada = M.preco({ ...e, xp: {} }), tudo = M.preco({ ...e, xp: Object.fromEntries(M.PILARES.map(p => [p, 1000])) });
  assert.equal(nada.minimoDigno, tudo.minimoDigno);
  assert.ok(tudo.precoJusto > nada.precoJusto);
  perto(tudo.precoJusto, tudo.tetoHonrado, 'teto');
  assert.throws(() => M.honra({ trabalho: -500 }));
});

test('lê números no jeito brasileiro', () => {
  for (const [t, n] of [['1.234,56', 1234.56], ['1234,5', 1234.5], ['12.5', 12.5], ['1.234', 1234], ['R$ 2.773', 2773], ['5%', 5], ['0', 0]]) assert.equal(M.numero(t), n, t);
  for (const t of ['', 'abc', '1,2,3', '--5']) assert.ok(Number.isNaN(M.numero(t)), t);
});
