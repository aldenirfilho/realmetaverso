(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (pt,en) => document.documentElement.lang === 'en' ? en : pt;
  const boxes = id => [...$(id).querySelectorAll('input[type="checkbox"]')];
  const selections = id => boxes(id).map(input => input.checked);
  const today = () => new Date().toISOString().slice(0,10);
  function download(filename, text, type='text/plain') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type:type+';charset=utf-8'}));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href),30000);
  }
  $('light').onclick = () => $('light').setAttribute('aria-pressed',document.documentElement.classList.toggle('light'));
  const language = () => {
    $('lang').href = document.documentElement.dataset.languagePeer + location.hash;
    if (/^#caso-[1-5]$/.test(location.hash)) $(location.hash.slice(1)).open = true;
  };
  language();
  window.addEventListener('hashchange',language);
  const cases = [...$('ocorreu').querySelectorAll('details')];
  $('close-all').onclick = () => {
    cases.forEach(d => d.open = false);
    cases[0].querySelector('summary').focus();
  };
  $('card').onclick = () => {
    // Give every reader the same reference card without recording the situation they opened.
    const lines = ['SOS · 360X · '+today(),document.querySelector('.danger').textContent,
      ...[...document.querySelectorAll('#sos .lead p')].map(el => el.textContent)];
    cases.forEach(d => lines.push(d.querySelector('summary').textContent.slice(2).trim(),
      d.querySelector('p').textContent,d.querySelector('a').href));
    lines.push($('evidencia').querySelector('p').textContent,
      ...[...$('evidencia').querySelectorAll('a')].map(a => a.href));
    download('SOS-360X.txt',lines.join('\n\n')+'\n');
  };

  function support() {
    const [a,b,optout,noAccess] = selections('trust');
    const loss = $('urgency').value === 'loss';
    let advice;
    if (loss) advice = t('Não espere a rede. Use um aparelho seguro e acione o banco ou o serviço afetado agora.',
      'Do not wait for your circle. Use a safe device and contact your bank or the affected service now.');
    else if (!optout || !noAccess) advice = t('Antes de combinar, confirme o direito de recusar e a privacidade da conta.',
      'Before agreeing, confirm the right to decline and the privacy of your account.');
    else {
      const person = a && $('helper-A').value === 'ready' ? 'A' : b && $('helper-B').value === 'ready' ? 'B' : '';
      advice = person ? t('Ligue para a pessoa ','Call person ')+person+
        t(' pelo contato já salvo. Ouça a opinião, confira em fonte independente e decida sem pressão.',
          ' at a previously saved number. Seek advice, verify independently and decide without pressure.') :
        t('Sem contato independente confirmado. Adie a operação. Você pode recusar a oferta.',
          'No independent contact confirmed. Defer the transaction. You can decline the offer.');
    }
    $('trusted').classList.toggle('urgent',loss);
    $('trusted').textContent = advice;
    $('agreement').disabled = loss || !optout || !noAccess || !(a || b);
  }
  $('rede').addEventListener('change',support);
  support();
  $('agreement').onclick = () => {
    const lines = [t('Meu acordo voluntário','My voluntary agreement')+' · 360X · '+today(),
      $('rede').querySelector('blockquote').textContent,
      ...boxes('trust').filter(b => b.checked).map(b => b.parentElement.textContent),
      $('rede').querySelectorAll('article')[1].querySelector('p').textContent,
      t('Em caso de perda, contate o banco agora, sem esperar pelos contatos.',
        'If a loss occurs, contact the bank now. Do not wait for your contacts.')];
    download('rede-360x.txt',lines.join('\n\n')+'\n');
  };

  const keys = ['collection','trigger','rights'];
  const plan = () => ({schema:'360x-succession-1',date:today(),
    collection:$('collection').value,trigger:$('trigger').value,rights:$('rights').value,
    checked:selections('succession')});
  let revision = 0;
  function updatePlan() {
    const d = plan();
    const handover = d.trigger === 'temporary' ?
      t('Defina o prazo de devolução. ','Set a return date. ') :
      t('Confirme o evento e a representação antes do acesso. ','Verify the event and authority before access. ');
    const pending = d.checked.filter(v => !v).length;
    let rule;
    if (d.rights === 'unknown') rule = t('Suspenda o acesso e a publicação até esclarecer as permissões.',
      'Hold access and publication until permissions are clear.');
    else if (d.collection === 'notes') rule = t('Acervo restrito. Separe itens pessoais e confirme cada permissão antes de transferir arquivos.',
      'Restricted collection. Separate personal items and check permissions individually before transferring files.');
    else if (d.rights === 'hold') rule = t('Limite a guarda à conservação autorizada. Não publique.',
      'Keep only what you are allowed to preserve. Do not publish.');
    else rule = t('Confira os limites da autorização por obra com quem responde pelo acervo. A ficha não libera a publicação.',
      'Check each work’s terms with the custodian. The record cannot authorize publication.');
    $('protocol').textContent = handover+rule+' '+t('Itens pendentes · ','Pending items · ')+pending+'/4.';
  }
  $('sucessao').addEventListener('change',e => {
    if (e.target === $('load-plan')) return;
    revision++;
    $('loaded').textContent = '';
    if (e.target === $('collection') || e.target === $('trigger')) {
      $('rights').value = 'unknown';
      boxes('succession').forEach(b => b.checked = false);
    } else if (e.target === $('rights')) {
      boxes('succession')[2].checked = false;
    }
    updatePlan();
  });
  updatePlan();
  $('save-plan').onclick = () => download('360x-'+$('collection').value+'-'+$('trigger').value+'.json',
    JSON.stringify(plan(),null,2)+'\n','application/json');
  $('load-plan').onchange = async () => {
    const file = $('load-plan').files[0];
    const id = ++revision;
    try {
      if (!file || !file.size || file.size > 2048) throw Error();
      const record = JSON.parse(await file.text());
      if (revision !== id) return;
      const expected = Object.keys(plan());
      if (!record || Object.keys(record).length !== expected.length ||
          !expected.every(key => Object.hasOwn(record,key)) || record.schema !== '360x-succession-1' ||
          typeof record.date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(record.date) ||
          new Date(record.date).toISOString().slice(0,10) !== record.date ||
          !Array.isArray(record.checked) || record.checked.length !== 4 ||
          record.checked.some(v => typeof v !== 'boolean') ||
          !keys.every(key => [...$(key).options].some(opt => opt.value === record[key]))) throw Error();
      keys.forEach(key => $(key).value = record[key]);
      boxes('succession').forEach((b,i) => b.checked = record.checked[i]);
      updatePlan();
      $('loaded').textContent = t('Ficha restaurada · ','Record restored · ')+record.date;
    } catch {
      if (revision === id) $('loaded').textContent = t('Ficha inválida. Mantivemos as escolhas atuais.',
        'Invalid record. Current choices were kept.');
    } finally {
      if (revision === id) $('load-plan').value = '';
    }
  };
  $('calendar').onclick = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const d = new Date();
    d.setDate(d.getDate()+90);
    const local = d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Realmetaverso//360X//PT','BEGIN:VEVENT',
      'UID:360x-archive-'+local+'@aldenirfilho.github.io','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+local,
      'SUMMARY:'+t('Revisar guarda do acervo 360X','Review 360X archive stewardship'),
      'DESCRIPTION:'+t('Restaurar uma cópia e verificar permissões.','Restore a copy and verify permissions.'),
      'END:VEVENT','END:VCALENDAR',''];
    download('revisao-360x.ics',lines.join('\r\n'),'text/calendar');
  };

  const exercises = [...document.querySelectorAll('.quiz')];
  function report() {
    const count = exercises.filter(el => el.dataset.solved === 'yes').length;
    $('course-progress').value = count;
    $('course-status').textContent = count+' / 3 · '+(count === 3 ? t('Prática concluída','Practice complete') :
      t('Questões resolvidas','Questions solved'));
  }
  for (const exercise of exercises) {
    const options = [...exercise.querySelectorAll('button')];
    options.forEach((button,i) => button.onclick = () => {
      const good = i === Number(exercise.dataset.answer);
      options.forEach(opt => opt.setAttribute('aria-pressed',opt === button));
      const output = exercise.querySelector('.response-text');
      output.className = 'response-text result'+(good?'':' urgent');
      output.textContent = (good ? t('Isso mesmo. ','That’s right. ') : t('Tente de novo. ','Try again. '))+exercise.dataset.why;
      exercise.dataset.solved = good ? 'yes' : 'no';
      report();
    });
  }
  $('restart').onclick = () => {
    for (const exercise of exercises) {
      exercise.dataset.solved = 'no';
      exercise.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed','false'));
      const output = exercise.querySelector('.response-text');
      output.textContent = '';
      output.className = 'response-text';
    }
    report();
  };
  report();
  document.documentElement.classList.add('ready');
  if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname === 'aldenirfilho.github.io')
    navigator.serviceWorker.register('/realmetaverso/sw.js',{scope:'/realmetaverso/'}).catch(()=>{});
})();
