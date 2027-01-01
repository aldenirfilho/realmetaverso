(() => {
  'use strict';
  const root = document.documentElement;
  const settings = document.querySelector('#settings');
  const language = document.querySelector('#language');
  const peer = language.getAttribute('href');
  const nav = document.querySelector('.bar nav');
  const tabs = Array.from(nav.querySelectorAll('a'));
  const panes = tabs.map(a => document.getElementById(a.hash.slice(1)));
  if (!panes.length || panes.some(p => !p)) return;

  // Honor existing local preferences even if the browser refuses persistent storage.
  function setup(id, key, apply) {
    const button = document.getElementById(id);
    function render(on) {
      apply(on);
      button.setAttribute('aria-pressed', String(on));
    }
    let value;
    try { value = localStorage.getItem(key); } catch {}
    render(id === 'dark' ? value === '0' : value === '1');
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      render(on);
      try { localStorage.setItem(key, (id === 'dark' ? !on : on) ? '1' : '0'); } catch {}
    });
  }
  setup('dys', 'rmv-fonte', on => root.classList.toggle('dys', on));
  setup('dark', 'rmv-pele', on => root.dataset.pele = on ? 'codice' : 'pergaminho');
  settings.hidden = false;
  document.addEventListener('click', e => { if (!settings.contains(e.target)) settings.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && settings.open) {
      settings.open = false;
      settings.querySelector('summary').focus();
    }
  });

  // Ordinary anchors show the complete guide without script. A fragment selects its panel.
  nav.setAttribute('role', 'tablist');
  tabs.forEach((a, i) => {
    a.setAttribute('role', 'tab');
    a.setAttribute('aria-controls', panes[i].id);
    panes[i].setAttribute('role', 'tabpanel');
    panes[i].tabIndex = 0;
  });
  function show(moveFocus = false) {
    const index = Math.max(0, tabs.findIndex(a => a.hash === location.hash));
    tabs.forEach((a, i) => {
      a.setAttribute('aria-selected', String(i === index));
      a.tabIndex = i === index ? 0 : -1;
      panes[i].hidden = index !== i;
    });
    language.setAttribute('href', peer + (location.hash ? tabs[index].hash : ''));
    if (moveFocus) tabs[index].focus({preventScroll:true});
    if (location.hash === tabs[index].hash) {
      document.querySelector('#guia').scrollIntoView({block:'start'});
    }
  }
  nav.addEventListener('keydown', e => {
    const current = tabs.indexOf(e.target);
    if (current < 0 || e.ctrlKey || e.altKey || e.metaKey) return;
    const last = tabs.length - 1;
    const i = {ArrowLeft:current ? current-1 : last, ArrowRight:current === last ? 0 : current+1, Home:0, End:last}[e.key];
    if (i === undefined) return;
    e.preventDefault();
    tabs[i].focus();
    if (location.hash !== tabs[i].hash) {
      history.replaceState(null, '', tabs[i].hash);
      show();
    }
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#inicio' || location.hash === '#guia') return;
    show(tabs.some(a => a.hash === location.hash));
  });
  const matchBar = () => root.style.setProperty('--bar-height', nav.parentElement.offsetHeight + 'px');
  matchBar();
  if ('ResizeObserver' in window) new ResizeObserver(matchBar).observe(nav.parentElement);
  window.addEventListener('load', () => {
    if (tabs.some(a => a.hash === location.hash)) {
      matchBar();
      show(true);
    }
  }, {once:true});
  show();
})();
