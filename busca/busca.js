// Busca local das duas edições. Cada edição carrega seu próprio indice.json.
(() => {
  'use strict';
  const en = document.documentElement.lang.startsWith('en');
  const input = document.getElementById('q');
  const status = document.getElementById('st');
  const list = document.getElementById('res');
  const more = document.getElementById('mais');
  const limit = 60;
  const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let index, terms, results, timer;

  // Marcar apenas o texto original. Um segundo termo não pode alterar as
  // marcações do primeiro, nem quebrar entidades como &amp; ou &lt;.
  function excerpt(text, normalized) {
    const node = document.createElement('div');
    const offsets = terms.map(term => normalized.indexOf(term)).filter(pos => pos >= 0);
    const start = Math.max(0, (offsets.length ? Math.min(...offsets) : 0) - 90);
    const end = start + 260;
    if (start) node.append('… ');
    let cursor = start;
    while (cursor < end) {
      let match = end, length = 0;
      for (const term of terms) {
        if (term.length < 2) continue;
        const pos = normalized.indexOf(term, cursor);
        if (pos >= 0 && pos < end && (pos < match || (pos === match && term.length > length))) {
          match = pos;
          length = term.length;
        }
      }
      node.append(text.slice(cursor, match));
      if (!length) break;
      const mark = document.createElement('mark');
      cursor = Math.min(end, match + length);
      mark.textContent = text.slice(match, cursor);
      node.append(mark);
    }
    if (text.length > end) node.append(' …');
    return node;
  }

  function showBatch() {
    const first = list.childElementCount;
    const fragment = document.createDocumentFragment();
    for (const {entry} of results.slice(first, first + limit)) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.className = 't';
      link.href = '../' + entry.url;
      link.textContent = entry.title;
      const page = document.createElement('div');
      page.className = 'p';
      page.textContent = entry.page;
      li.append(link, page, excerpt(entry.text, entry.body));
      fragment.append(li);
    }
    list.append(fragment);
    if (first) list.children[first]?.querySelector('a').focus();
    const count = results.length, shown = list.childElementCount;
    more.hidden = shown >= count;
    if (!count) {
      status.textContent = en ? 'Nothing found. Try another word.' : 'Nada encontrado. Tente outra palavra.';
    } else {
      status.textContent = count + (en ? ' result' : ' resultado') + (count === 1 ? '' : 's')
        + (more.hidden ? '' : (en ? ' · Showing ' : ' · Exibindo ') + shown);
    }
  }

  function search() {
    if (!index) return;
    const value = input.value.trim();
    const url = new URL(location.href);
    if (value) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    if (url.href !== location.href) {
      // Browsers may throttle history changes during sustained typing.
      try { history.replaceState(history.state, '', url); } catch {}
    }
    list.replaceChildren();
    more.hidden = true;
    terms = [...new Set(Array.from(value.matchAll(/"([^"]+)"|(\S+)/g), m => fold(m[1] || m[2])))];
    if (!terms.length) {
      status.textContent = index.length + (en ? ' passages in the index. Type to search.' : ' trechos no índice. Escreva para buscar.');
      return;
    }
    results = [];
    for (const entry of index) {
      let score = 0;
      for (const term of terms) {
        const weight = 10 * entry.heading.includes(term) + 3 * entry.source.includes(term) + entry.body.includes(term);
        if (!weight) { score = 0; break; }
        score += weight;
      }
      if (score) results.push({entry, score});
    }
    results.sort((a, b) => b.score - a.score);
    showBatch();
  }

  input.value = new URLSearchParams(location.search).get('q') || input.value;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(search, 160);
  });
  more.addEventListener('click', showBatch);
  fetch('indice.json').then(response => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }).then(rows => {
    index = rows.map(([title, url, page, content]) => {
      const text = content.normalize('NFC');
      return {title, url, page, text, heading: fold(title), source: fold(page), body: fold(text)};
    });
    search(); // Inclui buscas digitadas enquanto o índice era carregado.
  }).catch(() => {
    status.textContent = en ? 'The index could not be loaded. Check your connection.' : 'Não foi possível carregar o índice. Confira a conexão.';
  });
})();
