(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const t = (pt, english) => en ? english : pt;
  const root = '/realmetaverso/';
  const status = $('offline');
  let checkId = 0;
  async function checkCache() {
    const current = ++checkId;
    delete status.dataset.ready;
    $('verify').disabled = true;
    status.textContent = t('Conferindo a cópia local…', 'Checking the local copy…');
    let timer;
    try {
      if (!('serviceWorker' in navigator) || !('caches' in window)) throw Error();
      const limit = new Promise((_, reject) => { timer = setTimeout(reject, 45000); });
      const ready = navigator.serviceWorker.register(root + 'sw.js', {scope:root})
        .then(() => navigator.serviceWorker.ready);
      const registration = await Promise.race([ready, limit]);
      const channel = new MessageChannel();
      const reply = new Promise(resolve => { channel.port1.onmessage = e => resolve(e.data); });
      registration.active.postMessage({tipo:'verificar-global'}, [channel.port2]);
      const result = await Promise.race([reply, limit]);
      if (current !== checkId) return;
      if (result.complete !== true || !result.community || !result.daily) throw Error();
      status.textContent = t('Cópia offline verificada neste navegador.', 'Offline copy verified in this browser.');
      status.dataset.ready = 'true';
    } catch {
      if (current !== checkId) return;
      status.textContent = t('Cópia ainda não confirmada. Reconecte e confira novamente.', 'Copy unconfirmed. Reconnect and check again.');
      delete status.dataset.ready;
    } finally {
      clearTimeout(timer);
      if (current === checkId) $('verify').disabled = false;
    }
  }
  $('verify').addEventListener('click', checkCache);
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    checkCache();
  });
  checkCache();
})();
