(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const en = document.documentElement.lang === 'en';
  const t = (pt, english) => en ? english : pt;
  const sections = all('main section.panel');
  const links = all('#menu a');

  // Keep the same links, headings and reading order with scripting disabled.
  function openSection(scroll = true) {
    const requested = sections.find(el => '#' + el.id === location.hash);
    const target = requested || sections[0];
    if (!['#menu','#topo'].includes(location.hash) || !sections.some(el => el.hidden)) {
      for (const el of sections) el.hidden = el !== target;
      for (const link of links) {
        if (link.hash === '#' + target.id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
      $('lang').hash = target.id;
    }
    if (requested && scroll) {
      requested.querySelector('h2').focus({preventScroll:true});
      requested.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange', () => openSection());
  for (const a of links) a.addEventListener('click', event => {
    if (a.hash === location.hash) { event.preventDefault(); openSection(); }
  });

  // One active case per exercise. Never count a second click on an answered case.
  for (const exercise of all('.quiz')) {
    const cases = all('.case',exercise);
    const summary = exercise.querySelector('.summary');
    const position = exercise.querySelector('.position');
    const bar = exercise.querySelector('progress');
    const startOver = exercise.querySelector('.restart');
    const results = [];
    let current = 0;
    function stage(focus) {
      const finished = current === cases.length;
      bar.value = Math.min(current + 1, cases.length);
      position.textContent = finished ? t('Resultado','Result') :
        t('Situação ','Case ') + (current + 1) + ' / ' + cases.length;
      cases.forEach((item, i) => { item.hidden = current !== i; });
      summary.hidden = !finished;
      if (finished) {
        summary.querySelector('h3').textContent = t('Acertos · ','Correct answers · ') + results.filter(Boolean).length + ' / ' + cases.length;
        const review = summary.querySelector('ol');
        review.replaceChildren();
        cases.forEach((card,i) => {
          const item = document.createElement('li');
          const label = document.createElement('strong');
          label.textContent = (results[i] ? t('Acertou','Correct') : t('Rever','Review')) + ' · ' + card.querySelector('h3').textContent;
          item.append(label,document.createElement('br'),card.querySelector('.explanation').textContent);
          review.append(item);
        });
      }
      if (focus) (finished ? summary : cases[current]).querySelector('h3').focus();
    }
    cases.forEach((card, index) => {
      const choice = card.querySelector('.options');
      const feedback = card.querySelector('.feedback');
      const buttons = all('.option',choice);
      for (const button of buttons) button.addEventListener('click', () => {
        if (index !== current || results.length !== current) return;
        const ok = button.hasAttribute('data-correct');
        results.push(ok);
        choice.hidden = true;
        feedback.querySelector('strong').textContent = ok ? t('Boa escolha.', 'Good choice.') :
          t('Revise a decisão.', 'Review your choice.');
        feedback.querySelector('.picked').textContent = t('Sua escolha · ', 'Your choice · ') + button.textContent;
        feedback.hidden = false;
        feedback.focus();
      });
      card.querySelector('.advance').addEventListener('click', () => {
        if (index !== current || results.length !== current + 1) return;
        current++;
        stage(true);
      });
    });
    startOver.addEventListener('click', () => {
      results.length = 0;
      current = 0;
      for (const card of cases) {
        card.querySelector('.options').hidden = false;
        card.querySelector('.feedback').hidden = true;
        card.querySelector('details').open = false;
        card.querySelector('.picked').textContent = '';
      }
      summary.querySelector('ol').replaceChildren();
      stage(true);
    });
    stage(false);
  }

  // No messaging service, law firm or bank receives the checklist.
  function updateList(area) {
    if (area.id === 'mensagens') {
      for (const el of all('[data-plataforma]',area)) el.hidden = el.dataset.plataforma !== $('platform').value;
      for (const el of all('[data-etapa]',area)) el.hidden = el.dataset.etapa !== $('phase').value;
    }
    const steps = all('[data-passo]',area).filter(box => !box.closest('[data-plataforma][hidden],[data-etapa][hidden]'));
    const checked = steps.filter(box => box.checked).length;
    area.querySelector('.counter').textContent = checked + ' / ' + steps.length +
      t(' passos marcados por você.',' steps checked by you.');
  }
  const lists = [$('mensagens'),$('justica')];
  function clearList(el) {
    for (const box of all('[data-passo]',el)) box.checked = false;
    updateList(el);
  }
  for (const area of lists) {
    area.addEventListener('change',() => updateList(area));
    area.querySelector('.clear').addEventListener('click',() => clearList(area));
    clearList(area);
  }
  window.addEventListener('pagehide', () => lists.forEach(clearList));

  const html = document.documentElement;
  function resize() {
    html.dataset.size = $('size').value;
    $('font-note').textContent = t('Tamanho do texto · ','Text size · ') + $('size').value + '%';
  }
  $('size').addEventListener('change',resize);
  for (const id of ['contrast','spacing']) {
    $(id).addEventListener('click',() => {
      const enabled = html.classList.toggle(id);
      $(id).setAttribute('aria-pressed',String(enabled));
    });
  }
  $('light').addEventListener('click',() => {
    const light = html.classList.toggle('light');
    $('light').setAttribute('aria-pressed', String(light));
  });
  $('normal').addEventListener('click',() => {
    $('size').value = '100';
    html.classList.remove('contrast','spacing','light');
    for (const id of ['contrast','spacing','light']) $(id).setAttribute('aria-pressed','false');
    resize();
  });
  resize();
  // Calculate calendar days locally across month, year and daylight-saving changes.
  function reviewDay(now) {
    const day = new Date(now.getFullYear(),now.getMonth(),now.getDate()+7,12);
    $('review-date').textContent = day.toLocaleDateString(en?'en-US':'pt-BR',{dateStyle:'long'});
    return day;
  }
  const dateOnly = d => [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n => String(n).padStart(2,'0')).join('');
  function fold(line) {
    const enc = new TextEncoder();
    let output = '', width = 0;
    for (const ch of line) {
      const length = enc.encode(ch).length;
      if (width + length > 75) { output += '\r\n '; width = 1; }
      output += ch;
      width += length;
    }
    return output;
  }
  $('calendar').addEventListener('click', () => {
    const now = new Date();
    const day = reviewDay(now);
    const end = new Date(day.getFullYear(),day.getMonth(),day.getDate()+1,12);
    const url = document.querySelector('link[rel="canonical"]').href + '#revisao';
    const title = t('360X · Revisão de segurança digital','360X · Digital safety review');
    const uid = dateOnly(day) + '-' + (en?'en':'pt') + '-cotidiano@aldenirfilho.github.io';
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Realmetaverso//360X//EN','CALSCALE:GREGORIAN',
      'BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
      'DTSTART;VALUE=DATE:'+dateOnly(day),'DTEND;VALUE=DATE:'+dateOnly(end),'TRANSP:TRANSPARENT',
      'SUMMARY:'+title,'DESCRIPTION:'+t('Abra os quatro exercícios. ','Open the four exercises. ')+url,
      'URL:'+url,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT9H','DESCRIPTION:'+title,'END:VALARM',
      'END:VEVENT','END:VCALENDAR'];
    const data = new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'});
    const local = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = local;
    a.download = '360X-'+(en?'review':'revisao')+'-'+dateOnly(day)+'.ics';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(local),30000);
    $('calendar-note').textContent = t('Download solicitado. Importe o arquivo e confira a data e o alerta no calendário.', 'Download requested. Import the file and check the date and alert in your calendar.');
  });
  reviewDay(new Date());
  window.addEventListener('pageshow',()=>reviewDay(new Date()));
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) reviewDay(new Date()); });
  html.classList.add('ready');
  openSection();
})();
