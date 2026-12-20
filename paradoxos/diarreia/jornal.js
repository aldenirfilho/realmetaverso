(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const numero = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 3});
  const parte = $('parte');
  function calcular() {
    const decimos = Math.round(parte.valueAsNumber * 10);
    const p = numero.format(decimos / 10);
    $('porcentagem').textContent = p + '%';
    parte.setAttribute('aria-valuetext', p + '%');
    document.querySelector('#conta h2').textContent = (decimos > 10 ? 'Quanto valem ' : 'Quanto vale ') + p + '%?';
    $('verba').textContent = 'US$ ' + numero.format(2887 * decimos / 1000) + ' bilhões';
    $('calculo').textContent = 'US$ 2.887 bilhões × ' + p + ' ÷ 100.';
  }
  parte.addEventListener('input', calcular);
  $('controle').hidden = false;
  calcular();

  const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const termo = $('termo'), lider = $('lider');
  const casos = [...document.querySelectorAll('.caso')];
  const textos = casos.map(c => normal(c.textContent));
  function filtrar() {
    const q = normal(termo.value);
    const ficha = q.match(/^(?:ficha\s*|p|#)?(\d{1,2})$/);
    let quantidade = 0;
    casos.forEach((c, i) => {
      const corresponde = ficha ? c.dataset.numeros.split(' ').includes(String(+ficha[1])) : textos[i].includes(q);
      c.hidden = !corresponde || (lider.value !== '' && c.dataset.nome !== lider.value);
      if (!c.hidden) quantidade++;
    });
    $('quantos').textContent = quantidade ? quantidade + ' de ' + casos.length + ' decisões' :
      'Nenhuma decisão encontrada. Tente outro termo ou limpe os filtros.';
  }
  function limpar() {
    termo.value = lider.value = '';
    filtrar();
  }
  document.querySelector('.filtros').hidden = false;
  termo.addEventListener('input', filtrar);
  lider.addEventListener('change', filtrar);
  $('limpar').addEventListener('click', () => { limpar(); termo.focus(); });
  filtrar();

  function abrirDestino() {
    const destino = $(location.hash.slice(1));
    if (!destino?.matches('details.caso, details.proposta-ia')) return;
    if (destino.hidden) limpar();
    destino.open = true;
    destino.querySelector('summary').focus({preventScroll: true});
    requestAnimationFrame(() => destino.scrollIntoView({block: 'start'}));
  }
  window.addEventListener('hashchange', abrirDestino);
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey) abrirDestino();
  });
  abrirDestino();

  let recolhidos = [];
  window.addEventListener('beforeprint', () => {
    recolhidos = [...document.querySelectorAll('.jornal details:not([open]):not([hidden])')];
    recolhidos.forEach(c => { c.open = true; });
  });
  window.addEventListener('afterprint', () => recolhidos.forEach(c => { c.open = false; }));
})();
