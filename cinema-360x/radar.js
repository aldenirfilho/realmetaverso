(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    all = (selector) => Array.from(document.querySelectorAll(selector));
  const D = CineDados,
    P = CinePautas,
    base = 'https://aldenirfilho.github.io/realmetaverso/',
    key = 'cinema-edicao-v1';
  const n = (tag, txt, cls) => {
    const el = document.createElement(tag);
    if (txt != null) el.textContent = txt;
    if (cls) el.className = cls;
    return el;
  };
  const alta = (x) => (x === 'salto' ? 'Grande aumento' : '+' + x.toLocaleString('pt-BR') + '%');
  const num = (x) => (x == null ? '—' : x.toLocaleString('pt-BR'));
  const ptDate = (d) => d.split('-').reverse().join('/');
  const edition = () => ed.origem + ' · coleta em ' + ptDate(ed.data) + ' · janela de 7 dias';
  const ids = { short: '45 segundos', video: '3 minutos', doc: '10 minutos' };
  let ed = structuredClone(D.seed),
    view = 'indice',
    max = 7,
    row,
    format = 'short',
    v = 0,
    plan,
    titleIndex = 0;
  function notify(s) {
    $('notice').hidden = !s;
    $('notice').textContent = s;
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(ed));
      return true;
    } catch {
      notify('A edição ficará só nesta sessão. O armazenamento local está indisponível.');
      return false;
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      saved &&
      D.dataValida(saved.data) &&
      saved.dados?.length &&
      saved.dados.length <= 150 &&
      saved.dados.every(
        (r) =>
          typeof r.termo === 'string' &&
          r.termo.length <= 90 &&
          [r.indice, r.conc].every((z) => z === null || (Number.isFinite(z) && z >= 0 && z <= 100)) &&
          (r.alta === null || r.alta === 'salto' || Number.isFinite(r.alta)),
      )
    )
      ed = saved;
  } catch {
    notify('Usando a edição inicial. Este navegador pode limitar o armazenamento.');
  }
  function header() {
    $('date').textContent = 'Coleta de ' + ptDate(ed.data);
    $('source').textContent = ed.origem + (ed.data !== D.hoje() ? ' · edição anterior' : ' · edição do dia');
    const lead = D.ranking(ed.dados, 'alta')[0];
    $('feat').disabled = !lead;
    $('growth').textContent = lead ? alta(lead.alta) : '—';
    $('hot').textContent = lead ? lead.termo + ' ↓' : 'Sem dados de alta';
    $('feat').onclick = () => {
      if (lead) {
        change('alta');
        select(lead);
        $('painel').scrollIntoView();
      }
    };
  }
  function resumoDia(r) {
    if (r.dia == null) return '';
    let t = 'Média de 24 h no grupo · ' + num(r.dia);
    const rit = D.ritmo(r.blocos);
    if (rit) t += ' · Blocos de 6 h · ' + r.blocos.map(num).join(' → ') +
      (rit.acelerou ? ' · Alta acelerada' : '');
    return t;
  }
  function sinal(r) {
    return [
      r.evidence ? 'Fonte da nota · ' + r.evidence : '',
      r.gap ? 'Lacuna em Shorts assinalada no Studio · 28 dias · sem efeito na nota' : '',
    ].filter(Boolean).join(' · ');
  }
  function acompanhar(r) {
    const box = $('movement');
    box.replaceChildren();
    box.hidden = r.dia == null;
    if (box.hidden) return;
    box.append(n('span', '24 h no grupo · média ' + num(r.dia), 'eyebrow'));
    const rit = D.ritmo(r.blocos);
    if (!rit) return;
    const delta = (x) => (x > 0 ? '+' : '') + num(x);
    const graph = n('div', null, 'steps');
    graph.setAttribute('aria-label', 'Três médias consecutivas de seis horas');
    r.blocos.forEach((value, i) => {
      const d = n('div');
      const bar = n('div');
      bar.style.height = Math.max(1, value * 0.52) + 'px';
      d.append(n('strong', num(value)), bar, n('small', 'Bloco ' + (i + 1)));
      graph.append(d);
    });
    box.append(graph, n('strong', rit.acelerou ? 'Alta acelerada' : 'Variação entre blocos'),
      n('small', delta(rit.antes) + ' → ' + delta(rit.agora) + ' pontos · blocos de 6 h'));
  }
  function fila(titulo, texto, rows) {
    const encontrados = rows.filter((r) => D.limpar(r.termo).includes(D.limpar($('query').value)));
    if (!encontrados.length) return;
    const box = n('div', null, 'queue');
    box.append(n('h3', titulo), n('p', texto, 'note'));
    for (const r of encontrados) {
      const b = n('button', null, 'secondary');
      b.append(n('span', r.termo), n('span', 'Interesse ' + num(r.indice) + ' →'));
      b.onclick = () => {
        select(r);
        $('assess').open = true;
        $('choice').scrollIntoView();
        $('assess').querySelector('summary').focus({ preventScroll: true });
      };
      box.append(b);
    }
    $('list').append(box);
  }
  function results() {
    const allRows = D.ranking(ed.dados, view);
    const items = allRows
      .map((r, i) => [r, i + 1])
      .filter(([r]) => D.limpar(r.termo).includes(D.limpar($('query').value)));
    const measured = D.ranking(ed.dados, 'indice').filter((r) => r.indice >= 50);
    const link = D.comparar(ed.dados);
    $('comparison').hidden = view !== 'dia' || !link;
    if (link) $('comparison').href = link;
    const unknown = measured.filter((r) => r.conc == null);
    $('metric').textContent =
      view === 'indice'
        ? 'Interesse relativo · 100 indica a consulta líder.'
        : view === 'alta'
          ? 'Crescimento sobre os 7 dias anteriores · destaque a partir de +100%.'
          : 'Interesse ≥ 50 e concorrência ≤ 35. ' +
            unknown.length +
            ' de ' +
            measured.length +
            ' termos com alta procura ainda sem avaliação.';
    if (view === 'dia') {
      $('metric').textContent = allRows.length
        ? 'Média de interesse entre ' + allRows.length +
          ' buscas comparadas na data da coleta. O grupo não representa todo o YouTube.'
        : 'Esta edição não inclui a comparação de 24 horas.';
    }
    $('list').replaceChildren();
    for (const [r, rank] of items.slice(0, max)) {
      const b = n('button', null, 'line');
      b.setAttribute('aria-pressed', String(r === row));
      const bar = n('span', null, 'track'),
        fill = n('span');
      let value = view === 'dia' ? r.dia : r.indice;
      if (view === 'alta')
        value =
          r.alta === 'salto'
            ? 100
            : (100 * r.alta) / Math.max(1, ...allRows.map((x) => (x.alta === 'salto' ? 0 : x.alta)));
      fill.style.width = value + '%';
      bar.append(fill);
      bar.setAttribute('aria-hidden', 'true');
      const metric =
        view === 'alta' ? alta(r.alta) : view === 'op' ? num(r.indice) + ' / ' + num(r.conc) : num(value);
      const count = n('strong', metric);
      if (view === 'alta' && (r.alta === 'salto' || r.alta >= 100)) count.className = 'up';
      b.append(n('span', String(rank).padStart(2, '0'), 'rank'), n('span', r.termo, 'name'), bar, count);
      if (view === 'dia' && D.ritmo(r.blocos)?.acelerou)
        b.querySelector('.name').append(n('small', 'Alta acelerada', 'pulse'));
      b.onclick = () => {
        select(r);
        if (matchMedia('(max-width:820px)').matches) $('choice').scrollIntoView();
        else $('list').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      };
      $('list').append(b);
    }
    if (!items.length) {
      const op = view === 'op' && !allRows.length;
      const card = n('div', null, 'empty');
      card.append(
        n('h3', op ? 'Nenhuma oportunidade confirmada' : 'Nenhum termo nesta lista'),
        n(
          'p',
          op
            ? 'Abra uma consulta com interesse alto e inclua uma medida de concorrência. Valores ausentes ficam fora da seleção.'
            : 'Use o campo acima para criar uma pauta livre ou troque de lista.',
        ),
      );
      if (view === 'dia' && !allRows.length) {
        card.replaceChildren(n('h3', 'Compare as buscas da semana'),
          n('p', 'Importe um boletim com médias de 24 h. A classificação semanal permanece disponível.'));
      }
      $('list').append(card);
    }
    if (view === 'op') {
      fila('Lacunas de Shorts', 'Sinais do Studio registrados por você. A classificação numérica é independente.',
        ed.dados.filter((r) => r.gap));
      fila('Alta procura · falta medir a concorrência',
        'Escolha uma busca para registrar a nota ou conferir lacunas de Shorts.',
        unknown.filter((r) => !r.gap));
    }
    $('more').hidden = items.length <= 7;
    $('more').textContent =
      max >= items.length ? 'Recolher lista ↑' : 'Ver todos os ' + items.length + ' termos ↓';
  }
  function change(type) {
    view = type;
    max = 7;
    $('query').value = '';
    all('#tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === type)));
    const first = D.ranking(ed.dados, view)[0];
    if (first) select(first);
    else results();
  }
  function select(r) {
    row = r;
    $('term').textContent = r.termo;
    $('assess').open = false;
    $('idx').value = r.indice ?? '';
    $('comp').value = r.conc ?? '';
    $('gap').checked = Boolean(r.gap);
    $('evidence').value = r.evidence || '';
    $('validation').textContent = sinal(r);
    $('validation').hidden = !sinal(r);
    acompanhar(r);
    $('idx').readOnly = r.indice != null && !r.manualIndex;
    $('reading').replaceChildren();
    const readings = [
      ['Interesse 7 dias', num(r.indice)],
      ['Alta 7 dias', r.alta == null ? '—' : alta(r.alta)],
      ['Concorrência', num(r.conc)],
    ];
    for (const [k, x] of readings) {
      const d = n('div');
      d.append(n('small', k), n('strong', x));
      $('reading').append(d);
    }
    $('assess').querySelector('summary').textContent =
      (D.oportunidade(r)
        ? 'Oportunidade · revisar'
        : r.conc == null
          ? 'Avaliar concorrência'
          : 'Revisar avaliação') + (r.manual ? ' (manual)' : '');
    $('ytSearch').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(r.termo);
    const suggested = P.sugerir(r.termo),
      options = $('project');
    options.replaceChildren();
    for (const [label, projects] of [
      ['Para esta busca', suggested.map((id) => P.projetos.find((p) => p.id === id))],
      ['Outros projetos', P.projetos.filter((p) => !suggested.includes(p.id))],
    ]) {
      const group = n('optgroup');
      group.label = label;
      for (const p of projects) group.append(new Option(p.nome, p.id));
      options.append(group);
    }
    v = 0;
    draft();
    results();
  }
  $('project').onchange = () => {
    v = 0;
    draft();
  };
  $('stats').onsubmit = (e) => {
    e.preventDefault();
    const val = (id) => ($(id).value === '' ? null : Number($(id).value));
    if (!ed.dados.includes(row) && ed.dados.length >= 150) {
      notify('A edição já tem 150 termos. Importe uma nova edição.');
      return;
    }
    if (!$('idx').readOnly) row.manualIndex = true;
    row.indice = val('idx');
    row.conc = val('comp');
    row.manual = true;
    row.gap = $('gap').checked;
    row.evidence = row.conc == null ? '' : $('evidence').value.trim();
    if (!ed.dados.includes(row) && (row.indice != null || row.conc != null || row.gap)) ed.dados.push(row);
    persist();
    const previous = $('project').value;
    select(row);
    $('project').value = previous;
    draft();
    $('assess').open = false;
  };
  $('query').oninput = () => {
    max = 7;
    results();
  };
  $('find').onsubmit = (e) => {
    e.preventDefault();
    let termo = $('query').value.trim();
    try {
      D.checar(termo);
    } catch (error) {
      $('query').setCustomValidity(error.message);
      $('query').reportValidity();
      $('query').setCustomValidity('');
      return;
    }
    const hit = ed.dados.find((r) => D.chave(r.termo) === D.chave(termo));
    select(hit || { termo, indice: null, alta: null, conc: null, livre: true });
    $('choice').scrollIntoView();
  };
  $('more').onclick = () => {
    max = max === 7 ? 150 : 7;
    results();
    if (max === 7) $('painel').scrollIntoView();
  };
  all('#tabs button').forEach((b) => (b.onclick = () => change(b.dataset.view)));
  function project() {
    return P.projetos.find((p) => p.id === $('project').value);
  }
  function draft() {
    const p = project();
    $('why').textContent = p.resumo;
    $('visit').href = base + p.caminho;
    plan = P.gerar(row.termo, p.id, format, v);
    titleIndex = 0;
    $('pitch').textContent = plan.gancho;
    $('episode').textContent = row.termo;
    $('context').textContent = p.nome + ' · ' + (row.livre ? 'Pauta livre' : edition());
    $('titles').replaceChildren();
    $('saveStatus').textContent = '';
    plan.titulos.forEach((x, i) => {
      const label = n('label', null, 'titleChoice'),
        radio = n('input');
      radio.type = 'radio';
      radio.name = 'tituloEscolhido';
      radio.checked = i === 0;
      radio.onchange = () => {
        titleIndex = i;
        $('saveStatus').textContent = '';
      };
      label.append(radio, n('span', x));
      $('titles').append(label);
    });
    $('scenes').replaceChildren();
    for (const c of plan.cenas) {
      const a = n('article');
      a.append(n('strong', c.tempo), n('p', c.imagem), n('p', '“' + c.fala + '”', 'speech'));
      $('scenes').append(a);
    }
    $('review').textContent = 'Antes de gravar • ' + plan.revisao;
  }
  all('#formats button').forEach(
    (b) =>
      (b.onclick = () => {
        format = b.dataset.format;
        all('#formats button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        draft();
      }),
  );
  $('shuffle').onclick = () => {
    v = (v + 1) % 3;
    draft();
  };
  function build() {
    const p = project(),
      title = plan.titulos[titleIndex],
      duration = ids[format],
      genre = format === 'doc' ? 'Documentário' : 'Educação',
      ratio = format === 'short' ? '9:16' : '16:9';
    const source = row.livre ? 'Pauta livre' : edition() + (row.manual ? ' · avaliação manual' : '');
    const synopsis = [
      'Tema • ' + row.termo,
      'Projeto • ' + p.nome,
      base + p.caminho,
      source,
      'Interesse ' +
        num(row.indice) +
        ' · Alta ' +
        (row.alta == null ? '—' : alta(row.alta)) +
        ' · Concorrência ' +
        num(row.conc),
      ...(row.dia == null ? [] : [resumoDia(row), D.comparar(ed.dados) || '']),
      ...(sinal(row) ? [sinal(row)] : []),
      '',
      'ABERTURA',
      plan.gancho,
      '',
      'CENAS E FALAS-GUIA',
      ...plan.cenas.map((c) => c.tempo + '\n' + c.imagem + '\n“' + c.fala + '”\n'),
      'REVISÃO',
      plan.revisao,
      'Conferir fatos, licenças, consentimento e créditos. Identificar conteúdo sintético.',
    ].join('\n');
    return {
      title,
      duration,
      genre,
      ratio,
      synopsis,
      audio: 'Narração, trilha e efeitos',
      plan: [
        'CINEMA 360X · Radar de Tendências Audiovisuais',
        title,
        genre + ' · ' + duration + ' · ' + ratio,
        '',
        synopsis,
        '',
        'OUTRAS OPÇÕES DE TÍTULO',
        ...plan.titulos.filter((_, i) => i !== titleIndex),
      ].join('\n'),
    };
  }
  $('saveDraft').onclick = () => {
    $('saveStatus').textContent = CineEstudio.adicionar(build());
  };
  $('send').onclick = () => {
    const p = build();
    if (
      ($('titulo').value || $('sinopse').value) &&
      $('sinopse').value !== p.synopsis &&
      !confirm('Substituir o texto aberto na central de produção? Os planos salvos serão mantidos.')
    )
      return;
    for (const [id, value] of Object.entries({
      titulo: p.title,
      genero: p.genre,
      duracao: p.duration,
      formato: p.ratio,
      audio: p.audio,
      sinopse: p.synopsis,
    }))
      $(id).value = value;
    $('output').textContent = p.plan;
    $('export').disabled = false;
    $('localStatus').textContent = 'Prévia do Radar. Para guardar as suas edições, gere o plano.';
    location.hash = 'producao';
    $('producao').scrollIntoView();
  };
  $('download').onclick = () => {
    const a = n('a');
    a.href = URL.createObjectURL(new Blob([build().plan], { type: 'text/plain;charset=utf-8' }));
    a.download = 'Roteiro_CINEMA_360X.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  function showImport(input = '') {
    $('importForm').reset();
    $('day').max = $('day').value = D.hoje();
    $('raw').value = input;
    $('feedback').textContent = '';
    if (!$('import').open) $('import').showModal();
    if (input) preview();
  }
  function preview() {
    try {
      const d = D.ler($('raw').value, $('day').value);
      $('feedback').textContent =
        ptDate(d.data) +
        ' · ' +
        d.dados.length +
        ' termos · ' + D.ranking(d.dados, 'dia').length + ' com média de 24 h. ' +
        d.dados
          .slice(0, 3)
          .map((x) => x.termo)
          .join(' · ') +
        (d.data < ed.data ? ' · Edição mais antiga que a atual.' : '');
      return d;
    } catch (err) {
      $('feedback').textContent = err.message;
    }
  }
  $('load').onclick = () => showImport();
  $('raw').oninput = preview;
  $('day').onchange = preview;
  $('close').onclick = () => $('import').close();
  $('csv').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    $('raw').value = '';
    if (f.size > 240000) {
      $('feedback').textContent = 'Arquivo grande demais. Selecione o CSV de consultas.';
      return;
    }
    try {
      $('raw').value = await f.text();
      preview();
    } catch {
      $('feedback').textContent = 'Não foi possível ler este arquivo.';
    }
  };
  function initial() {
    header();
    change(
      D.ranking(ed.dados, 'indice').length ? 'indice' : D.ranking(ed.dados, 'alta').length ? 'alta' : 'op',
    );
    if (!D.ranking(ed.dados, view).length) select(ed.dados[0]);
  }
  $('importForm').onsubmit = (e) => {
    e.preventDefault();
    const d = preview();
    if (!d) return;
    ed = d;
    $('import').close();
    initial();
    if (persist()) notify('Edição importada neste navegador. Os projetos foram preservados.');
    $('radar').scrollIntoView();
  };
  $('reset').onclick = () => {
    if (
      !confirm(
        'Restaurar a edição inicial e descartar as avaliações da tabela atual? Os projetos serão preservados.',
      )
    )
      return;
    ed = structuredClone(D.seed);
    initial();
    if (persist()) notify('Edição inicial restaurada.');
    $('radar').scrollIntoView();
  };
  function packet() {
    if (!location.hash.startsWith('#boletim=')) return;
    if (location.hash.length > 18000) {
      notify('Link longo demais. Use Importar edição.');
      return;
    }
    const raw = location.hash;
    try {
      history.replaceState(null, '', location.pathname + location.search + '#radar');
    } catch {}
    showImport(raw);
  }
  window.addEventListener('hashchange', packet);
  initial();
  packet();
})();
