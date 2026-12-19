(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (pt, english) => en ? english : pt;
  const pretty = new Intl.NumberFormat(en ? 'en' : 'pt-BR', {maximumFractionDigits: 2});
  const fmt = x => pretty.format(x);

  // Keep language switching visible while folding the longer list of reader controls.
  function arrangeReadingBar() {
    const bar = document.querySelector('.rm-reading-bar');
    const actions = bar?.querySelector('.rm-reading-actions');
    if (actions) {
      const menu = document.createElement('details');
      menu.className = 'preferencias';
      const summary = document.createElement('summary');
      summary.textContent = t('Leitura', 'Reading');
      actions.before(menu);
      menu.append(summary, actions);
    }
    const toolbar = document.getElementById('b360');
    if (toolbar) {
      const resize = () => document.documentElement.style.setProperty('--barra-leitura', toolbar.offsetHeight + 'px');
      resize();
      if (window.ResizeObserver) new ResizeObserver(resize).observe(toolbar);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrangeReadingBar);
  else arrangeReadingBar();

  document.querySelectorAll('[data-print]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => window.print());
  });

  const form = document.querySelector('form[data-factor]');
  if (form) {
    const factor = Number(form.dataset.factor);
    const weight = factor === 1000;
    const inputs = [...form.querySelectorAll('input')];
    const output = form.querySelector('output');
    const examples = form.dataset.example.split(',');
    const unit = weight ? t(' g/refeição', ' g/meal') : '%';
    const diffUnit = weight ? unit : t(' pontos percentuais', ' percentage points');
    const clear = () => {
      output.textContent = '';
      inputs.forEach(input => input.removeAttribute('aria-invalid'));
    };
    function error(index, message) {
      inputs[index].setAttribute('aria-invalid', 'true');
      inputs[index].focus();
      output.textContent = message;
    }
    function compare() {
      clear();
      const values = [];
      for (const [index, input] of inputs.entries()) {
        const denominator = index % 2 === 1;
        const decimal = weight && !denominator;
        const raw = input.value.trim();
        const parsed = Number(raw.replace(',', '.'));
        const syntax = decimal ? /^\d+([.,]\d+)?$/ : /^\d+$/;
        if (!syntax.test(raw) || !Number.isFinite(parsed) || (denominator && parsed === 0)) {
          return error(index, denominator
            ? t('Informe um total inteiro maior que zero.', 'Enter a whole number greater than zero.')
            : decimal ? t('Informe um peso em kg, a partir de zero.', 'Enter a non-negative weight in kg.')
              : t('Use um número inteiro a partir de zero.', 'Enter a non-negative whole number.'));
        }
        if (denominator && !weight && values[index-1] > parsed) {
          return error(index-1, t('A parte não pode superar o total do período.', 'The count cannot exceed its period total.'));
        }
        values.push(parsed);
      }
      const [a, b, c, d] = values;
      const first = factor * a / b;
      const second = factor * c / d;
      const delta = second - first;
      const demo = inputs.every((input, i) => input.value === examples[i]);
      const label = demo ? t('Exemplo fictício', 'Illustrative example') : t('Comparação', 'Comparison');
      const diff = Math.abs(delta) < 0.00000001 ? t('Sem variação', 'No change') :
        Math.abs(delta) < 0.005 ? t('Variação inferior a 0,005', 'Change below 0.005') + diffUnit :
          (delta > 0 ? '+' : '') + fmt(delta) + diffUnit;
      output.textContent = label + ' · ' + fmt(first) + unit + ' → ' + fmt(second) + unit + ' · ' + diff;
    }
    form.addEventListener('submit', event => { event.preventDefault(); compare(); });
    form.addEventListener('reset', clear);
    form.addEventListener('input', clear);
    form.querySelector('[data-example-btn]').addEventListener('click', () => {
      inputs.forEach((input, i) => { input.value = examples[i]; });
      compare();
    });
    form.hidden = false;
  }

  // The index suggests destinations without hiding the original material.
  const finder = document.querySelector('#localizador');
  if (finder) {
    const input = finder.querySelector('input');
    const list = finder.querySelector('ul');
    const live = finder.querySelector('[role="status"]');
    const fold = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const entries = [...document.querySelectorAll('.dossie, .livro, .roteiro, [data-index]')].map(el => {
      const title = el.querySelector('h3,summary') || el;
      return {label:title.textContent.trim(), href:el.matches('a') ? el.getAttribute('href') : '#' + el.id,
        text:fold(el.textContent + ' ' + (el.dataset.index || ''))};
    });
    function search() {
      const terms = fold(input.value).split(/\s+/).filter(Boolean);
      list.replaceChildren();
      live.textContent = '';
      if (!terms.length) return;
      const matches = entries.filter(entry => terms.every(term => entry.text.includes(term)));
      live.textContent = matches.length ? t('Resultados encontrados', 'Results found') + ' · ' + matches.length :
        t('Nenhum resultado. Experimente UTI, fome ou tecnologia.', 'No results. Try ICU, hunger or technology.');
      matches.forEach(entry => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = entry.href;
        a.textContent = entry.label;
        li.append(a);
        list.append(li);
      });
    }
    input.addEventListener('input', search);
    finder.hidden = false;
    const shortcut = document.createElement('a');
    shortcut.href = '#localizador';
    shortcut.textContent = t('Buscar no acervo', 'Search the collection');
    shortcut.addEventListener('click', () => input.focus({preventScroll:true}));
    document.querySelector('.aviso p')?.append(' · ', shortcut);
    search();
  }
  function openRoute() {
    const id = location.hash.slice(1);
    // Preserve a reader's place when the language switch keeps the other edition's anchor.
    const alias = id.replace(en ? /^codice-(vi|vii|viii|ix)$/ : /^volume-(vi|vii|viii|ix)$/,
      en ? 'volume-$1' : 'codice-$1');
    const target = document.getElementById(alias);
    if (target && alias !== id) target.scrollIntoView();
    if (!target && en && /^(?:colecao|pauta|espioes|jornal-360|charges|carrossel)(?:-\d+)?$/.test(id)) {
      document.querySelector('#editions-pt')?.scrollIntoView();
    }
    if (target && target.matches('details.roteiro')) target.open = true;
  }
  window.addEventListener('hashchange', openRoute);
  window.addEventListener('pageshow', openRoute);
  openRoute();
})();
