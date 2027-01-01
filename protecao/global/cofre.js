// Um arquivo por plano. Somente opções predefinidas e uma data podem entrar no plano.
(() => {
  'use strict';
  const root = document.getElementById('cofre-app');
  if (!root) return;
  const en = document.documentElement.lang.startsWith('en');
  const t = (pt, english) => en ? english : pt;
  if (!window.isSecureContext || !window.crypto?.subtle) {
    root.textContent = t('Use um navegador atualizado em HTTPS para abrir ou criar o cofre. A criptografia está indisponível.',
      'Use an up-to-date browser over HTTPS to open or create a vault. Encryption is unavailable.');
    return;
  }

  const node = (tag, parent, text, props = {}) => {
    const el = Object.assign(document.createElement(tag), props);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };
  const fields = new Map();
  const select = (parent, id, title, options) => {
    const label = node('label', parent, title);
    const el = node('select', label, '', { id: 'cofre-' + id, required: true });
    el.add(new Option(t('Escolha uma opção', 'Choose one'), ''));
    for (const [code, text] of Object.entries(options)) el.add(new Option(text, code));
    fields.set(id, el);
  };
  const password = (parent, id, title) => {
    const el = node('input', node('label', parent, title), '', {
      id: 'cofre-' + id, type: 'password', required: true, minLength: 15, maxLength: 256,
      autocomplete: 'off', spellcheck: false
    });
    el.setAttribute('aria-describedby', 'cofre-dica');
    return el;
  };
  const group = parent => node('div', parent, '', { className: 'fields' });
  const form = () => node('form', root, '', { className: 'stack', autocomplete: 'off' });
  root.classList.add('stack');
  node('p', root, t(
    'Crie uma ficha por tipo de conta. Combine os papéis em particular, com consentimento. Só o titular deve recuperar o acesso pelo canal oficial. Não coloque nomes, senhas de contas ou códigos na ficha ou na frase.',
    'Make a plan for each account type. Agree on roles privately, with consent. Only the owner should recover access through the official channel. Keep names, account passwords and codes out of the plan and passphrase.'
  ), { className: 'notice' });
  const save = form();
  node('h3', save, t('Monte seu plano de recuperação', 'Build your recovery plan'));
  const plan = group(save);
  select(plan, 'conta', t('Tipo de conta', 'Account type'), {
    email: t('E-mail principal', 'Primary email'),
    device: t('Dispositivo', 'Device'),
    files: t('Acervo digital', 'Digital archive'),
    social: t('Rede social', 'Social network'),
    bank: t('Serviço bancário', 'Banking service')
  });
  select(plan, 'metodo', t('Caminho oficial do titular', 'Official route for the owner'), {
    app: t('Aplicativo já instalado', 'Previously installed app'),
    web: t('Site oficial salvo antes do incidente', 'Official website saved before the incident'),
    help: t('Atendimento oficial verificado', 'Verified official support')
  });
  select(plan, 'papel', t('Pessoa de confiança A', 'Trusted person A'), {
    check: t('Conferir o canal de atendimento', 'Check the support channel'),
    stay: t('Acompanhar o titular sem ver códigos', 'Stay with the owner without seeing codes'),
    guide: t('Localizar as instruções em papel', 'Find the paper instructions')
  });
  select(plan, 'reserva', t('Pessoa B se A faltar', 'Person B if A is unavailable'), {
    standin: t('Assumir a tarefa combinada com A', 'Take over the task agreed with A'),
    visit: t('Acompanhar uma visita ao atendimento', 'Join the owner on a support visit'),
    none: t('Sem substituto por enquanto', 'No backup person yet')
  });
  select(plan, 'local', t('Pista para achar as instruções', 'Where to look for instructions'), {
    binder: t('Pasta de documentos', 'Document binder'),
    envelope: t('Envelope lacrado', 'Sealed envelope'),
    safe: t('Cofre físico', 'Physical safe'),
    pending: t('Preparar uma cópia em papel', 'Prepare paper instructions')
  });
  const dateLabel = node('label', plan, t('Revisar o plano em', 'Review this plan on'));
  const now = new Date();
  const suggested = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + 90));
  const date = node('input', dateLabel, '', {
    type: 'date', id: 'cofre-revisao', required: true, defaultValue: suggested.toISOString().slice(0, 10),
    min: '1900-01-01', max: '9999-12-31'
  });
  fields.set('revisao', date);
  node('p', save, t(
    'Use uma frase longa e exclusiva de pelo menos 15 caracteres. Guarde-a separada do arquivo. Se perder a frase, não há como recuperar a ficha. O cofre não salva cópia nem agenda lembretes.',
    'Use a long, unique passphrase of at least 15 characters. Store it separately from the file. If you lose the phrase, the plan cannot be recovered. The vault keeps no copy and sets no reminders.'
  ), { id: 'cofre-dica' });
  const credentials = group(save);
  const phrase = password(credentials, 'frase', t('Nova frase do arquivo', 'New file passphrase'));
  const repeat = password(credentials, 'repetir', t('Confirme a frase', 'Confirm passphrase'));
  const saveButton = node('button', save, t('Baixar plano cifrado', 'Download encrypted plan'),
    { id: 'cofre-salvar', type: 'submit' });
  const open = form();
  node('h3', open, t('Abrir um plano salvo', 'Open a saved plan'));
  node('p', open, t('Ao abrir, os dados do arquivo substituem a ficha na tela. Confira a data e atualize o plano se necessário.',
    'Opening a file replaces the plan on screen. Check the review date and update the plan as needed.'));
  const source = group(open);
  const file = node('input', node('label', source, t('Arquivo .cofre', '.cofre file')), '', {
    id: 'cofre-arquivo', type: 'file', accept: '.cofre,application/octet-stream', required: true
  });
  const unlock = password(source, 'abrir-frase', t('Frase do arquivo salvo', 'Saved file passphrase'));
  const openButton = node('button', open, t('Abrir plano', 'Open plan'),
    { id: 'cofre-abrir', type: 'submit', className: 'secondary' });
  const status = node('p', root, '', { id: 'cofre-estado', className: 'result' });
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  const clear = node('button', root, t('Bloquear e limpar a tela', 'Lock and clear the screen'),
    { id: 'cofre-bloquear', className: 'secondary', type: 'button' });

  // V1 fixes all algorithms, iterations and lengths. Untrusted files cannot choose them.
  // Layout: 8-byte header (authenticated), 16-byte salt, 12-byte IV, AES-GCM ciphertext and tag.
  const utf8 = new TextEncoder();
  const header = utf8.encode('RMV360X1');
  const maxFileSize = 2048;
  const aes = iv => ({ name: 'AES-GCM', iv, additionalData: header, tagLength: 128 });
  const random = size => crypto.getRandomValues(new Uint8Array(size));
  async function derive(bytes, salt, usage) {
    let secret;
    try {
      secret = await crypto.subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveKey']);
    } finally {
      bytes.fill(0);
    }
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      secret, { name: 'AES-GCM', length: 256 }, false, [usage]
    );
  }
  function readPlan(data) {
    const record = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data));
    if (!record || typeof record !== 'object' || Object.keys(record).length !== fields.size) {
      throw new Error('Invalid record');
    }
    for (const [id, el] of fields) {
      const value = record[id];
      if (!value || typeof value !== 'string') throw new Error('Invalid value');
      if (el === date) {
        const trial = date.cloneNode();
        trial.value = value;
        if (trial.value !== value || !trial.validity.valid) throw new Error('Invalid date');
      } else if (!Array.from(el.options).some(option => option.value === value)) {
        throw new Error('Invalid choice');
      }
    }
    return record;
  }
  function download(parts) {
    const url = URL.createObjectURL(new Blob(parts, { type: 'application/octet-stream' }));
    const link = node('a', root, '', { href: url, download: 'plano-360x.cofre', hidden: true });
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  let generation = 0;
  function busy(value) {
    for (const el of [...save.elements, ...open.elements]) el.disabled = value;
  }
  function forget() {
    phrase.value = repeat.value = unlock.value = '';
  }
  function lock() {
    generation++;
    busy(false);
    save.reset();
    open.reset();
    forget();
    status.textContent = t('Cofre bloqueado. Tela limpa. Os arquivos baixados foram mantidos.',
      'Vault locked. Screen cleared. Downloaded files are unchanged.');
  }
  clear.addEventListener('click', lock);
  window.addEventListener('pagehide', lock);

  async function run(event) {
    event.preventDefault();
    const writing = event.currentTarget === save;
    if (saveButton.disabled || openButton.disabled) return;
    const input = writing ? phrase : unlock;
    let value = input.value.normalize('NFC');
    const selected = file.files[0];
    const matches = !writing || value === repeat.value.normalize('NFC');
    forget();
    if (Array.from(value.trim()).length < 15 || !matches) {
      status.textContent = matches
        ? t('Use ao menos 15 caracteres além dos espaços nas pontas.', 'Use at least 15 characters excluding outer spaces.')
        : t('As frases são diferentes. Digite as duas novamente.', 'Passphrases differ. Enter both again.');
      input.focus();
      return;
    }
    if (!writing && (!selected || selected.size <= 52 || selected.size > maxFileSize)) {
      status.textContent = t('Escolha um arquivo .cofre válido de até 2 KiB.', 'Choose a valid .cofre file up to 2 KiB.');
      return;
    }

    const task = ++generation;
    const bytes = utf8.encode(value);
    value = '';
    busy(true);
    status.textContent = t('Processando neste aparelho…', 'Working on this device…');
    let plain;
    try {
      if (writing) {
        const salt = random(16);
        const iv = random(12);
        const record = Object.fromEntries(Array.from(fields, ([id, el]) => [id, el.value]));
        plain = utf8.encode(JSON.stringify(record));
        const key = await derive(bytes, salt, 'encrypt');
        if (task !== generation) return;
        const sealed = await crypto.subtle.encrypt(aes(iv), key, plain);
        if (task !== generation) return;
        download([header, salt, iv, sealed]);
        status.textContent = t(
          'Download solicitado. Confira o arquivo e teste a abertura antes de depender dele. Bloqueie a tela ao terminar.',
          'Download requested. Check the file and test opening it before relying on it. Lock the screen when done.');
      } else {
        const packet = new Uint8Array(await selected.arrayBuffer());
        if (task !== generation) return;
        if (!header.every((byte, i) => packet[i] === byte)) throw new Error('Unknown format');
        const key = await derive(bytes, packet.slice(8, 24), 'decrypt');
        if (task !== generation) return;
        plain = new Uint8Array(await crypto.subtle.decrypt(aes(packet.slice(24, 36)), key, packet.slice(36)));
        if (task !== generation) return;
        const record = readPlan(plain);
        for (const [id, el] of fields) el.value = record[id];
        open.reset();
        status.textContent = t('Plano aberto acima. Para guardar alterações, baixe outro arquivo. Bloqueie ao terminar.',
          'Plan opened above. To save changes, download a new file. Lock when done.');
      }
    } catch {
      if (task !== generation) return;
      status.textContent = writing
        ? t('Não foi possível cifrar ou baixar. Verifique o navegador.', 'Cannot encrypt or download. Check your browser.')
        : t('Não foi possível abrir. Confira a frase e o arquivo original.', 'Cannot open. Check the passphrase and original file.');
    } finally {
      bytes.fill(0);
      plain?.fill(0);
      if (task === generation) {
        busy(false);
        forget();
      }
    }
  }
  save.addEventListener('submit', run);
  open.addEventListener('submit', run);
})();
