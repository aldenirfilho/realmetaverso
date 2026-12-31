/* Dignitas 360X · simulação local de salários-base mensais em reais. */
(function () {
  'use strict';

  function calcular(cargos, volume, parcela) {
    if (!Number.isInteger(volume) || volume < 1 || volume > 1e9 ||
        ![0, 25, 50, 75, 100].includes(parcela)) return null;
    let pessoas = 0, inicial = 0, final = 0;
    const antes = [], depois = [];
    for (const {n, base, meta} of cargos) {
      if (!Number.isInteger(n) || n < 0 || n > 1e6 ||
          !Number.isFinite(base) || !Number.isFinite(meta) || base <= 0 || meta < base) return null;
      if (n === 0) continue;
      const novo = base + (meta - base) * parcela / 100;
      pessoas += n;
      inicial += n * base;
      final += n * novo;
      antes.push(base);
      depois.push(novo);
    }
    if (!pessoas) return null;
    const razao = valores => Math.max(...valores) / Math.min(...valores);
    return {pessoas, inicial, final, aumento: final - inicial, porUnidade: (final - inicial) / volume,
            razaoInicial: razao(antes), razaoFinal: razao(depois)};
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = {calcular};
  if (typeof document === 'undefined') return;
  const painel = document.getElementById('calculo');
  if (!painel) return;
  const campos = Array.from(painel.querySelectorAll('input[data-inicial]'));
  const volume = document.getElementById('volume');
  const parcela = document.getElementById('parcela');
  const totais = document.getElementById('totais');
  const saidas = totais.querySelectorAll('strong');
  const erro = document.getElementById('erro-folha');
  const idioma = document.documentElement.lang === 'en' ? 'en-US' : 'pt-BR';
  const dinheiro = new Intl.NumberFormat(idioma, {style: 'currency', currency: 'BRL'});
  const razao = new Intl.NumberFormat(idioma, {minimumFractionDigits: 1, maximumFractionDigits: 1});

  function atualizar() {
    const cargos = campos.map(campo => ({
      n: campo.valueAsNumber,
      base: Number(campo.dataset.inicial),
      meta: Number(campo.dataset.proposto)
    }));
    const r = calcular(cargos, volume.valueAsNumber, Number(parcela.value));
    totais.hidden = !r;
    erro.hidden = Boolean(r);
    if (!r) return;
    const unitario = r.porUnidade > 0 && r.porUnidade < 0.01
      ? '< ' + dinheiro.format(0.01) : dinheiro.format(r.porUnidade);
    const valores = [
      r.pessoas.toLocaleString(idioma), dinheiro.format(r.inicial), dinheiro.format(r.final),
      dinheiro.format(r.aumento), razao.format(r.razaoInicial) + '× → ' + razao.format(r.razaoFinal) + '×',
      unitario
    ];
    saidas.forEach((el, i) => { el.textContent = valores[i]; });
  }

  painel.addEventListener('input', atualizar);
  painel.querySelector('button').addEventListener('click', () => {
    for (const campo of [...campos, volume]) campo.value = campo.defaultValue;
    parcela.selectedIndex = 0;
    atualizar();
  });
  atualizar();
  painel.hidden = false;
})();
