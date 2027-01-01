(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const t = (pt, eng) => en ? eng : pt;
  const today = () => new Date().toISOString().slice(0,10);
  const fields = (data, keys) => data && typeof data === 'object' && !Array.isArray(data) &&
    Object.keys(data).length === keys.length && keys.every(key => Object.hasOwn(data,key));
  const hex = bytes => [...bytes].map(n => n.toString(16).padStart(2,'0')).join('');
  function save(name, data) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
    a.href = url;
    a.download = name+'.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url),30000);
  }
  async function read(file) {
    if (!file || !file.size || file.size > 2048) throw Error();
    return JSON.parse(await file.text());
  }
  $('light').onclick = () => $('light').setAttribute('aria-pressed',document.documentElement.classList.toggle('light'));
  const language = () => $('lang').href = document.documentElement.dataset.languagePeer + location.hash;
  window.addEventListener('hashchange',language);
  language();
  const films = [...document.querySelectorAll('video')];
  films.forEach(film => {
    // The Portuguese captions are part of the picture. Put optional tracks above them.
    for (const track of film.querySelectorAll('track')) {
      const align = () => {
        for (const cue of track.track.cues || []) {
          cue.snapToLines = false;
          cue.line = 2;
        }
      };
      track.addEventListener('load',align);
      align();
    }
    const frame = document.createElement('div');
    frame.className = 'player';
    const start = document.createElement('button');
    start.className = 'play';
    start.setAttribute('aria-label',t('Assistir a ','Play ')+film.getAttribute('aria-label'));
    start.textContent = '▶  '+t('Assistir','Play');
    film.before(frame);
    frame.append(film,start);
    film.controls = false;
    function reveal() {
      start.hidden = true;
      film.controls = true;
    }
    start.onclick = () => {
      reveal();
      film.focus();
      film.play().catch(() => { film.controls = true; });
    };
    film.onplay = () => {
      reveal();
      films.forEach(other => { if (other !== film) other.pause(); });
    };
  });

  // Fictional cases, no scores or identifying details.
  const scenarios = t([
    ['“Sou eu. Troquei de celular. Faz um Pix agora e não conta para ninguém?”',
     ['Pedir outro áudio como prova','Ligar para o contato antigo','Enviar um valor pequeno'],1,
     'Uma voz pode ser imitada. Ligue para um número que você já tinha. Se não conseguir contato, procure outra pessoa de confiança.'],
    ['“Aqui é do banco. Preciso do código que chegou para cancelar uma compra.”',
     ['Desligar e abrir o aplicativo oficial','Ler o código se souberem meu nome','Compartilhar a tela'],0,
     'Saber seu nome não comprova a identidade de quem ligou. Não compartilhe códigos ou a tela. Se já compartilhou, avise o banco agora.'],
    ['“Se você tem fé, doe hoje. Perguntar à comunidade seria falta de confiança.”',
     ['Doar para demonstrar boa vontade','Confiar no símbolo da campanha','Recusar a pressão e procurar a instituição'],2,
     'A fé não obriga ninguém a pagar ou guardar segredo. Confirme a campanha em um canal que você já conhecia. Você pode recusar mesmo que a campanha exista.'],
    ['A oferta acaba em dois minutos. O valor está certo, mas o destinatário do Pix mudou.',
     ['Pagar antes de acabar o desconto','Pausar e confirmar quem recebe','Pedir outro código ao mesmo contato'],1,
     'Um intermediário pode explicar a diferença. Procure a loja por conta própria e aguarde uma explicação verificável antes de pagar.'],
    ['Você já fez o Pix. Um perfil promete recuperar o dinheiro se receber uma taxa.',
     ['Acionar o banco imediatamente','Aguardar um dia para ver o que acontece','Pagar uma taxa menor'],0,
     'Contate o banco no aplicativo oficial, peça a análise pelo MED em caso de fraude e guarde os comprovantes em privado. A devolução não é garantida.']
  ],[
    ['“It’s me. My number changed. Send a Pix transfer now and keep it secret.”',
     ['Ask for another voice message as proof','Call the old number','Send a small amount'],1,
     'Voices can be imitated. Call a number you already had. If no one answers, check with another person you trust.'],
    ['“This is your bank. I need the code you received to cancel a purchase.”',
     ['Hang up and open the official app','Read the code if they know my name','Share my screen'],0,
     'Knowing your name does not prove who called. Never share codes or your screen. If you already did, tell your bank now.'],
    ['“If you have faith, donate today. Asking the community would show a lack of trust.”',
     ['Donate to show goodwill','Trust the campaign logo','Decline the pressure and contact the organization'],2,
     'Faith does not require payment or secrecy. Check via a channel you already know. You can decline even a genuine campaign.'],
    ['The deal expires in two minutes. The amount is correct but the Pix recipient has changed.',
     ['Pay before the discount expires','Pause and verify the recipient','Ask the same contact for another code'],1,
     'A payment intermediary might explain the difference. Contact the store independently and wait for a verifiable explanation before paying.'],
    ['You already sent a Pix transfer. Someone offers to recover the money for a fee.',
     ['Contact the bank immediately','Wait a day and see','Negotiate a lower fee'],0,
     'Contact your bank in its official app. Ask for a MED review for Pix fraud in Brazil and keep receipts private. Recovery is not guaranteed.']
  ]);
  function render(i, focus) {
    const [question,options,answer,explanation] = scenarios[i];
    $('stage').textContent = t('Situação ','Case ')+(i+1)+' / '+scenarios.length;
    $('scenario').textContent = question;
    $('choices').replaceChildren();
    $('feedback').hidden = true;
    $('next').disabled = true;
    $('next').textContent = i+1 === scenarios.length ? t('Treinar de novo','Practice again') : t('Próxima situação →','Next situation →');
    options.forEach((option,j) => {
      const button = document.createElement('button');
      button.textContent = option;
      button.setAttribute('aria-pressed','false');
      button.onclick = () => {
        for (const child of $('choices').children) child.setAttribute('aria-pressed',child === button);
        $('feedback').hidden = false;
        $('feedback').classList.toggle('urgent',answer !== j);
        $('feedback').textContent = (answer === j ? t('Boa escolha. ','Good choice. ') :
          t('Tente outra saída. ','Try another way. ')) + explanation;
        $('next').disabled = false;
      };
      $('choices').append(button);
    });
    $('next').onclick = () => render((i+1)%scenarios.length,true);
    if (focus) $('scenario').focus();
  }
  render(0,false);
  $('restart').onclick = () => render(0,true);

  const boxes = id => [...$(id).querySelectorAll('input[type="checkbox"]')];
  const controls = boxes('controls');
  function progress() {
    const missing = controls.filter(box => !box.checked);
    $('progress').value = controls.length - missing.length;
    $('gaps').textContent = $('progress').value+' / '+controls.length+' · '+(missing.length ?
      t('Próximo item a conferir — ','Next item to verify — ')+missing[0].parentElement.textContent :
      t('Revisão declarada concluída. Repita após mudanças ou incidentes.','Self-review complete. Repeat after changes or incidents.'));
  }
  progress();
  let loadID = 0;
  $('controls').onchange = () => { loadID++; $('restore-msg').textContent = ''; progress(); };
  $('clear').onclick = () => {
    controls.forEach(box => box.checked = false);
    $('restore').value = '';
    $('controls').onchange();
  };
  $('save').onclick = () => save('fortaleza-360x',{type:'360x-fortaleza-1',date:today(),items:controls.map(b => b.checked)});
  $('restore').onchange = async () => {
    const key = ++loadID;
    try {
      const data = await read($('restore').files[0]);
      if (key !== loadID) return;
      if (!fields(data,['type','date','items']) || data.type !== '360x-fortaleza-1' ||
          typeof data.date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
          new Date(data.date).toISOString().slice(0,10) !== data.date ||
          !Array.isArray(data.items) || data.items.length !== controls.length || data.items.some(x => typeof x !== 'boolean')) throw Error();
      controls.forEach((box,i) => box.checked = data.items[i]);
      progress();
      $('restore-msg').textContent = t('Revisão restaurada · ','Review restored · ')+data.date;
    } catch {
      if (key === loadID) $('restore-msg').textContent = t('Ficha inválida. As marcações foram mantidas.','Invalid record. Current selections were kept.');
    } finally { if (key === loadID) $('restore').value = ''; }
  };

  // One independent file per reviewer. Recusal always takes precedence.
  const validCode = code => typeof code === 'string' && /^[A-F0-9]{8}$/.test(code);
  function validReview(r, side) {
    return fields(r,['type','code','side','conflict','verdict']) && r.type === '360x-etica-1' &&
      validCode(r.code) && r.side === side && ['A','B'].includes(side) &&
      (r.conflict === 'no' ? ['support','reject','change','missing'].includes(r.verdict) :
      ['yes','unsure'].includes(r.conflict) && r.verdict === 'recuse');
  }
  $('create').onclick = () => {
    $('case').value = hex(crypto.getRandomValues(new Uint8Array(4))).toUpperCase();
    for (const key of ['side','conflict','verdict']) $(key).value = '';
    $('conflict').onchange();
  };
  $('conflict').onchange = () => {
    $('verdict').value = '';
    $('verdict').disabled = $('conflict').value !== 'no';
    $('opinion-msg').textContent = ['yes','unsure'].includes($('conflict').value) ?
      t('Registre o afastamento e solicite substituição.','Record recusal and request a replacement.') : '';
  };
  $('conflict').onchange();
  $('opinion').onclick = () => {
    const conflict = $('conflict').value;
    const form = {type:'360x-etica-1',code:$('case').value.trim().toUpperCase(),side:$('side').value,
      conflict,verdict:conflict === 'no' ? $('verdict').value : 'recuse'};
    if (!validReview(form,form.side)) {
      $('opinion-msg').textContent = t('Confira o código de oito caracteres (0–9, A–F) e as seleções.','Check the eight-character code (0–9, A–F) and selections.');
      return;
    }
    save('360x-'+form.code+'-'+form.side,form);
    $('opinion-msg').textContent = t('Ficha gerada. Entregue em privado à coordenação.','Record created. Return privately to the coordinator.');
  };
  let comparisonID = 0;
  for (const id of ['file-a','file-b','independent']) $(id).onchange = () => {
    comparisonID++;
    if (id !== 'independent') $('independent').checked = false;
    $('comparison').textContent = t('Compare após conferir a origem dos arquivos.','Compare after checking file origins.');
  };
  $('compare').onclick = async () => {
    const key = ++comparisonID;
    const display = msg => { if (key === comparisonID) $('comparison').textContent = msg; };
    try {
      const [a,b] = await Promise.all(['file-a','file-b'].map(id => read($(id).files[0])));
      if (!validReview(a,'A') || !validReview(b,'B') || a.code !== b.code) throw Error();
      if ([a,b].some(r => r.conflict !== 'no')) {
        display(t('Suspenda a revisão. Substitua quem declarou conflito ou dúvida.','Pause the review. Replace anyone reporting a conflict or uncertainty.'));
      } else if (!$('independent').checked) {
        display(t('Pendente. Confirme a independência e a versão antes de comparar.','Pending. Confirm independence and version before comparing.'));
      } else if (a.verdict !== b.verdict) {
        display(t('Divergência. Suspenda a decisão e peça um terceiro parecer independente.','Disagreement. Hold the decision and seek a third independent opinion.'));
      } else {
        const actions = {
          support:t('Ambos consideram a proposta fundamentada. A decisão humana ainda é necessária.','Both find the proposal supported. A human decision is still required.'),
          change:t('Ambos pedem correções. Corrija e submeta uma nova versão.','Both request changes. Correct and resubmit a new version.'),
          reject:t('Ambos recomendam recusa. Suspenda o processo e ofereça recurso.','Both recommend declining. Pause the process and allow an appeal.'),
          missing:t('Faltam evidências. Adie a decisão e reúna as fontes.','Evidence missing. Defer the decision and gather sources.')
        };
        display(a.code+' · '+actions[a.verdict]);
      }
    } catch { display(t('Selecione duas fichas válidas A e B do mesmo caso.','Choose valid A and B records for the same case.')); }
  };

  let match = 'unchecked', attempt = 0;
  $('archive').onchange = async () => {
    const key = ++attempt;
    match = 'unchecked';
    const file = $('archive').files[0];
    $('match').textContent = '';
    if (!file) return;
    try {
      if (!file.size || file.size > 2000000 || !crypto.subtle) throw Error();
      const hash = hex(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())));
      if (attempt !== key) return;
      const ok = hash === $('checksum').textContent;
      match = ok ? 'match' : 'mismatch';
      $('match').textContent = ok ? t('Os bytes coincidem com o ZIP desta edição. Abra e confira os itens.','The bytes match this edition. Open and check each item.') :
        t('Cópia diferente. Preserve as versões e confira a origem antes de usar.','Different copy. Keep both versions and verify their origin before use.');
    } catch {
      if (key === attempt) $('match').textContent = t('Falha na leitura. Use o ZIP da Arca de até 2 MB em HTTPS.','Read failed. Use the Ark ZIP up to 2 MB over HTTPS.');
    }
  };
  $('log').onclick = () => save('360x-arca',{type:'360x-arca-1',date:today(),expected:$('checksum').textContent,
    comparison:match,copies:boxes('custody')[0].checked,remoteAndOffline:boxes('custody')[1].checked,
    succession:boxes('custody')[2].checked,opened:boxes('custody')[3].checked});

  document.documentElement.classList.add('ready');
  if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname === 'aldenirfilho.github.io')
    navigator.serviceWorker.register('/realmetaverso/sw.js',{scope:'/realmetaverso/'}).catch(()=>{});
})();
