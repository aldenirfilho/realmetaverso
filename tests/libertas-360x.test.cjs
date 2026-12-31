'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {calcular} = require('../libertas-360x/simulador.js');

function perto(obtido, esperado) {
  assert.ok(Math.abs(obtido - esperado) < 1e-8, `${obtido} ≠ ${esperado}`);
}

test('O exemplo separa o saldo escolhido, a estabilização e a quitação', () => {
  const r = calcular(83.6, 5, 2, 3, 30);
  perto(r.estavel, 2.4588235294);
  perto(r.meta, 4.2328427122);
  perto(r.atual[1], 83.0588235294);
  perto(r.atual[30], 58.0972583273);
  assert.deepEqual(r.periodos.map(x => x.toFixed(2)), ['9.77', '5.59', '4.23', '3.21']);
  assert.equal(r.alvo[30], 0);
  perto(calcular(83.6, 5, 2, r.estavel, 30).atual[30], 83.6);
  perto(calcular(83.6, 5, 2, 0, 30).atual[30], 199.4711523826);
  perto(calcular(83.6, 4, 3, 3, 30).atual[30], 7.8122185229);
});

test('O mínimo aplicável arredonda para cima sem acrescentar centésimos desnecessários', () => {
  const {minimo} = calcular(83.6, 5, 2, 3, 30);
  assert.equal(minimo, 4.24);
  perto(calcular(83.6, 5, 2, 4.23, 30).atual[30], 0.1339617646);
  assert.equal(calcular(83.6, 5, 2, minimo, 30).atual[30], 0);
  assert.equal(calcular(83.6, 3, 3, 0, 20).minimo, 4.18);
  assert.equal(calcular(83.6, 5, 2, 0, 5).minimo, 18.23);
});

test('Juros iguais ao crescimento e quitação antecipada não produzem dívida negativa', () => {
  const r = calcular(83.6, 3, 3, 3, 30);
  assert.equal(r.estavel, 0);
  perto(r.meta, 83.6 / 30);
  assert.equal(r.atual.indexOf(0), 28);
  assert.deepEqual(r.atual.slice(28), [0, 0, 0]);
  const forte = calcular(83.6, 0, 6, 10, 50);
  assert.ok(forte.estavel < 0);
  assert.equal(forte.atual.indexOf(0), 7);
});

test('Em cenários de estresse, a meta quita no prazo e o mínimo é suficiente', () => {
  for (const d of [10, 83.6, 200]) {
    for (const [r, g] of [[10, -1], [5, 4.9], [2, 2], [0, 6]]) {
      for (const n of [5, 10, 30, 50]) {
        const {atual, alvo, meta, minimo} = calcular(d, r, g, -2, n);
        for (const serie of [atual, alvo]) {
          assert.equal(serie.length, n + 1);
          assert.equal(serie[0], d);
          assert.ok(serie.every(x => Number.isFinite(x) && x >= 0));
        }
        assert.ok(alvo[n - 1] > 0);
        assert.equal(alvo[n], 0);
        assert.ok(minimo >= meta - 1e-9 && minimo < meta + 0.01);
        assert.equal(calcular(d, r, g, minimo, n).atual[n], 0);
        assert.ok(calcular(d, r, g, minimo - 0.01, n).atual[n] > 0);
      }
    }
  }
});

function pagina(idioma) {
  return readFileSync(join(__dirname, '..', idioma, 'libertas-360x/index.html'), 'utf8');
}

function secao(html, id) {
  const trecho = html.split(`id="${id}"`);
  assert.equal(trecho.length, 2, `A seção ${id} deve ser única`);
  return trecho[1].split('</section>')[0];
}

function texto(html) {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

test('A página em português preserva o axioma e os sete corolários aprovados na ordem original', () => {
  const pt = pagina('');
  const axioma = 'Nenhuma geração deveria comprometer irresponsavelmente o fruto do trabalho das gerações futuras. Toda dívida pública deve possuir finalidade legítima, transparência, capacidade sustentável de pagamento e compromisso com a dignidade humana.';
  assert.ok(texto(secao(pt, 'axioma')).includes(axioma));
  const itens = secao(pt, 'corolarios').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g);
  assert.deepEqual(Array.from(itens, m => texto(m[1])), [
    'O dinheiro deve servir à humanidade.',
    'O crédito deve favorecer o desenvolvimento humano.',
    'Os juros devem preservar o equilíbrio entre credores e devedores.',
    'A responsabilidade fiscal deve proteger os mais vulneráveis.',
    'O endividamento deve possuir finalidade pública demonstrável.',
    'A prosperidade de uma geração deve preservar as oportunidades das seguintes.',
    'A riqueza de uma nação deve ser avaliada também pela qualidade de vida de seu povo.'
  ]);
});

test('As duas páginas têm as quatro seções, sete corolários e o mesmo simulador', () => {
  for (const idioma of ['', 'en']) {
    const html = pagina(idioma);
    for (const id of ['axioma', 'pilares', 'corolarios', 'simulador']) secao(html, id);
    assert.equal((secao(html, 'corolarios').match(/<li\b/g) || []).length, 7);
    const sim = secao(html, 'simulador');
    for (const id of ['divida', 'juros', 'crescimento', 'saldo', 'prazo', 'curvas',
      'restaurar', 'aplicar', 'alternativo', 'neutro', 'trajeto']) {
      assert.ok(sim.includes(`id="${id}"`), `Falta o elemento ${id} em ${idioma || 'pt'}`);
    }
    assert.match(html, /<script\b[^>]*src="[^"]*simulador\.js[^"]*"/);
  }
});
