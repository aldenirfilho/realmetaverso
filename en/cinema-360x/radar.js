(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    all = (selector) => Array.from(document.querySelectorAll(selector));
  const D = CineDados,
    P = CinePautas,
    base = 'https://aldenirfilho.github.io/realmetaverso/',
    key = 'cinema-edicao-v1-en';
  const n = (tag, txt, cls) => {
    const el = document.createElement(tag);
    if (txt != null) el.textContent = txt;
    if (cls) el.className = cls;
    return el;
  };
  const alta = (x) => (x === 'salto' ? 'Breakout' : '+' + x.toLocaleString('en-US') + '%');
  const num = (x) => (x == null ? '—' : x.toLocaleString('en-US'));
  const ptDate = (d) => d;
  const edition = () => ed.origem + ' · collected ' + ptDate(ed.data) + ' · 7-day window';
  const ids = { short: '45 seconds', video: '3 minutes', doc: '10 minutes' };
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
      notify('This edition will remain in this session only. Local storage is unavailable.');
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
    notify('Using the initial edition. This browser may restrict storage.');
  }
  function header() {
    $('date').textContent = 'Collection date: ' + ptDate(ed.data);
    $('source').textContent = ed.origem + (ed.data !== D.hoje() ? ' · previous edition' : ' · today’s edition');
    const lead = D.ranking(ed.dados, 'alta')[0];
    $('feat').disabled = !lead;
    $('growth').textContent = lead ? alta(lead.alta) : '—';
    $('hot').textContent = lead ? lead.termo + ' ↓' : 'No growth data';
    $('feat').onclick = () => {
      if (lead) {
        change('alta');
        select(lead);
        $('painel').scrollIntoView();
      }
    };
  }
  function results() {
    const allRows = D.ranking(ed.dados, view);
    const items = allRows
      .map((r, i) => [r, i + 1])
      .filter(([r]) => D.limpar(r.termo).includes(D.limpar($('query').value)));
    const measured = ed.dados.filter((r) => r.indice != null && r.indice >= 50);
    const unknown = measured.filter((r) => r.conc == null);
    $('metric').textContent =
      view === 'indice'
        ? 'Relative interest · 100 indicates the leading query.'
        : view === 'alta'
          ? 'Growth compared with the previous 7 days · highlighted from +100%.'
          : 'Interest ≥ 50 and competition ≤ 35. ' +
            unknown.length +
            ' of ' +
            measured.length +
            ' high-interest terms still have no competition assessment.';
    $('list').replaceChildren();
    for (const [r, rank] of items.slice(0, max)) {
      const b = n('button', null, 'line');
      b.setAttribute('aria-pressed', String(r === row));
      const bar = n('span', null, 'track'),
        fill = n('span');
      let value = r.indice;
      if (view === 'alta')
        value =
          r.alta === 'salto'
            ? 100
            : (100 * r.alta) / Math.max(1, ...allRows.map((x) => (x.alta === 'salto' ? 0 : x.alta)));
      fill.style.width = value + '%';
      bar.append(fill);
      bar.setAttribute('aria-hidden', 'true');
      const metric =
        view === 'alta' ? alta(r.alta) : view === 'op' ? num(r.indice) + ' / ' + num(r.conc) : num(r.indice);
      const count = n('strong', metric);
      if (view === 'alta' && (r.alta === 'salto' || r.alta >= 100)) count.className = 'up';
      b.append(n('span', String(rank).padStart(2, '0'), 'rank'), n('span', r.termo, 'name'), bar, count);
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
        n('h3', op ? 'No confirmed opportunities' : 'No terms in this list'),
        n(
          'p',
          op
            ? 'Open a high-interest query and add a competition score. Missing values are excluded.'
            : 'Use the field above to create a new story idea, or change lists.',
        ),
      );
      if (op && unknown.length) {
        const b = n('button', 'Assess “' + unknown[0].termo + '”', 'secondary');
        b.onclick = () => {
          select(unknown[0]);
          $('assess').open = true;
          $('comp').focus();
        };
        card.append(b);
      }
      $('list').append(card);
    }
    $('more').hidden = items.length <= 7;
    $('more').textContent =
      max >= items.length ? 'Collapse list ↑' : 'Show all ' + items.length + ' terms ↓';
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
    $('idx').readOnly = r.indice != null && !r.manualIndex;
    $('reading').replaceChildren();
    const readings = [
      ['Interest', num(r.indice)],
      ['Growth', r.alta == null ? '—' : alta(r.alta)],
      ['Competition', num(r.conc)],
    ];
    for (const [k, x] of readings) {
      const d = n('div');
      d.append(n('small', k), n('strong', x));
      $('reading').append(d);
    }
    $('assess').querySelector('summary').textContent =
      (D.oportunidade(r)
        ? 'Opportunity · review'
        : r.conc == null
          ? 'Assess competition'
          : 'Review assessment') + (r.manual ? ' (manual)' : '');
    $('ytSearch').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(r.termo);
    const suggested = P.sugerir(r.termo),
      options = $('project');
    options.replaceChildren();
    for (const [label, projects] of [
      ['For this search', suggested.map((id) => P.projetos.find((p) => p.id === id))],
      ['Other projects', P.projetos.filter((p) => !suggested.includes(p.id))],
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
      notify('This edition already contains 150 terms. Import a new edition.');
      return;
    }
    if (!$('idx').readOnly) row.manualIndex = true;
    row.indice = val('idx');
    row.conc = val('comp');
    row.manual = true;
    if (!ed.dados.includes(row) && (row.indice != null || row.conc != null)) ed.dados.push(row);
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
    $('visit').textContent = p.caminho.startsWith('en/') ? 'Explore project →' : 'Explore project (Português) →';
    plan = P.gerar(row.termo, p.id, format, v);
    titleIndex = 0;
    $('pitch').textContent = plan.gancho;
    $('episode').textContent = row.termo;
    $('context').textContent = p.nome + ' · ' + (row.livre ? 'Original story idea' : edition());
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
    $('review').textContent = 'Before filming • ' + plan.revisao;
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
      genre = format === 'doc' ? 'Documentary' : 'Education',
      ratio = format === 'short' ? '9:16' : '16:9';
    const source = row.livre ? 'Original story idea' : edition() + (row.manual ? ' · manual assessment' : '');
    const synopsis = [
      'Topic • ' + row.termo,
      'Project • ' + p.nome,
      base + p.caminho,
      source,
      'Interest ' +
        num(row.indice) +
        ' · Growth ' +
        (row.alta == null ? '—' : alta(row.alta)) +
        ' · Competition ' +
        num(row.conc),
      '',
      'OPENING',
      plan.gancho,
      '',
      'SCENES AND DIALOGUE GUIDES',
      ...plan.cenas.map((c) => c.tempo + '\n' + c.imagem + '\n“' + c.fala + '”\n'),
      'REVIEW',
      plan.revisao,
      'Check facts, licenses, consent and credits. Identify synthetic content.',
    ].join('\n');
    return {
      title,
      duration,
      genre,
      ratio,
      synopsis,
      audio: 'Narration, soundtrack and effects',
      plan: [
        'CINEMA 360X · Audiovisual Trends Radar',
        title,
        genre + ' · ' + duration + ' · ' + ratio,
        '',
        synopsis,
        '',
        'OTHER TITLE OPTIONS',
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
      !confirm('Replace the open text in the production center? Saved plans will be kept.')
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
    $('localStatus').textContent = 'Radar preview. Generate the plan to save your edits.';
    location.hash = 'producao';
    $('producao').scrollIntoView();
  };
  $('download').onclick = () => {
    const a = n('a');
    a.href = URL.createObjectURL(new Blob([build().plan], { type: 'text/plain;charset=utf-8' }));
    a.download = 'Script_CINEMA_360X.txt';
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
        ' terms. ' +
        d.dados
          .slice(0, 3)
          .map((x) => x.termo)
          .join(' · ') +
        (d.data < ed.data ? ' · Edition older than the current one.' : '');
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
      $('feedback').textContent = 'File is too large. Select the query CSV.';
      return;
    }
    try {
      $('raw').value = await f.text();
      preview();
    } catch {
      $('feedback').textContent = 'This file could not be read.';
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
    if (persist()) notify('Edition imported in this browser. Projects were kept.');
    $('radar').scrollIntoView();
  };
  $('reset').onclick = () => {
    if (
      !confirm(
        'Restore the initial edition and discard the current table assessments? Projects will be kept.',
      )
    )
      return;
    ed = structuredClone(D.seed);
    initial();
    if (persist()) notify('Initial edition restored.');
    $('radar').scrollIntoView();
  };
  function packet() {
    if (!location.hash.startsWith('#boletim=')) return;
    if (location.hash.length > 18000) {
      notify('Link is too long. Use Import edition.');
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
