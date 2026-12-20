/* O link da prancha continua abrindo o arquivo sem JavaScript. */
(() => {
  'use strict';
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const en = document.documentElement.lang.startsWith('en');
  const dialog = document.createElement('dialog');
  dialog.className = 'rmv-ampliador';
  dialog.setAttribute('aria-labelledby', 'rmv-ampliador-titulo');
  dialog.innerHTML = '<div><strong id="rmv-ampliador-titulo"></strong><a></a><button type="button" autofocus></button></div><img alt="">';
  const title = dialog.querySelector('strong');
  const image = dialog.querySelector('img');
  const original = dialog.querySelector('a');
  original.textContent = en ? 'Open original' : 'Abrir original';
  const close = dialog.querySelector('button');
  close.textContent = en ? 'Close ×' : 'Fechar ×';
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.body.append(dialog);
  for (const a of document.querySelectorAll('.rmv-prancha > a')) {
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click', e => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      e.preventDefault();
      const thumb = a.querySelector('img');
      title.textContent = a.parentNode.querySelector('strong').textContent;
      original.href = a.href;
      image.alt = thumb.alt;
      image.onerror = () => {
        image.onerror = null;
        image.src = thumb.currentSrc || thumb.src;
      };
      image.src = a.href;
      dialog.showModal();
    });
  }
})();
