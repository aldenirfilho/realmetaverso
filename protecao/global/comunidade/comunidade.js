(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const en = document.documentElement.lang === 'en';
  const t = (pt, english) => en ? english : pt;
  const panels = all('main section.panel');
  const links = all('#menu a');
  const heading = el => el.querySelector('h2, h3');

  // Optional clock for the whole session. No action ever requires beating a deadline.
  let left = 600000, started = null, interval;
  function tick() {
    if (started !== null) {
      const now = performance.now();
      left = Math.max(0, left - (now - started));
      started = now;
    }
    const seconds = Math.ceil(left / 1000);
    $('clock').textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,'0')).join(':');
    if (!left) {
      stopClock();
      $('time-note').textContent = t('Dez minutos completos. Termine no seu ritmo.', 'Ten minutes have passed. Finish at your own pace.');
    }
  }
  function stopClock() {
    clearInterval(interval);
    started = null;
    $('play').disabled = !left;
    $('play').textContent = left < 600000 ? t('Retomar', 'Resume') : t('Iniciar relógio', 'Start timer');
  }
  function pause() {
    if (started === null) return;
    tick();
    stopClock();
  }
  $('play').addEventListener('click', () => {
    if (started !== null) return pause();
    started = performance.now();
    $('play').textContent = t('Pausar', 'Pause');
    interval = setInterval(tick, 250);
  });
  function resetTimer() {
    left = 600000;
    stopClock();
    tick();
    $('time-note').textContent = '';
  }
  $('reset-clock').addEventListener('click', resetTimer);

  // Keep the full activity on the page for print and browsers without scripting.
  function sequence(id, item, onFinish) {
    const root = $(id);
    const cards = all(item, root);
    let current = 0;
    const back = $(id + '-prev'), next = $(id + '-next');
    function render(focus = false) {
      cards.forEach((card, i) => { card.hidden = i !== current; });
      $(id + '-progress').value = current + 1;
      $(id + '-count').textContent = (current + 1) + ' / ' + cards.length;
      back.disabled = current === 0;
      const end = current === cards.length - 1;
      next.textContent = end ? t('Recomeçar', 'Restart') : t('Avançar', 'Next');
      if (end && onFinish) onFinish();
      if (focus) heading(cards[current]).focus();
    }
    back.addEventListener('click', () => {
      current = Math.max(0, current - 1);
      render(true);
    });
    next.addEventListener('click', () => {
      current = (current + 1) % cards.length;
      if (!current) {
        all('details', root).forEach(d => { d.open = false; });
        if (id === 'familia') resetTimer();
      }
      render(true);
    });
    render();
  }
  sequence('familia', '.round', pause);
  sequence('academia', '.lesson');

  // The reading guide speaks only the authored sentence, never answers or device data.
  const paths = all('#leitura [data-guide]');
  const topics = $('topic');
  let index = 0, currentSpeech = null;
  let synth;
  try { synth = window.speechSynthesis; } catch { /* Only the reading controls depend on speech. */ }
  const listen = $('listen'), stop = $('stop');
  const voice = () => {
    let local;
    try {
      if (!synth || !window.SpeechSynthesisUtterance) return null;
      local = synth.getVoices().filter(v => v.localService === true);
    } catch { return null; }
    const language = en ? 'en' : 'pt';
    return local.find(v => v.lang.toLowerCase().replace('_','-') === (en ? 'en-us' : 'pt-br')) ||
      local.find(v => v.lang.toLowerCase().split(/[-_]/)[0] === language);
  };
  function syncVoice() {
    if (currentSpeech) return;
    const available = !!voice();
    listen.disabled = !available;
    stop.disabled = true;
    $('voice-note').textContent = available ? t('Voz local disponível.', 'Local voice available.') :
      t('Sem voz local compatível. Você pode continuar a leitura.', 'No compatible local voice. You can still read the steps.');
  }
  function silence() {
    const speaking = currentSpeech;
    currentSpeech = null;
    if (speaking) {
      try { synth.cancel(); } catch { /* Speech service unavailable. */ }
    }
    syncVoice();
  }
  function guide(focus) {
    silence();
    const group = paths.find(el => el.dataset.guide === topics.value);
    paths.forEach(el => { el.hidden = el !== group; });
    const steps = all('li',group);
    steps.forEach((el,i) => { el.hidden = i !== index; });
    $('read-count').textContent = (index + 1) + ' / ' + steps.length;
    $('read-prev').disabled = !index;
    $('read-next').textContent = index + 1 === steps.length ? t('Ler de novo','Read again') : t('Próxima ação','Next action');
    $('full').hash = topics.value;
    if (focus) steps[index].focus();
  }
  topics.addEventListener('change', () => { index = 0; guide(false); });
  $('read-prev').addEventListener('click', () => { index = Math.max(0,index - 1); guide(true); });
  $('read-next').addEventListener('click', () => {
    index = (index + 1) % all('#leitura [data-guide]:not([hidden]) li').length;
    guide(true);
  });
  listen.addEventListener('click', () => {
    const selected = voice();
    if (!selected || currentSpeech) return syncVoice();
    const text = document.querySelector('[data-guide]:not([hidden]) li:not([hidden])').textContent;
    let speech;
    try { speech = new SpeechSynthesisUtterance(text); }
    catch {
      $('voice-note').textContent = t('Voz indisponível. Continue pelo texto.', 'Speech unavailable. Continue reading.');
      return;
    }
    speech.voice = selected;
    speech.lang = selected.lang;
    speech.rate = 0.92;
    currentSpeech = speech;
    listen.disabled = true;
    stop.disabled = false;
    $('voice-note').textContent = t('Lendo esta ação…', 'Reading this action…');
    function finish(failed) {
      if (currentSpeech !== speech) return;
      currentSpeech = null;
      syncVoice();
      if (failed) $('voice-note').textContent = t('Falha na voz local. Leia o texto ou tente novamente.', 'Local speech failed. Read the text or try again.');
    }
    speech.onend = () => finish(false);
    speech.onerror = () => finish(true);
    try { synth.speak(speech); } catch { finish(true); }
  });
  try { synth?.addEventListener?.('voiceschanged', syncVoice); } catch { synth = null; }
  stop.addEventListener('click', silence);
  guide(false);

  const cell = $('celular');
  const checks = all('[data-cell]',cell);
  function count() {
    const os = $('system').value;
    all('[data-os]',cell).forEach(group => { group.hidden = group.dataset.os !== os; });
    const current = checks.filter(el => !el.closest('[hidden][data-os]'));
    const done = current.filter(el => el.checked).length;
    $('cell-count').textContent = done + ' / ' + current.length + t(' ações marcadas por você', ' actions marked by you');
    $('cell-progress').max = current.length;
    $('cell-progress').value = done;
  }
  function resetChecks() {
    checks.forEach(el => { el.checked = false; });
    count();
  }
  cell.addEventListener('change',count);
  $('cell-reset').addEventListener('click',resetChecks);
  $('print').addEventListener('click', () => window.print());
  count();
  function suspend() { pause(); silence(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('pagehide', () => {
    suspend();
    resetChecks();
  });
  $('light').addEventListener('click', event => {
    const light = document.documentElement.classList.toggle('light');
    event.currentTarget.setAttribute('aria-pressed', String(light));
    event.currentTarget.textContent = light ? t('Tema escuro','Dark theme') : t('Tema claro','Light theme');
  });
  let active;
  function show() {
    const target = panels.find(el => '#' + el.id === location.hash);
    const selected = target || (location.hash && active) || panels[0];
    if (active && active !== target) suspend();
    active = selected;
    panels.forEach(el => { el.hidden = el !== active; });
    for (const a of links) {
      if (a.hash === '#' + active.id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    $('lang').hash = active.id;
    if (target) {
      heading(target).focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    } else if (location.hash === '#menu') {
      $('menu').focus();
    }
  }
  for (const a of all('[data-read]')) a.addEventListener('click',() => {
    topics.value = a.dataset.read;
    index = 0;
    guide(false);
  });
  document.documentElement.classList.add('ready');
  window.addEventListener('hashchange',show);
  show();
})();
