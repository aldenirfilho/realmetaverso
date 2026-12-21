(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const root = document.documentElement;
  const fonte = el('fonte');
  function definirFonte(ativa) {
    root.toggleAttribute('data-fonte', ativa);
    fonte.setAttribute('aria-pressed', String(ativa));
  }
  let preferencia = false;
  try { preferencia = localStorage.getItem('rmv-fonte') === '1'; } catch {}
  definirFonte(preferencia || new URLSearchParams(location.search).get('reading') === 'comfortable');
  fonte.hidden = false;
  fonte.addEventListener('click', () => {
    definirFonte(!root.hasAttribute('data-fonte'));
    try { localStorage.setItem('rmv-fonte', root.hasAttribute('data-fonte') ? '1' : '0'); } catch {}
  });

  const linhas = Array.from(el('mapa').tBodies[0].rows);
  const setor = el('setor');
  linhas.forEach(linha => setor.add(new Option(linha.cells[0].textContent)));
  function filtrar() {
    let visiveis = 0;
    for (const linha of linhas) {
      linha.hidden = !!setor.value && linha.cells[0].textContent !== setor.value;
      if (!linha.hidden) visiveis++;
    }
    el('contagem').textContent = visiveis + ' of ' + linhas.length + ' areas';
  }
  setor.addEventListener('change', filtrar);
  filtrar();
  el('filtros').hidden = false;

  const formulario = el('simulador');
  // Um passo mínimo de 5% em cada controle produz frações exatas de até 4 casas.
  const numero = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
  const horas = n => numero.format(n) + ' h';
  function calcular() {
    const economia = el('economia').valueAsNumber;
    const demanda = el('demanda').valueAsNumber;
    const ensino = el('ensino').valueAsNumber;
    el('pct-tempo').value = economia + '%';
    el('pct-demanda').value = (demanda > 0 ? '+' : '') + demanda + '%';
    el('pct-ensino').value = ensino + '%';

    const pedidos = 100 + demanda;
    const necessarias = pedidos * (100 - economia) / 100;
    const vagas = Math.max(0, 100 - necessarias);
    const mentoria = vagas * ensino / 100;
    el('pedidos').textContent = pedidos + ' orders per month';
    el('disponivel').textContent = necessarias > 100
      ? 'Shortfall of ' + horas(necessarias - 100)
      : horas(vagas) + (vagas === 1 ? ' free' : ' free');
    el('usadas').textContent = horas(necessarias);
    el('p-ensino').textContent = horas(mentoria);
    el('livres').textContent = horas(vagas - mentoria);
    el('producao').style.width = Math.min(100, necessarias) + '%';
    el('formacao').style.width = mentoria + '%';
    el('mensagem').textContent = necessarias > 100
      ? 'The orders exceed the 100 available hours. To teach, deadlines will have to be revisited or the team expanded.'
      : vagas === 0
        ? 'The orders take up all the hours. Time needs to be set aside in the schedule to train someone.'
        : mentoria === 0
          ? 'There is time available, but no hours were set aside for mentoring. Try raising the share for teaching.'
          : 'Joaquim can devote ' + horas(mentoria) + ' to the apprentice this month without delaying orders. The rest can fund another activity or shorten the workday.';
  }
  formulario.addEventListener('input', calcular);
  formulario.addEventListener('reset', () => queueMicrotask(calcular));
  formulario.addEventListener('submit', e => e.preventDefault());
  window.addEventListener('pageshow', () => { filtrar(); calcular(); });
  calcular();
  formulario.hidden = false;
})();
