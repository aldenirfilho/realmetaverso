/* Calculadora da Justiça Monetária 360X · Ato nº 99
   ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X
   Tudo roda no aparelho. Nada é enviado nem guardado. */
(function () {
  'use strict';
  const J = window.JusticaMonetaria, $ = id => document.getElementById(id);
  const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const R = v => real.format(v);
  const pct = (v, c = 0) => (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + '%';
  const mil = v => v.toLocaleString('pt-BR');
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const PILARES = {
    trabalho: ['🧑‍🔧', 'Trabalho digno', 'hora paga, jornada e segurança'],
    transparencia: ['🔎', 'Transparência', 'custos abertos a quem compra'],
    qualidade: ['🛠️', 'Qualidade', 'dura, tem garantia e conserto'],
    eficiencia: ['⚙️', 'Eficiência', 'sem desperdício'],
    ambiente: ['🌿', 'Ambiente', 'origem, descarte e reparo'],
    cadeia: ['🤝', 'Cadeia honrada', 'fornecedor pago certo e no prazo'],
    acesso: ['🧒', 'Cuidado com quem pode menos', 'preço social, sem explorar urgência'],
    legalidade: ['📜', 'Legalidade', 'nota, tributo e licença'],
    maestria: ['🎓', 'Maestria', 'técnica, formação e invenção'],
    beneficio: ['❤️', 'Benefício real', 'resultado para quem recebeu']
  };
  const NOTAS = [['', 'Pendente'], ['0', 'Não'], ['500', 'Em parte'], ['1000', 'Provado']];
  const VETOS = ['Trabalho escravo ou infantil', 'Fraude ou falsificação', 'Produto ou serviço ilegal', 'Coação de quem compra', 'Preço combinado entre concorrentes'];
  const VEREDITOS = {
    'INDIGNO PARA QUEM FAZ': ['🔴', 'Está abaixo do mínimo digno. Alguém paga a diferença com o próprio trabalho.'],
    GENEROSO: ['💚', 'Paga todo mundo e abre mão de parte do lucro.'],
    JUSTO: ['🟢', 'Fica a até 5% do preço justo e dentro do teto.'],
    'A CONQUISTAR': ['🟡', 'Cabe no teto, mas passa da honra já provada.'],
    'EXCEDENTE SEM MÉRITO': ['🟠', 'Passa do teto honrado deste ofício.'],
    'SEM SELO': ['⚫', 'Há um veto marcado. Nenhum preço torna isso digno.']
  };
  const EXEMPLOS = {
    marmita: { setor: 'alimento', custos: '9,50', horas: '0,15', fator: '1', faturaveis: '150', fixos: '1,20', dentro: '5', cobrado: '18', mercado: '16; 18; 20; 22', xp: [1000, 500, 1000, 500, 500, 1000, 500, 1000, 1000, 1000] },
    geladeira: { setor: 'servicos', custos: '180', horas: '3', fator: '1.5', fixos: '25', dentro: '5', cobrado: '450', mercado: '380; 450; 520', xp: [1000, 500, 1000, 500, 0, null, 500, 1000, 1000, 1000] },
    croche: { setor: 'arte', custos: '38', horas: '7', fator: '1.5', fixos: '4', dentro: '4', cobrado: '150', mercado: '140; 180; 260', xp: [1000, 1000, 1000, 500, 1000, 1000, null, 500, 1000, null] }
  };

  /* ---------- montagem ---------- */
  $('setor').innerHTML = Object.entries(J.SETORES).map(([k, s]) => `<option value="${k}">${s[0]}</option>`).join('');
  $('setor').value = 'servicos';
  $('pilares').innerHTML = J.PILARES.map(p => `<fieldset class="pilar"><legend>${PILARES[p][0]} ${PILARES[p][1]}<small>${PILARES[p][2]}</small></legend><div class="notas4">${NOTAS.map(n => `<label><input type="radio" name="xp-${p}" value="${n[0]}"${n[0] === '' ? ' checked' : ''}><span>${n[1]}</span></label>`).join('')}</div></fieldset>`).join('');
  $('vetos').innerHTML = VETOS.map(v => `<label class="marca-op"><input type="checkbox" value="${v}"><span>${v}</span></label>`).join('');

  const ler = (id, padrao) => {
    const campo = $(id), texto = campo.value.trim(), v = texto === '' ? padrao : J.numero(texto);
    const ruim = !Number.isFinite(v) || v < 0 || (id === 'dentro' && v >= 100) || (id === 'faturaveis' && v === 0);
    campo.setAttribute('aria-invalid', ruim ? 'true' : 'false');
    return ruim ? NaN : v;
  };
  const nomeDo = id => $(id).closest('label').querySelector('span').textContent.replace(/ \(.*\)/, '');

  function entrada() {
    const n = {}, ruins = [];
    for (const [id, p] of [['custos', 0], ['horas', 0], ['digno', 2773], ['categoria', 0], ['faturaveis', 120], ['encargos', 35], ['fixos', 0], ['reserva', 5], ['dentro', 0], ['fora', 0], ['cobrado', null]]) {
      if (p === null && $(id).value.trim() === '') { n[id] = null; $(id).setAttribute('aria-invalid', 'false'); continue; }
      n[id] = ler(id, p); if (Number.isNaN(n[id])) ruins.push(nomeDo(id));
    }
    const partes = $('mercado').value.split(/[;\n]/).map(t => t.trim()).filter(Boolean), precos = partes.map(J.numero);
    const ruim = precos.some(v => !(v > 0)); $('mercado').setAttribute('aria-invalid', String(ruim));
    if (ruim) ruins.push(nomeDo('mercado'));
    const xp = {};
    for (const p of J.PILARES) { const v = document.querySelector(`input[name="xp-${p}"]:checked`).value; xp[p] = v === '' ? null : Number(v); }
    const s = J.SETORES[$('setor').value];
    const valorHora = J.horaDigna({ dignoMes: n.digno, horasFaturaveis: n.faturaveis, fator: Number($('fator').value), pisoCategoria: n.categoria, encargos: n.encargos / 100 });
    return {
      ruins, n, setor: s[0],
      e: {
        custos: n.custos, horas: n.horas, valorHora, faixa: [s[1], s[2]], xp, fixos: n.fixos, reserva: n.reserva / 100, porDentro: n.dentro / 100,
        porFora: n.fora / 100, mercado: ruim ? [] : precos, vulneravel: $('vulneravel').checked, cobrado: n.cobrado,
        vetos: [...document.querySelectorAll('#vetos input:checked')].map(c => c.value)
      }
    };
  }

  /* ---------- a régua ---------- */
  function desenharRegua(r, cobrado) {
    const pontos = [r.minimoDigno, r.tetoHonrado, r.precoJusto];
    if (cobrado != null) pontos.push(cobrado);
    if (r.medianaMercado != null) pontos.push(r.medianaMercado);
    let a = Math.min(...pontos), b = Math.max(...pontos);
    const folga = (b - a) * 0.09 || 1; a -= folga; b += folga;
    const X0 = 8, X1 = 392, x = v => X0 + (v - a) / (b - a) * (X1 - X0);
    const meio = v => Math.max(44, Math.min(356, x(v)));
    let riscos = '';
    for (let i = 0; i <= 48; i++) { const g = X0 + i * (X1 - X0) / 48, h = i % 12 === 0 ? 15 : i % 6 === 0 ? 11 : 6; riscos += `M${g.toFixed(1)} 62v${h}`; }
    const pino = (v, cor, rotulo, y, topo) => `<g><path d="M${x(v).toFixed(1)} ${topo ? 62 : 92}l-6 ${topo ? -10 : 10}h12z" fill="${cor}"/><text x="${meio(v).toFixed(1)}" y="${y}" text-anchor="middle" fill="${cor}" font-size="13" font-weight="700">${rotulo}</text></g>`;
    let baixo = '', linhas = 0;
    if (r.medianaMercado != null) { baixo += pino(r.medianaMercado, 'var(--tinta2)', 'mercado', 117, false); linhas = 1; }
    if (cobrado != null) {
      const perto = r.medianaMercado != null && Math.abs(meio(r.medianaMercado) - meio(cobrado)) < 74;
      baixo += pino(cobrado, 'var(--ciano)', 'cobrado', perto ? 134 : 117, false); linhas = perto ? 2 : 1;
    }
    const alt = [96, 124, 140][linhas];
    const rotulo = `Régua do preço: mínimo digno ${R(r.minimoDigno)}, preço justo ${R(r.precoJusto)}, teto honrado ${R(r.tetoHonrado)}` + (cobrado != null ? `, cobrado ${R(cobrado)}` : '') + (r.medianaMercado != null ? `, mediana do mercado ${R(r.medianaMercado)}` : '');
    $('regua').innerHTML = `<svg viewBox="0 0 400 ${alt}" role="img" aria-label="${esc(rotulo)}" font-family="inherit">
<rect x="${X0 - 4}" y="62" width="${X1 - X0 + 8}" height="30" rx="4" fill="var(--painel)" stroke="var(--ouro)"/>
<rect x="${x(r.minimoDigno).toFixed(1)}" y="63" width="${Math.max(2, x(r.tetoHonrado) - x(r.minimoDigno)).toFixed(1)}" height="28" fill="var(--ouro)" opacity=".24"/>
<rect x="${x(r.minimoDigno).toFixed(1)}" y="63" width="${Math.max(2, x(r.precoJusto) - x(r.minimoDigno)).toFixed(1)}" height="28" fill="var(--ouro)" opacity=".5"/>
<path d="${riscos}" stroke="var(--tinta)" stroke-width="1" opacity=".55" fill="none"/>
<path d="M${x(r.minimoDigno).toFixed(1)} 62v30M${x(r.tetoHonrado).toFixed(1)} 62v30" stroke="var(--ouro2)" stroke-width="2"/>
${pino(r.precoJusto, 'var(--ouro2)', 'justo', 46, true)}${baixo}</svg>`;
  }

  /* ---------- o contraditor ---------- */
  function contraditor(e, r) {
    const q = [];
    const partes = [['o material', e.custos, 'custos'], ['o trabalho', r.trabalho, 'horas'], ['os custos fixos', e.fixos, 'fixos']].sort((a, b) => b[1] - a[1]);
    const [nome, valor, chave] = partes[0];
    if (valor > 0) {
      const outro = J.preco({ ...e, [chave]: e[chave] * 0.9 });
      q.push(`E se ${nome} estiver 10% acima do real? O preço justo cairia ${R(r.precoJusto - outro.precoJusto)}.`);
    }
    if (e.horas === 0) q.push('Ninguém trabalhou aqui? Conte também as horas do dono.');
    if (e.mercado.length < 3) q.push('O mercado ainda não foi comprovado. Procure três preços de algo igual de verdade.');
    else if (r.vsMercadoPct > 0.15) q.push(`O preço justo está ${pct(r.vsMercadoPct)} acima do mercado. Antes de cortar a hora de quem trabalha, procure qual custo destoa.`);
    else if (r.vsMercadoPct < -0.15) q.push(`O preço justo está ${pct(-r.vsMercadoPct)} abaixo do mercado. Falta algum custo na conta ou o mercado cobra ágio sem mérito?`);
    if (r.pendentes.length) q.push(`${r.pendentes.length === 1 ? 'Falta provar 1 pilar' : `Faltam provas de ${r.pendentes.length} pilares`}. Com tudo provado, o preço justo iria a ${R(r.seProvarTudo)}.`);
    if (e.cobrado != null && r.alertaUmQuinto) q.push('O lucro passa de um quinto do valor de referência, com comprador em necessidade. Vale ouvir o Procon ou um advogado.');
    return q.slice(0, 4);
  }

  let resumo = '';
  function calcular() {
    const { ruins, n, e, setor } = entrada();
    const fx = e.faixa;
    $('faixa-dica').textContent = `Lucro entre ${pct(fx[0])} e ${pct(fx[1])} depois de pagar todo mundo.`;
    $('hora-dica').textContent = Number.isFinite(e.valorHora) ? `Hora digna nesta conta: ${R(e.valorHora)}.` : '';
    const vazio = !(n.custos > 0 || n.horas > 0 || n.fixos > 0);
    const pronto = !ruins.length && !vazio;
    for (const id of ['regua', 'tres', 'detalhe']) $(id).hidden = !pronto;
    $('r-ver').hidden = true; $('barra').hidden = !pronto; $('copiado').textContent = '';
    if (!pronto) {
      $('r-preco').textContent = '—';
      $('r-nota').textContent = ruins.length ? `Confira: ${ruins.join(', ')}.` : 'Informe um custo ou as horas de trabalho.';
      return;
    }
    const r = J.preco(e), veto = e.vetos.length > 0;
    $('r-tit').textContent = veto ? 'Sem selo de preço justo' : 'Preço justo';
    $('r-preco').textContent = veto ? '—' : R(r.precoJusto);
    $('r-nota').textContent = veto ? e.vetos.join('; ') + '.' : `${setor} · lucro de ${pct(r.lucroPct, 1)}`;
    $('b-rot').textContent = veto ? 'Sem selo' : 'Preço justo'; $('b-preco').textContent = veto ? '' : R(r.precoJusto);
    for (const id of ['regua', 'tres', 'detalhe']) $(id).hidden = veto;
    if (e.cobrado != null || veto) {
      const v = VEREDITOS[r.veredito]; let extra = '';
      if (r.veredito === 'EXCEDENTE SEM MÉRITO') extra = ` O excedente é de ${R(r.excedenteRs)}.`;
      if (r.veredito === 'INDIGNO PARA QUEM FAZ') extra = ` Faltam ${R(r.minimoDigno - e.cobrado)}.`;
      $('r-ver').innerHTML = `<b>${v[0]} ${r.veredito.charAt(0) + r.veredito.slice(1).toLowerCase()}</b>${v[1]}${extra}`;
      $('r-ver').hidden = false;
    }
    if (veto) return;
    $('r-min').textContent = R(r.minimoDigno); $('r-teto').textContent = R(r.tetoHonrado); $('r-xp').textContent = `${mil(r.xp)} XP`;
    desenharRegua(r, e.cobrado);
    const linhas = [['Material e peças', e.custos], ['Trabalho digno', r.trabalho], ['Custos fixos', e.fixos], ['Reserva para garantia', r.reservaRs], [`Lucro honrado (${pct(r.lucroPct, 1)})`, r.lucroRs], ['Tributos e taxas', r.tributosRs]].filter(l => l[1] > 0.004);
    $('r-partes').innerHTML = linhas.map(l => `<tr><td>${l[0]}<span class="b" style="width:${(l[1] / r.precoJusto * 100).toFixed(1)}%"></span></td><td>${R(l[1])}</td></tr>`).join('') + `<tr class="total"><td>Preço justo</td><td>${R(r.precoJusto)}</td></tr>`;
    const perguntas = contraditor(e, r);
    $('r-contra').innerHTML = perguntas.map(t => `<li>${esc(t)}</li>`).join('');
    resumo = [`⚖️ Preço justo: ${R(r.precoJusto)} (${setor})`, `Mínimo digno ${R(r.minimoDigno)} · teto honrado ${R(r.tetoHonrado)}`, `Honra provada: ${mil(r.xp)} de 10.000 XP`, ...linhas.map(l => `• ${l[0]}: ${R(l[1])}`),
      ...(e.cobrado != null ? [`Preço cobrado ${R(e.cobrado)}: ${r.veredito.toLowerCase()}`] : []), 'Proposta educativa, com faixas ainda não calibradas.', 'Calculadora da Justiça Monetária 360X · Aldenir Rocha de Oliveira Filho · Projeto 360X', 'https://aldenirfilho.github.io/realmetaverso/justica-monetaria/calculadora/'].join('\n');
  }

  function preencher(x) {
    $('form').reset(); $('setor').value = x.setor;
    for (const id of ['custos', 'horas', 'faturaveis', 'fixos', 'dentro', 'cobrado', 'mercado', 'fator']) if (x[id] != null) $(id).value = x[id];
    J.PILARES.forEach((p, i) => { const v = x.xp[i]; document.querySelector(`input[name="xp-${p}"][value="${v == null ? '' : v}"]`).checked = true; });
    calcular();
  }

  $('form').addEventListener('input', calcular);
  $('form').addEventListener('change', calcular);
  $('form').addEventListener('submit', ev => ev.preventDefault());
  $('exemplos').addEventListener('click', ev => { const b = ev.target.closest('[data-ex]'); if (b) { preencher(EXEMPLOS[b.dataset.ex]); $('contas').scrollIntoView({ block: 'start' }); } });
  $('limpar').addEventListener('click', () => { $('form').reset(); $('setor').value = 'servicos'; calcular(); $('inicio').scrollIntoView(); });
  $('imprimir').addEventListener('click', () => window.print());
  $('copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(resumo); $('copiado').textContent = 'Resumo copiado.'; }
    catch (_) { $('copiado').textContent = 'O navegador não deixou copiar. Use Imprimir ou selecione a tabela.'; }
  });
  calcular();
})();
