(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const t = (pt, english) => en ? english : pt;
  const root = '/realmetaverso/';
  const panels = [...document.querySelectorAll('.panel')];
  const links = [...document.querySelectorAll('#menu a')];
  document.documentElement.classList.add('ready');

  let active;
  function showPanel() {
    const target = panels.find(el => '#' + el.id === location.hash);
    const selected = target || panels[0];
    if (active === 'cofre' && selected.id !== active) $('cofre-bloquear')?.click();
    if (active === 'decisao' && location.hash !== '#decisao') resetChecks();
    if (active === 'avaliacao' && selected.id !== active) clearName();
    active = selected.id;
    if (location.hash === '#menu') $('menu').focus({preventScroll:true});
    for (const panel of panels) panel.hidden = panel !== selected;
    for (const a of links) {
      if (a.hash === '#' + selected.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
    $('lang').hash = selected.id;
    if (target) {
      target.focus({preventScroll: true});
      target.scrollIntoView({block: 'start'});
    }
  }
  window.addEventListener('hashchange', showPanel);
  showPanel();
  $('light').addEventListener('click', e => {
    const light = document.documentElement.classList.toggle('light');
    e.currentTarget.setAttribute('aria-pressed', String(light));
    e.currentTarget.textContent = light ? t('Tema escuro', 'Dark theme') : t('Tema claro', 'Light theme');
  });

  // No risk score or authorization. An incident always takes priority over the checklist.
  const prompts = {
    urgency: t('A urgência veio de quem quer o pagamento. Encerre a conversa e retire o prazo da decisão.',
      'The deadline comes from the person requesting money. End the conversation and set that deadline aside.'),
    recipient: t('Confira o nome e o destino no aplicativo oficial. Confirme qualquer mudança por um contato que você já usava.',
      'Check the name and destination in the official app. Confirm changes through a contact you already used.'),
    secret: t('Não compartilhe a tela, senhas ou códigos. Recuse acesso remoto e ligações que orientem a operação.',
      'Keep your screen, passwords and codes private. Refuse remote access and calls directing the transaction.'),
    bonus: t('Recuse a taxa para liberar um prêmio ou resgate. Procure a instituição por um canal independente.',
      'Decline fees to unlock a prize or withdrawal. Contact the institution independently.'),
    voice: t('Desligue. Ligue para a pessoa pelo número que você já tinha, mesmo que reconheça a voz.',
      'Hang up. Call the number you already had, even if you recognize the voice.')
  };
  const inputs = Object.keys(prompts).map(id => $(id));
  function advise() {
    const immediate = $('exposed').checked;
    const checked = inputs.filter(el => el.checked);
    $('interrupt').hidden = !immediate;
    $('advice').hidden = immediate;
    $('signals').hidden = immediate;
    if (immediate) return;
    $('next-step').textContent = checked.length ?
      t('Interrompa o pagamento e confira por outro canal.', 'Stop the payment and check through another channel.') :
      t('Antes de decidir, confira o pedido.', 'Verify the request before deciding.');
    const tips = checked.map(el => prompts[el.id]);
    if (!tips.length) tips.push(t('Confirme quem pediu, o valor e o motivo por um canal que você escolheu. A ausência de sinais não comprova segurança.',
      'Check who asked, how much and why through a channel you choose. No warning signs does not mean it is safe.'));
    tips.push(t('Se ainda houver dúvida, adie e peça uma segunda opinião a alguém sem interesse na operação.',
      'If in doubt, wait and ask for another opinion from someone with no stake in the transaction.'));
    $('tips').replaceChildren(...tips.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
  }
  for (const input of [$('exposed'), ...inputs]) input.addEventListener('change', advise);
  function resetChecks() {
    for (const el of [$('exposed'), ...inputs]) el.checked = false;
    advise();
  }
  function clearName() {
    const name = $('nome-certificado');
    if (name) {
      name.value = '';
      name.dispatchEvent(new Event('input'));
    }
  }
  window.addEventListener('pagehide', resetChecks);
  $('reset').addEventListener('click', () => {
    resetChecks();
    $('exposed').focus();
  });
  advise();

  let installEvent;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
    $('install').hidden = false;
  });
  $('install').addEventListener('click', async () => {
    const prompt = installEvent;
    installEvent = null;
    $('install').hidden = true;
    if (prompt) await prompt.prompt();
  });
  window.addEventListener('appinstalled', () => {
    $('install').hidden = true;
    $('installed').textContent = t('Instalação aceita neste aparelho.', 'Installation accepted on this device.');
  });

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
      if (result.complete !== true) throw Error();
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
