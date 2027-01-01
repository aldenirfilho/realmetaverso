/* ÉGIDE 360X · Leitura descritiva das consultas, sem tráfego de rede. */
(function () {
  'use strict';
  const id = key => document.getElementById(key);
  const n = (tag, text, css, key) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (css) node.className = css;
    if (key) node.id = key;
    return node;
  };
  const label = month => new Intl.DateTimeFormat('pt-BR', {month: 'long', year: 'numeric', timeZone: 'UTC'})
    .format(new Date(month + '-01T00:00:00Z'));
  const pct = (x, total) => total ? (x / total).toLocaleString('pt-BR', {
    style: 'percent', maximumFractionDigits: 1, minimumFractionDigits: 1
  }) : 'Sem dados';
  const ratio = (x, total) => total ? `${x} / ${total}` : 'Sem tentativas';
  const phase = r => r.closed ? 'Mês encerrado' : 'Prévia do mês';
  const action = (name, key, click) => {
    const b = n('button', name, '', key);
    b.type = 'button';
    b.addEventListener('click', click);
    return b;
  };

  function table(key, title, headings, rows) {
    const area = n('div', null, 'sr-scroll');
    area.setAttribute('role', 'region');
    area.setAttribute('aria-label', title);
    area.tabIndex = 0;
    const tbl = n('table', null, 'sr-table', key);
    tbl.createCaption().textContent = title;
    const tr = tbl.createTHead().insertRow();
    for (const heading of headings) {
      const th = n('th', heading);
      th.scope = 'col';
      tr.append(th);
    }
    const tbody = tbl.createTBody();
    for (const values of rows) {
      const row = tbody.insertRow();
      values.forEach((val, i) => {
        const cell = n(i ? 'td' : 'th');
        if (!i) cell.scope = 'row';
        cell.append(val);
        row.append(cell);
      });
    }
    area.append(tbl);
    return area;
  }

  function daily(month, expected, doc) {
    return Array.from({length: expected}, (_, i) => {
      const stamp = month + '-' + String(i + 1).padStart(2, '0');
      const bits = doc.history[stamp] || '';
      const ok = bits.split('1').length - 1;
      const failed = bits.split('0').length - 1;
      return {stamp, bits, day: i + 1, ok, failed, total: ok + failed};
    });
  }

  function chart(month, days) {
    const figure = n('figure', null, 'sr-chart');
    const title = 'Disponibilidade diária em ' + label(month);
    figure.append(n('figcaption', title));
    const canvas = n('div', null, 'sr-canvas');
    const make = (tag, attrs = {}, text) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      if (text != null) node.textContent = text;
      return node;
    };
    const slots = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
    const svg = make('svg', {
      id: 'serie-grafico', role: 'img', 'aria-labelledby': 'serie-eixo serie-descricao',
      viewBox: `0 0 ${slots * 10} 100`, preserveAspectRatio: 'none'
    });
    const observed = days.filter(d => d.total);
    const desc = `${observed.length} de ${days.length} dias com observação. Consulte os valores na tabela diária.`;
    svg.append(make('title', {id: 'serie-eixo'}, title), make('desc', {id: 'serie-descricao'}, desc));
    const pattern = make('pattern', {id: 'serie-tracos', width: 5, height: 6, patternUnits: 'userSpaceOnUse'});
    pattern.append(make('path', {d: 'M0 6 L5 0', stroke: '#697c8a', 'stroke-width': 1.5}));
    const defs = make('defs');
    defs.append(pattern);
    svg.append(defs);
    [0, 50, 100].forEach(y => svg.append(make('line', {x1: 0, x2: slots * 10, y1: y, y2: y, stroke: '#c8dadb'})));
    for (const {day, ok, total} of days) {
      const x = (day - 1) * 10 + 1;
      const h = total ? 100 * ok / total : 0;
      const group = make('g');
      group.append(make('title', {}, `Dia ${day} · ${ratio(ok, total)} · ${pct(ok, total)}`));
      group.append(make('rect', {x, y: 0, width: 8, height: 100 - h, fill: total ? '#b6511e' : 'url(#serie-tracos)'}));
      if (h) group.append(make('rect', {x, y: 100 - h, width: 8, height: h, fill: '#08756a'}));
      svg.append(group);
    }
    const yLabels = n('div', null, 'sr-y');
    ['100%', '50%', '0%'].forEach(t => yLabels.append(n('span', t)));
    const xLabels = n('div', null, 'sr-x');
    xLabels.style.gridTemplateColumns = `repeat(${slots}, 1fr)`;
    for (const day of [1, 8, 15, 22, slots]) {
      const tick = n('span', day);
      tick.style.gridColumn = day;
      xLabels.append(tick);
    }
    canvas.append(yLabels, svg, xLabels);
    const legend = n('div', null, 'sr-legend');
    legend.append(n('span', 'Leitura válida', 'sr-hit'), n('span', 'Falha', 'sr-miss'), n('span', 'Sem observação', 'sr-gap'));
    figure.append(canvas, legend, n('p', `Dia do mês em UTC. ${days.length < slots ? 'O espaço em branco após o corte corresponde aos dias ainda fora da prévia.' : ''}`, 'small'));
    return figure;
  }

  function download(filename, text, mime) {
    const uri = URL.createObjectURL(new Blob([text], {type: `${mime};charset=utf-8`}));
    const link = n('a');
    link.href = uri;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(uri), 30000);
  }
  function csv(filename, rows) {
    const quote = val => `"${String(val).replaceAll('"', '""')}"`;
    download(filename, '\ufeff' + rows.map(row => row.map(quote).join(';')).join('\r\n') + '\r\n', 'text/csv');
  }

  // A data de referência é a do boletim técnico. A inferência pode terminar no dia seguinte.
  function reviewDay(day, doc, record) {
    const data = record?.data;
    const none = (state, text) => ({state, text, bits: '', valid: 0});
    if (!data) return none('indisponivel', 'Sem dados');
    if (day < data.start) return none('antes_do_inicio', 'Antes do início');
    const today = doc.utc.slice(0, 10);
    const bits = data.days[day];
    if (day === today && (!bits || data.latest.bulletin !== doc.utc)) {
      return none('pendente', 'Pendente');
    }
    if (!bits) return none('sem_registro', 'Sem registro');
    const valid = bits.split('1').length - 1;
    return {state: 'registrado', bits, valid, text: ratio(valid, 10)};
  }

  function reviewMonth(month, doc, record) {
    if (!record?.data) {
      const message = window.egideIA?.statusText[record?.state] || 'Sem registro de IA disponível nesta edição.';
      return {text: message, cell: 'Sem dados', csv: ['indisponivel', '', '', '', '', '', '', '']};
    }
    const counts = {registered: 0, missed: 0, pending: 0, valid: 0};
    const agents = record.data.order.map(() => 0);
    for (const {stamp} of daily(month, doc.reports[month].expected, doc)) {
      const item = reviewDay(stamp, doc, record);
      if (item.state === 'pendente') counts.pending++;
      if (item.state === 'sem_registro') counts.missed++;
      if (!item.bits) continue;
      counts.registered++;
      counts.valid += item.valid;
      item.bits.split('').forEach((bit, i) => { agents[i] += Number(bit); });
    }
    const {registered, valid, missed, pending} = counts;
    const eligible = registered + missed + pending;
    const total = registered * 10;
    if (!eligible) {
      return {text: 'Este período precede o início das revisões de IA.', cell: 'Antes do início',
        csv: ['antes_do_inicio', 0, 0, 0, 0, '', '', '']};
    }
    const result = total ? `Respostas válidas nas rodadas registradas · ${valid} de ${total} (${pct(valid, total)}). Falhas · ${total - valid}.`
      : 'Sem rodada de IA confirmada para o período.';
    const detail = `Dias com registro no período ativo · ${registered} de ${eligible}. Sem registro · ${missed}. Pendentes · ${pending}.`;
    const delayed = Date.now() - Date.parse(record.data.latest.utc) > 36 * 3600000;
    const text = `${result} ${detail}` + (delayed ? ' Último registro de IA com mais de 36 horas.' : '');
    return {text, cell: total ? ratio(valid, total) : (pending ? 'Pendente' : 'Sem registro'),
      csv: [delayed ? 'atrasado' : pending ? 'pendente' : 'disponivel', eligible, registered, missed, pending,
        total ? valid : '', total ? total - valid : '', total || ''], registered, agents};
  }

  function report(month, doc, files, stamp, record, review) {
    const r = doc.reports[month];
    const valid = pct(r.ok, r.attempts);
    const missed = r.attempts - r.ok;
    const gap = r.expected - r.days;
    const active = doc.order.filter(key => r.bySource[key]?.[1]);
    const kinds = active.filter(key => files[key][4]).length;
    const compare = r.comparable ? 'O painel incluiu todas as fontes em todos os dias observados.' :
      'Há dias sem coleta ou sem o conjunto atual de fontes. Evite comparar os totais brutos com outros meses.';
    const scope = r.closed ? '' : ' A prévia pode mudar até o encerramento do mês em UTC.';
    const results = r.attempts
      ? `Houve ${r.ok} leituras válidas em ${r.attempts} tentativas (${valid}) e ${missed} falhas. O painel incluiu ${kinds} listas RSS e ${active.length - kinds} guias.`
      : 'Sem tentativas registradas. A disponibilidade não pôde ser calculada.';
    const conclusion = !r.attempts ? 'É preciso restabelecer a coleta antes de avaliar as fontes.' :
      (missed ? 'Houve falhas. Confira os dias e as fontes afetadas antes de interpretar o conteúdo recuperado.' :
        'Todas as tentativas registradas retornaram uma leitura válida.') +
      (gap ? ' A disponibilidade nos dias sem observação é desconhecida.' : '') +
      (!r.closed ? ' Aguarde o fechamento para descrever o mês completo.' : '');
    const sections = [
      ['Objetivo', 'Medir com que frequência o observatório conseguiu consultar e validar as fontes institucionais do Brasil e do exterior.'],
      ['Método', 'Estudo descritivo da disponibilidade técnica. Cada fonte ativa contribui com no máximo uma tentativa por dia UTC, na última rodada registrada. A validação verifica acesso, formato e critérios definidos para cada fonte. Divide-se o número de leituras válidas pelas tentativas registradas. Uma fonte fora do painel ou um dia sem rodada não entra nesse cálculo.'],
      ['Resultados', `${results} Cobertura até o corte de ${r.days} de ${r.expected} ${r.expected===1?"dia previsto":"dias previstos"}. Brasil · ${ratio(...r.br)} (${pct(...r.br)}). Exterior · ${ratio(...r.world)} (${pct(...r.world)}).`],
      ['Limitações', `${compare}${scope} Consultas repetidas à mesma instituição são dependentes. Uma leitura válida pode trazer o mesmo guia de dias anteriores. Uma falha pode ocorrer na rede, no formato ou no acesso à fonte. Estes dados não estimam crimes nem vítimas.`],
      ['Conclusão', conclusion]
    ];
    const heading = 'Relatório científico mensal · ' + label(month);
    const note = 'Análise automática de disponibilidade técnica. Revisão humana pendente.';
    const fragment = document.createDocumentFragment();
    fragment.append(n('div', 'ÉGIDE 360X / Realmetaverso · ' + phase(r), 'tag'),
      n('h2', heading, '', 'serie-rel-titulo'), n('p', stamp, 'small'), n('p', note, 'small'));
    const markdown = ['# ÉGIDE 360X · ' + heading, phase(r) + ' · ' + stamp, note];
    for (const [title, text] of sections) {
      fragment.append(n('h3', title), n('p', text));
      markdown.push('## ' + title, text);
    }
    const aiTitle = 'Cobertura das revisões de IA';
    const noteIA = (record?.data ? 'Modelo ' + record.data.model + '. ' : '') +
      'Cada rodada reúne dez perfis. A validação confere o formato da resposta. A qualidade requer revisão humana.';
    fragment.append(n('h3', aiTitle), n('p', review.text + ' ' + noteIA, '', 'serie-ia-relatorio'));
    markdown.push('## ' + aiTitle, review.text, noteIA);
    if (review.registered) {
      const perAgent = record.data.order.map((key, i) =>
        '| ' + record.catalog[key].name + ' | ' + review.agents[i] + ' | ' + (review.registered - review.agents[i]) + ' |');
      markdown.push(['| Perfil de IA | Válidas | Falhas |', '| --- | ---: | ---: |', ...perAgent].join('\n'));
    }
    const sourceTitle = 'Fontes institucionais e leituras do mês';
    const headers = ['Fonte', 'País ou região', 'Válidas / tentativas', 'Falhas', 'Disponibilidade'];
    const rows = [];
    const mdTable = ['| ' + headers.join(' | ') + ' |', '| --- | --- | ---: | ---: | ---: |'];
    for (const key of doc.order) {
      const [name, country, , url] = files[key];
      const [ok, total] = r.bySource[key] || [0, 0];
      const link = n('a', name);
      link.href = url;
      link.rel = 'noreferrer noopener';
      const values = [country, ratio(ok, total), total ? String(total - ok) : '—', pct(ok, total)];
      rows.push([link, ...values]);
      mdTable.push(`| [${name}](${url}) | ${values.join(' | ')} |`);
    }
    const keyText = 'A data do boletim indica a consulta. Uma fonte sem tentativas pode ter entrado no painel mais tarde.';
    fragment.append(table('serie-fontes', sourceTitle, headers, rows), n('p', keyText, 'small'));
    markdown.push('## ' + sourceTitle, mdTable.join('\n'), keyText, '## Reprodutibilidade',
      '[Método e código](https://github.com/aldenirfilho/realmetaverso/blob/main/docs/EGIDE.md) · ' +
      '[Histórico](https://aldenirfilho.github.io/realmetaverso/egide/#historico)',
      'Matriz diária na ordem da tabela. 1 indica leitura válida, 0 indica falha e o traço indica fonte fora do painel. Dias sem rodada não aparecem.',
      ['```text', ...daily(month, r.expected, doc).filter(d => d.bits).map(d => d.stamp + ' ' + d.bits), '```'].join('\n'));
    return {fragment, text: markdown.join('\n\n') + '\n'};
  }

  let current;
  function mount() {
    const history = id('historico');
    const publication = id('relatorio');
    history.setAttribute('aria-labelledby', 'serie-titulo');
    publication.setAttribute('aria-labelledby', 'serie-rel-titulo');
    const controls = n('div', null, 'flex sr-controls');
    const choice = n('select', null, '', 'serie-mes');
    const caption = n('label', 'Mês de referência');
    caption.htmlFor = choice.id;
    choice.addEventListener('change', draw);
    const go = n('a', 'Ler relatório mensal ↓');
    go.href = '#relatorio';
    controls.append(caption, choice, go);
    const summary = n('div', null, 'sr-kpis', 'serie-resumo');
    summary.setAttribute('role', 'status');
    const inspect = n('details', null, '', 'serie-ver-dia');
    inspect.append(n('summary', 'Consultar os dias e as falhas do mês'), n('div', null, '', 'serie-dias'),
      action('Baixar dias por fonte · CSV', 'serie-csv-dia', () => {
        const {doc, days, month, record} = current;
        const codes = {1: 'valida', 0: 'falha', '-': 'fora_do_painel'};
        const ids = Object.keys(doc.agents || {});
        const rows = days.map(d => {
          const ai = reviewDay(d.stamp, doc, record);
          return [d.stamp, d.ok, d.total, ...doc.order.map((_, i) => codes[d.bits[i]] || 'sem_observacao'),
            ai.state, ai.bits ? ai.valid : '', ai.bits ? 10 - ai.valid : '',
            ...ids.map((_, i) => codes[ai.bits[i]] || '')];
        });
        csv(`egide-dias-${month}.csv`, [['dia_utc', 'validas', 'tentativas', ...doc.order, 'ia_estado',
          'ia_validas', 'ia_falhas', ...ids.map(key => 'ia_' + key)], ...rows]);
      }));
    const files = n('div', null, 'flex sr-actions');
    files.append(action('Baixar histórico · CSV', 'serie-csv', () => {
      const {doc, months, record} = current;
      csv('egide-historico.csv', [
        ['mes_utc','encerrado','dias_observados','dias_previstos','validas','tentativas','br_validas','br_tentativas','exterior_validas','exterior_tentativas','painel_estavel_sem_lacunas',
          'ia_estado','ia_dias_previstos','ia_dias_registrados','ia_dias_sem_registro','ia_dias_pendentes','ia_validas','ia_falhas','ia_total_registrado'],
        ...months.map(month => {
          const r = doc.reports[month];
          return [month, Number(r.closed), r.days, r.expected, r.ok, r.attempts, ...r.br, ...r.world, Number(r.comparable), ...reviewMonth(month, doc, record).csv];
        })
      ]);
    }));
    history.replaceChildren(n('div', 'Disponibilidade técnica', 'tag'), n('h2', 'Histórico das fontes', '', 'serie-titulo'),
      n('p', 'O histórico reúne todas as fontes, independentemente do filtro da rodada. Cada dia segue o calendário UTC.'),
      n('p', null, 'small', 'serie-corte'), controls, summary, n('div', null, '', 'serie-visual'), n('div', null, '', 'serie-ia'), inspect,
      n('div', null, '', 'serie-meses'), files);
    const print = () => {
      document.body.classList.add('sr-print');
      const reset = () => document.body.classList.remove('sr-print');
      window.addEventListener('afterprint', reset, {once: true});
      try { window.print(); } catch (e) { reset(); throw e; }
    };
    const buttons = n('div', null, 'flex sr-actions');
    const back = n('a', 'Mudar o mês ↑');
    back.href = '#historico';
    buttons.append(action('Imprimir relatório', 'serie-imprimir', print),
      action('Baixar relatório · Markdown', 'serie-md', () => {
        download(`egide-relatorio-${current.month}.md`, current.markdown, 'text/markdown');
      }), back);
    publication.replaceChildren(n('div', null, '', 'serie-corpo'), buttons);
  }

  function draw() {
    const focus = document.activeElement || document.body;
    const focusedTable = focus.closest('.sr-scroll')?.querySelector('table')?.id;
    const href = focus.closest('#serie-fontes a')?.href;
    const {doc, files, stamp, months, record} = current;
    const month = id('serie-mes').value;
    const r = doc.reports[month];
    const days = daily(month, r.expected, doc);
    current.days = days;
    current.month = month;
    const figures = [
      ['Disponibilidade', pct(r.ok, r.attempts), ratio(r.ok, r.attempts) + (r.attempts ? ' válidas' : '')],
      ['Dias observados', `${r.days} / ${r.expected}`, phase(r)],
      ['Brasil', pct(...r.br), ratio(...r.br)],
      ['Exterior', pct(...r.world), ratio(...r.world)]
    ];
    id('serie-resumo').replaceChildren(...figures.map(([name, amount, detail]) => {
      const block = n('div');
      block.append(n('span', name), n('strong', amount), n('span', detail));
      return block;
    }));
    id('serie-visual').replaceChildren(chart(month, days));
    const review = reviewMonth(month, doc, record);
    id('serie-ia').replaceChildren(n('h3', 'Revisões de IA · ' + label(month)), n('p', review.text));
    id('serie-dias').replaceChildren(table('serie-diaria', 'Detalhe por dia UTC · ' + label(month),
      ['Dia', 'Válidas / tentativas', 'Disponibilidade', 'Falhas por fonte', 'IA · válidas / total'],
      days.map(d => [String(d.day), ratio(d.ok, d.total), pct(d.ok, d.total),
        !d.total ? 'Sem observação' : doc.order.filter((_, i) => d.bits[i] === '0').map(k => files[k][0]).join(', ') || 'Nenhuma',
        reviewDay(d.stamp, doc, record).text])));
    id('serie-meses').replaceChildren(table('serie-mensal', 'Leituras válidas por mês e cobertura do calendário',
      ['Mês', 'Dias observados / previstos', 'Brasil', 'Exterior', 'Total', 'Disponibilidade', 'IA · válidas / total'],
      months.map(key => {
        const row = doc.reports[key];
        return [label(key) + (row.closed ? '' : ' · Prévia'), `${row.days} / ${row.expected}`,
          ratio(...row.br), ratio(...row.world), ratio(row.ok, row.attempts), pct(row.ok, row.attempts), reviewMonth(key, doc, record).cell];
      })), n('p', 'As frações de fontes medem leituras válidas por tentativa. A última coluna conta respostas de IA válidas nas rodadas registradas. Dias sem registro ficam fora dessas frações.', 'small'));
    const {fragment, text} = report(month, doc, files, stamp, record, review);
    id('serie-corpo').replaceChildren(fragment);
    current.markdown = text;
    if (focusedTable) {
      const tableNode = id(focusedTable);
      const link = href && Array.from(tableNode.querySelectorAll('a')).find(a => a.href === href);
      (link || tableNode.parentElement).focus({preventScroll: true});
    }
  }

  window.renderSeries = (doc, files, origin) => {
    if (!id('historico') || !id('relatorio')) return;
    const months = Object.keys(doc.reports || {}).sort().reverse();
    if (!months.length || !doc.history || !Array.isArray(doc.order)) {
      current = null;
      id('historico').replaceChildren(n('p', 'O histórico ainda não está disponível nesta edição.'));
      id('relatorio').replaceChildren(n('p', 'Aguardando a primeira rodada com dados mensais.'));
      return;
    }
    const late = Date.now() - Date.parse(doc.utc) > 36 * 3600000;
    const stamp = `${origin} · ${new Date(doc.utc).toLocaleString('pt-BR', {timeZone: 'UTC'})} UTC` +
      (late ? ' · Atualização atrasada há mais de 36 horas.' : '');
    if (current && current.doc === doc && current.stamp === stamp) return;
    if (!current) mount();
    const choice = id('serie-mes');
    const before = choice.value;
    choice.replaceChildren(...months.map(key => new Option(label(key) + (doc.reports[key].closed ? '' : ' · Prévia'), key)));
    choice.value = months.includes(before) ? before : months[0];
    id('serie-corte').textContent = stamp;
    id('serie-corte').className = late || origin.includes('indisponível') ? 'strip warn' : 'small';
    current = {doc, files, stamp, months};
    const view = current;
    view.record = window.egideIA?.init(doc, record => {
      if (view !== current) return;
      view.record = record;
      draw();
    });
    draw();
  };
} )();
