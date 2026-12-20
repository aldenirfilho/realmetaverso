// A marcação estática contém todas as cenas e links, inclusive sem JavaScript.
(() => {
  'use strict';
  const gallery = document.querySelector('#uni-verso-360, #arena-combate');
  if (!gallery) return;
  const scenes = Array.from(gallery.querySelectorAll('figure.uv-scene'));
  const series = Array.from(gallery.querySelectorAll('.uv-series a'));
  if (!scenes.length || !series.length) return;
  const en = document.documentElement.lang.startsWith('en');
  const text = (pt, english) => en ? english : pt;
  const controls = gallery.querySelector('.uv-controls');
  const thumbs = document.createElement('div');
  thumbs.className = 'uv-thumbs';
  const status = document.createElement('span');
  status.className = 'uv-live';
  status.setAttribute('role', 'status');
  function button(label, content, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    b.className = 'uv-step';
    b.textContent = content;
    b.addEventListener('click', action);
    return b;
  }
  let active = -1;
  const perSeries = scenes.length / series.length;
  const group = i => Math.floor(i / perSeries);
  const title = fig => fig.querySelector('strong').textContent;
  const picker = gallery.querySelector('.uv-picker');
  if (picker) {
    scenes.forEach((fig, i) => picker.add(new Option(title(fig), String(i))));
    picker.addEventListener('change', () => go(picker.selectedIndex));
    picker.hidden = false;
  }
  function show(i) {
    const n = (i + scenes.length) % scenes.length;
    const part = group(n);
    if (group(active) !== part) {
      thumbs.replaceChildren();
      scenes.slice(part * perSeries, (part + 1) * perSeries).forEach((fig, offset) => {
        const idx = part * perSeries + offset;
        const b = button(title(fig), '', () => go(idx));
        b.className = 'uv-thumb';
        const img = new Image();
        img.alt = '';
        img.src = fig.querySelector('img').getAttribute('src').replace('-800.webp','-480.webp');
        img.width = 480;
        img.height = 270;
        b.append(img);
        thumbs.append(b);
      });
    }
    active = n;
    if (picker) picker.selectedIndex = n;
    scenes.forEach((fig, pos) => { fig.hidden = pos !== n; });
    series.forEach((a, pos) => {
      if (pos === part) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    Array.from(thumbs.children).forEach((b, j) => {
      b.setAttribute('aria-pressed', String(j === active % perSeries));
    });
    status.textContent = (active + 1) + ' / ' + scenes.length + ' · ' + title(scenes[active]);
  }
  function go(i) {
    show(i);
    const anchor = '#' + scenes[active].id;
    if (location.hash !== anchor) {
      try { history.replaceState(history.state,'',anchor); }
      catch { location.hash = anchor; }
    }
  }
  function followHash() {
    const i = scenes.findIndex(fig => '#' + fig.id === location.hash);
    if (i >= 0) {
      show(i);
      gallery.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  controls.append(
    button(text('Cena anterior','Previous scene'), '←', () => go(active - 1)),
    thumbs,
    button(text('Próxima cena','Next scene'), '→', () => go(active + 1)), status
  );
  controls.hidden = false;
  gallery.dataset.enhanced = '';
  const initial = scenes.findIndex(fig => '#' + fig.id === location.hash);
  show(Math.max(0,initial));
  if (initial >= 0) requestAnimationFrame(followHash);
  series.forEach((link, i) => link.addEventListener('click', e => {
    if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    go(i * perSeries);
  }));
  gallery.addEventListener('keydown', e => {
    if (e.target === picker || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    go(active + (e.key === 'ArrowLeft' ? -1 : 1));
    thumbs.children[active % perSeries].focus({preventScroll:true});
  });
  window.addEventListener('hashchange', followHash);
  if (!gallery.querySelector('.uv-compare')) return;
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'uv-dialog';
  dialog.setAttribute('aria-labelledby','uv-pair-title');
  dialog.innerHTML = '<header><h2 id="uv-pair-title"></h2><button class="btn" autofocus type="button"></button></header>' +
    '<div class="uv-pair"><figure><figcaption></figcaption><img alt="" width="1280" height="720"></figure>' +
    '<figure><figcaption></figcaption><img alt="" width="1672" height="941"></figure></div>' +
    '<footer><p></p><a download></a></footer>';
  const close = dialog.querySelector('button');
  close.textContent = text('Fechar ×','Close ×');
  close.addEventListener('click', () => dialog.close());
  const caps = dialog.querySelectorAll('figcaption');
  caps[0].textContent = text('Fantasia · arte original', 'Fantasy · original artwork');
  caps[1].textContent = text('Releitura realista', 'Realistic interpretation');
  const [before, after] = dialog.querySelectorAll('img');
  const dl = dialog.querySelector('footer a');
  dialog.querySelector('footer p').textContent = text('As duas cenas são criações de IA.','Both scenes were created with AI.');
  dl.textContent = text('Baixar releitura em 4K ↓','Download 4K interpretation ↓');
  const fail = document.createElement('p');
  fail.className = 'uv-error';
  fail.setAttribute('role','status');
  fail.textContent = text('A arte original está indisponível. Tente de novo com conexão.','Original unavailable. Try again when connected.');
  before.after(fail);
  before.onerror = () => { before.hidden = true; fail.hidden = false; };
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.body.append(dialog);
  for (const fig of scenes) {
    const compare = fig.querySelector('.uv-compare');
    compare.setAttribute('aria-haspopup','dialog');
    compare.addEventListener('click', e => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      dialog.querySelector('h2').textContent = title(fig);
      before.hidden = false;
      fail.hidden = true;
      before.alt = compare.dataset.description;
      before.src = compare.href;
      const large = fig.querySelector('a');
      const image = fig.querySelector('img');
      after.alt = image.alt;
      after.onerror = () => { after.onerror = null; after.src = image.currentSrc || image.src; };
      after.src = large.href;
      const download = fig.querySelector('.uv-download');
      dl.href = download.href;
      dl.download = download.download;
      dialog.showModal();
    });
  }
})();
