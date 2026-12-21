(() => {
  'use strict';
  const root = document.documentElement;
  const byId = id => document.getElementById(id);
  const panel = byId('leitura');
  const keys = {noite: 'rmv-pele', dys: 'rmv-fonte', grande: 'rmv-proposito-grande'};
  for (const button of panel.querySelectorAll('[data-pref]')) {
    const pref = button.dataset.pref;
    const attr = 'data-' + pref;
    button.setAttribute('aria-pressed', String(root.hasAttribute(attr)));
    button.addEventListener('click', () => {
      const on = root.toggleAttribute(attr);
      button.setAttribute('aria-pressed', String(on));
      try { localStorage.setItem(keys[pref], (pref === 'noite' ? !on : on) ? '1' : '0'); } catch {}
    });
  }
  document.addEventListener('click', e => { if (!panel.contains(e.target)) panel.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.open) {
      panel.open = false;
      panel.querySelector('summary').focus();
    }
  });
  let closed = [];
  window.addEventListener('beforeprint', () => {
    closed = Array.from(document.querySelectorAll('.folds details:not([open])'));
    closed.forEach(x => x.open = true);
  });
  window.addEventListener('afterprint', () => closed.forEach(x => x.open = false));
  byId('print').onclick = () => { panel.open = false; window.print(); };
  const reviewed = Array.from(byId('critica').querySelectorAll('p'), p => p.textContent).join('\n\n');
  const url = document.querySelector('link[rel=canonical]').href;
  async function copy(text, notice) {
    const info = byId('aviso');
    info.replaceChildren();
    try {
      await navigator.clipboard.writeText(text);
      info.textContent = notice;
    } catch {
      const manual = document.createElement('textarea');
      manual.readOnly = true;
      manual.value = text;
      manual.rows = 4;
      manual.setAttribute('aria-label','Content to copy manually');
      info.append('Use your device\'s Copy option on the selected text.', manual);
      manual.focus();
      manual.select();
    }
  }
  byId('copiar').onclick = () => copy('Purpose also needs the right conditions\n\n' + reviewed + '\n\nDiversaMente · Projeto 360X\n' + url, 'Review copied with the link to the article.');
  byId('link').onclick = () => copy(url, 'Link copied.');
  const inputs = Array.from(document.querySelectorAll('#questoes textarea'));
  const demo = byId('demo');
  const example = byId('exemplo');
  const status = byId('feedback');
  example.setAttribute('aria-controls', demo.id);
  example.setAttribute('aria-expanded','false');
  example.onclick = () => {
    demo.hidden = !demo.hidden;
    example.setAttribute('aria-expanded', String(!demo.hidden));
    example.textContent = demo.hidden ? 'See a study example' : 'Hide example';
  };
  byId('salvar').onclick = () => {
    const answers = inputs.filter(el => el.value.trim()).map(el => el.parentNode.firstChild.textContent + '\n' + el.value.trim());
    if (!answers.length) {
      status.textContent = 'Write at least one answer to save the plan.';
      inputs[0].focus();
      return;
    }
    const plan = ['My next step', ...answers, 'DiversaMente · Realmetaverso 360X'].join('\n\n');
    const file = URL.createObjectURL(new Blob(['\uFEFF',plan], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = file;
    link.download = 'meu-proximo-passo.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(file), 30000);
    status.textContent = 'Plan ready. Check your browser\'s downloads.';
  };
  byId('limpar').onclick = () => {
    if (!inputs.some(t => t.value)) { status.textContent = 'The fields are already empty.'; return; }
    if (!window.confirm('Delete the answers on this page?')) return;
    inputs.forEach(t => t.value = '');
    status.textContent = 'Answers removed.';
    inputs[0].focus();
  };
  byId('questoes').addEventListener('input', () => {status.textContent = '';});
  const anchors = Array.from(document.querySelectorAll('.index a'));
  const items = anchors.map(a => byId(a.hash.slice(1)));
  let current = -1;
  function mark() {
    let item = 0;
    items.forEach((section,i) => { if (section.getBoundingClientRect().top < innerHeight * .3) item = i; });
    if (innerHeight + scrollY >= root.scrollHeight - 3) item = anchors.length - 1;
    if (current === item) return;
    if (current >= 0) anchors[current].removeAttribute('aria-current');
    anchors[item].setAttribute('aria-current','location');
    current = item;
  }
  root.classList.add('ready');
  window.addEventListener('scroll',mark,{passive:true});
  window.addEventListener('resize',mark);
  mark();
})();
