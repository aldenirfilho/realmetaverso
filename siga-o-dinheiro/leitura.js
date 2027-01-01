(() => {
  'use strict';
  const doc = document, by = id => doc.getElementById(id);
  const find = pattern => [...doc.querySelectorAll(pattern)];
  const en = doc.documentElement.lang === 'en', l = (pt, english) => en ? english : pt;
  const pages = find('.page'), nav = find('#sumario a'), steps = find('.step'), track = find('.track a');
  const input = by('search'), select = by('pages'), prev = by('prev'), next = by('next');
  const narrow = window.matchMedia('(max-width: 760px)');
  const safeStore = (key, value) => {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (_) { /* Leitura sem persistência. */ }
  };
  const dys = doc.querySelector('.dys');
  function type(on) {
    doc.body.classList.toggle('open-dys', on);
    dys.setAttribute('aria-pressed', String(on));
  }
  type(safeStore('siga-fonte') === '1');
  dys.onclick = () => {
    const on = dys.getAttribute('aria-pressed') !== 'true';
    type(on);
    safeStore('siga-fonte', on ? '1' : '0');
  };
  const current = (links, active) => links.forEach((a, i) => {
    if (i === active) a.setAttribute('aria-current','step');
    else a.removeAttribute('aria-current');
  });
  function showStep(i) {
    steps.forEach((el, j) => { el.hidden = i !== j; });
    current(track,i);
  }
  function read(num, move) {
    const active = by('p'+num);
    if (!active || !pages.includes(active)) return;
    const idx = pages.indexOf(active);
    pages.forEach(p => { p.hidden = p !== active; });
    select.value = String(num);
    prev.href = idx ? '#'+pages[idx-1].id : '#livro';
    prev.textContent = idx ? '← Anterior' : '← Índice';
    next.href = idx === pages.length-1 ? '#fontes' : '#'+pages[idx+1].id;
    next.textContent = idx === pages.length-1 ? 'Fontes →' : 'Próxima →';
    current(nav,nav.filter(a => Number(a.dataset.start) <= num).length-1);
    if (move) {
      if (narrow.matches) by('sumario').open = false;
      active.focus({preventScroll:true});
      by('texto').scrollIntoView({block:'start'});
    }
  }
  if (pages.length) {
    if (narrow.matches) by('sumario').open = false;
    select.onchange = () => { location.hash = 'p'+select.value; };
    let font = Math.min(28,Math.max(16,Number(safeStore('siga-size')) || 20));
    function resize(delta) {
      font = Math.max(16,Math.min(28,font+delta));
      doc.documentElement.style.setProperty('--size',font+'px');
      by('smaller').disabled = font <= 16;
      by('larger').disabled = font >= 28;
      if (delta) safeStore('siga-size',String(font));
    }
    resize(0);
    by('smaller').onclick = () => resize(-2);
    by('larger').onclick = () => resize(2);
    const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
    const corpus = pages.map(el => clean(el.textContent));
    input.oninput = () => {
      const q = clean(input.value), results = by('results'), status = by('results-count');
      results.replaceChildren();
      if (!q) { status.textContent = ''; return; }
      const hits = pages.filter((p, i) => corpus[i].includes(q) || p.dataset.n === q);
      status.textContent = hits.length === 1 ? '1 página encontrada' : hits.length ? hits.length+' páginas encontradas' : 'Nenhuma página encontrada.';
      hits.forEach(p => {
        const a = doc.createElement('a');
        a.href = '#'+p.id;
        a.textContent = p.dataset.n+' · '+p.querySelector('h3').textContent;
        results.append(a);
      });
    };
    read(5,false);
  }
  showStep(0);
  function route() {
    const id = location.hash.slice(1), el = by(id);
    if (!el) return;
    if (pages.includes(el)) read(Number(el.dataset.n),true);
    else if (steps.includes(el)) {
      showStep(steps.indexOf(el));
      doc.querySelector('.track').scrollIntoView({block:'nearest'});
    } else if (id.startsWith('ref-')) {
      by('references').open = true;
      el.scrollIntoView({block:'center'});
      el.querySelector('a').focus({preventScroll:true});
    } else if (['inicio','livro','mapa','fontes','simulador'].includes(id)) el.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',route);
  doc.addEventListener('click',event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) {event.preventDefault();route();}
  });
  track.forEach((a, i) => { a.onclick = ev => {
    ev.preventDefault();showStep(i);
    try {history.replaceState(null, '',a.hash);} catch (_) {location.hash = a.hash;}
  }; });
  function calculate(mode = 0) {
    const budget = by('budget'), fields = [by('q0'),by('q1'),by('q2')], up = by('increase').checked;
    const price = up ? [2088900,2748900,6000] : [1899000,2499000,6000];
    const fmt = new Intl.NumberFormat(l('pt-BR','en-US'),{maximumFractionDigits:0});
    const money = n => 'R$ '+fmt.format(n);
    const bars = find('.stack i'), values = find('.totals dd'), balance = by('balance');
    if (mode && budget.validity.valid) {
      fields.forEach((el, i) => {el.value = mode === i+1 ? Math.floor(budget.valueAsNumber/price[i]) : 0;});
    }
    const valid = [budget,...fields].every(el => el.validity.valid && Number.isSafeInteger(el.valueAsNumber));
    if (!valid) {
      balance.textContent = l('Digite valores inteiros não negativos dentro dos limites dos campos.','Enter nonnegative integers within the field limits.');
      balance.classList.add('over'); by('total').textContent = '—';
      values.forEach(x => x.textContent = '—'); bars.forEach(x => x.style.width = '0%');return;
    }
    const costs = fields.map((el, i) => el.valueAsNumber*price[i]);
    const total = costs.reduce((a,b) => a+b,0), left = budget.valueAsNumber-total;
    by('total').textContent = money(total);
    costs.forEach((v,i) => {
      bars[i].style.width = (100*v/Math.max(budget.valueAsNumber,total,1))+'%';
      values[i].textContent = money(v);
    });
    balance.classList.toggle('over',left<0);
    balance.textContent = (left<0 ? l('Excesso de ','Over budget by ') : l('Saldo de ','Balance '))+money(Math.abs(left));
  }
  find('.inputs input').forEach(input => input.addEventListener('input',() => calculate()));
  find('[data-mode]').forEach(btn => btn.onclick = () => {
    const mode = Number(btn.dataset.mode);
    if (!mode) find('.inputs input').forEach(x => {x.value=x.defaultValue; x.checked=x.defaultChecked;});
    calculate(mode);
  });
  calculate();
  doc.body.classList.add('ready');
  route();
  window.addEventListener('load',() => {if (location.hash) route();},{once:true});
})();
