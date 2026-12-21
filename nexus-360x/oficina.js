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
    el('contagem').textContent = visiveis + ' de ' + linhas.length + ' áreas';
  }
  setor.addEventListener('change', filtrar);
  filtrar();
  el('filtros').hidden = false;

  const formulario = el('simulador');
  // Um passo mínimo de 5% em cada controle produz frações exatas de até 4 casas.
  const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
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
    el('pedidos').textContent = pedidos + ' pedidos por mês';
    el('disponivel').textContent = necessarias > 100
      ? 'Déficit de ' + horas(necessarias - 100)
      : horas(vagas) + (vagas === 1 ? ' livre' : ' livres');
    el('usadas').textContent = horas(necessarias);
    el('p-ensino').textContent = horas(mentoria);
    el('livres').textContent = horas(vagas - mentoria);
    el('producao').style.width = Math.min(100, necessarias) + '%';
    el('formacao').style.width = mentoria + '%';
    el('mensagem').textContent = necessarias > 100
      ? 'Os pedidos ultrapassam as 100 horas disponíveis. Para ensinar, será preciso rever os prazos ou ampliar a equipe.'
      : vagas === 0
        ? 'Os pedidos ocupam todas as horas. É preciso reservar tempo na agenda para formar alguém.'
        : mentoria === 0
          ? 'Há tempo disponível, mas nenhuma hora foi destinada à mentoria. Experimente aumentar a parcela para ensino.'
          : 'Joaquim pode dedicar ' + horas(mentoria) + ' ao aprendiz neste mês sem adiar pedidos. O restante pode financiar outra atividade ou reduzir a jornada.';
  }
  formulario.addEventListener('input', calcular);
  formulario.addEventListener('reset', () => queueMicrotask(calcular));
  formulario.addEventListener('submit', e => e.preventDefault());
  window.addEventListener('pageshow', () => { filtrar(); calcular(); });
  calcular();
  formulario.hidden = false;
})();
