/* LIBERTAS 360X · dívida como percentual do PIB. Taxas em pontos percentuais. */
(function () {
  'use strict';

  function saldoParaMeta(divida, fator, anos, meta = 0) {
    // Soma geométrica sem divisão por fator − 1, inclusive para juros = crescimento.
    let soma = 0;
    let potencia = 1;
    for (let ano = 0; ano < anos; ano++) {
      soma += potencia;
      potencia *= fator;
    }
    return (divida * potencia - meta) / soma;
  }

  function serie(divida, fator, saldo, anos) {
    const pontos = [divida];
    while (pontos.length <= anos) {
      const valor = pontos[pontos.length - 1] * fator - saldo;
      pontos.push(valor < 1e-9 ? 0 : valor);
    }
    return pontos;
  }

  function calcular(divida, juros, crescimento, saldo, anos) {
    const fator = (100 + juros) / (100 + crescimento);
    const meta = saldoParaMeta(divida, fator, anos);
    return {
      estavel: divida * (fator - 1), meta,
      minimo: Math.ceil(meta * 100 - 1e-9) / 100,
      periodos: [10, 20, 30, 50].map(n => saldoParaMeta(divida, fator, n)),
      atual: serie(divida, fator, saldo, anos),
      alvo: serie(divida, fator, meta, anos)
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {calcular};
    return;
  }
  const raiz = document.getElementById('simulador');
  if (!raiz) return;
  const en = document.documentElement.lang.startsWith('en');
  const t = (pt, ing) => en ? ing : pt;
  const porId = id => raiz.querySelector('#' + id);
  const escrever = (id, texto) => { porId(id).textContent = texto; };
  const fmt = (n, casas = 2) => (Math.abs(n) < 1e-9 ? 0 : n).toLocaleString(t('pt-BR', 'en-US'), {
    minimumFractionDigits: casas, maximumFractionDigits: casas
  });
  const campos = ['divida', 'juros', 'crescimento', 'saldo', 'prazo'].map(porId);
  const ler = () => campos.map(c => Number(c.value));

  function grafico(atual, alvo, anos) {
    const svg = porId('curvas');
    const estreito = svg.clientWidth < 445;
    const largura = estreito ? 356 : 640;
    const altura = estreito ? 220 : 265;
    const max = Math.max(1, ...atual, ...alvo);
    const passo = Math.pow(10, Math.floor(Math.log10(max / 4)));
    const teto = Math.ceil(max / (4 * passo)) * 4 * passo;
    const x = i => 65 + (largura - 87) * i / anos;
    const y = v => altura - 34 - (altura - 55) * v / teto;
    const svgNS = 'http://www.w3.org/2000/svg';
    const criar = (tag, attrs, texto) => {
      const p = document.createElementNS(svgNS, tag);
      for (const [chave, valor] of Object.entries(attrs)) p.setAttribute(chave, valor);
      if (texto !== undefined) p.textContent = texto;
      svg.appendChild(p);
    };
    svg.setAttribute('viewBox', '0 0 ' + largura + ' ' + altura);
    svg.replaceChildren();
    for (let i = 0; i <= 4; i++) {
      const valor = i * teto / 4;
      const ano = Math.round(i * anos / 4);
      criar('line', {x1:x(0), x2:x(anos), y1:y(valor), y2:y(valor), stroke:'var(--linha2)'});
      criar('text', {x:55, y:y(valor)+5, 'text-anchor':'end'}, fmt(valor, teto < 4 ? 1 : 0) + '%');
      criar('text', {x:x(ano), y:altura-8, 'text-anchor':'middle'}, ano);
    }
    for (const [serie, cor, traco] of [[atual, 'var(--ciano)', 'none'], [alvo, 'var(--ouro)', '7 5']]) {
      criar('polyline', {points:serie.map((v,i) => x(i)+','+y(v)).join(' '),
        fill:'none',stroke:cor,'stroke-width':3,'stroke-dasharray':traco,'stroke-linejoin':'round'});
      criar('circle', {cx:x(anos), cy:y(serie[anos]), r:4, fill:cor});
    }
  }

  function atualizar() {
    const [d,r,g,s,n] = ler();
    const {estavel, meta, minimo, periodos, atual, alvo} = calcular(d,r,g,s,n);
    for (const c of campos) {
      const anos = c.id === 'prazo';
      const valor = anos ? c.value + t(' anos',' years') : fmt(Number(c.value), c.id === 'saldo' ? 2 : 1) + '%';
      escrever('v-' + c.id, valor);
      c.setAttribute('aria-valuetext', valor);
    }
    escrever('estavel', fmt(estavel)+'%');
    escrever('meta', fmt(meta)+'%');
    escrever('final', fmt(atual[n])+'%');
    escrever('ao-fim', t('Dívida no ano ', 'Debt in year ')+n);
    escrever('aplicar', t('Usar ', 'Apply ')+fmt(minimo)+t('% para quitar', '% to repay'));
    let frase;
    if (atual[n] === 0) {
      const ano = atual.indexOf(0);
      frase = t('O saldo escolhido quita a dívida no ano ', 'Your balance pays off the debt in year ')+ano+'.';
    } else if (Math.abs(estavel-s)<1e-9) {
      frase = t('A dívida mantém o mesmo peso no PIB.', 'Debt stays at the same share of GDP.');
    } else {
      const delta = atual[n] - d;
      frase = (delta > 0 ? t('A dívida sobe ', 'Debt rises by ') : t('A dívida cai ', 'Debt falls by ')) +
        fmt(Math.abs(delta)) + t(' pontos percentuais do PIB no período.', ' percentage points of GDP over the period.');
    }
    if (estavel < 0) frase += t(' O saldo negativo para estabilizar indica um déficit.', ' A negative stabilizing balance means a deficit.');
    escrever('leitura',frase);
    grafico(atual, alvo, n);
    porId('curvas').setAttribute('aria-label', t('Dívida em % do PIB. ', 'Debt as a share of GDP. ')+frase);
    periodos.forEach((v,i) => escrever('p'+[10,20,30,50][i],fmt(v)+'%'));
    const linhas = porId('trajeto');
    linhas.replaceChildren();
    atual.forEach((valor,i) => {
      const linha = linhas.insertRow();
      for (const item of [i, fmt(valor)+'%', fmt(alvo[i])+'%']) linha.insertCell().textContent=item;
    });
  }

  campos.forEach(c => c.addEventListener('input', atualizar));
  porId('restaurar').addEventListener('click', () => {
    porId('saldo').max = '15';
    campos.forEach(c => { c.value = c.defaultValue; });
    atualizar();
  });
  porId('aplicar').addEventListener('click', () => {
    const {minimo} = calcular(...ler());
    const saldo = porId('saldo');
    saldo.max = String(Math.max(15, Math.ceil(minimo)));
    saldo.value = String(minimo);
    atualizar();
  });
  porId('alternativo').addEventListener('click', () => {
    porId('juros').value = '4';
    porId('crescimento').value = '3';
    atualizar();
  });
  porId('neutro').addEventListener('click', () => { porId('saldo').value = '0'; atualizar(); });
  window.addEventListener('resize', () => {
    const {atual, alvo} = calcular(...ler());
    grafico(atual, alvo, atual.length - 1);
  });
  atualizar();
  raiz.classList.add('pronto');
})();
