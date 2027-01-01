// Central e biblioteca adaptadas do protótipo CINEMA 360X.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // The Daily Radar draft may retain the Portuguese source text.
  const duration=$('duracao');
  if(![...duration.options].some(o=>o.value==='8 minutes')){
    duration.add(new Option('8 minutes','8 minutes'),duration.options.length-1);
  }
  function receiveDraft() {
    if(location.hash!=='#producao'||new URLSearchParams(location.search).get('origem')!=='radar')return;
    const id='rmv-radar-pauta-v1';
    let draft;
    try {
      draft=JSON.parse(sessionStorage.getItem(id));
      sessionStorage.removeItem(id);
    }catch{}
    try{history.replaceState(null,'',location.pathname+'#producao')}catch{}
    if(!draft||!Number.isFinite(draft.criado)||draft.criado>Date.now()||Date.now()-draft.criado>600000||
       !['doc','short'].includes(draft.formato)||typeof draft.titulo!=='string'||draft.titulo.length>300||
       typeof draft.texto!=='string'||!draft.texto.trim()||draft.texto.length>15000) {
      $('localStatus').textContent='The draft is not available in this tab. Return to the Radar story workshop and try again.';
      return;
    }
    if(($('titulo').value||$('sinopse').value)&&!confirm('Replace the form fields with the Radar draft?'))return;
    const doc=draft.formato==='doc';
    $('titulo').value=draft.titulo;
    $('sinopse').value=draft.texto;
    $('genero').value=doc?'Documentary':'Education';
    $('formato').value=doc?'16:9':'9:16';
    duration.value=doc?'8 minutes':'45 seconds';
    $('output').textContent=draft.texto;
    $('export').disabled=false;
    $('localStatus').textContent='Radar 360X preview. The original draft may be in Portuguese. Review its synopsis and sources. The project is saved only when you generate the plan.';
  }
  const studios = [
    ['REALMETAVERSO FILMS', 'Fantasy and narrative worlds'],
    ['NEXUS FILMS', 'Science and technological dilemmas'],
    ['HIPÓCRATES MEDICAL STUDIOS', 'Science education'],
    ['HUMANITY DOCUMENTARIES', 'Solidarity and the environment'],
    ['ORION FILMS', 'Astronomy and speculative fiction'],
    ['ANIMATION 360X', 'Animation and comedy'],
    ['LUMEN FILMS', 'Faith and philosophy'],
  ];
  const films = [
    ['The Great Schism', 'Fantasy'],
    ['NEXUS — The Awakening', 'Science fiction'],
    ['Honor Above Power', 'Documentary'],
    ['Between Life and Time', 'Documentary'],
    ['The Guardians of Earth', 'Documentary'],
    ['Inexorable Paradoxes', 'Science fiction'],
  ];
  function card(parent, title, desc) {
    let a = document.createElement('article');
    a.className = 'card';
    let h = document.createElement('h3');
    h.textContent = title;
    let p = document.createElement('p');
    p.textContent = desc;
    a.append(h, p);
    parent.append(a);
    return a;
  }
  studios.forEach((x) => card($('studios'), ...x));
  function showFilms() {
    $('films').replaceChildren();
    films
      .filter((x) => $('filter').value === 'All' || x[1] === $('filter').value)
      .forEach((x) => card($('films'), x[0], x[1] + ' · Concept in development'));
  }
  $('filter').onchange = showFilms;
  showFilms();
  let projects = [];
  try {
    projects = JSON.parse(localStorage.getItem('cinema-projects-en') || '[]');
  } catch {}
  function save() {
    try {
      localStorage.setItem('cinema-projects-en', JSON.stringify(projects));
      return true;
    } catch {
      return false;
    }
  }
  if (!Array.isArray(projects)) projects = [];
  function adicionar(p) {
    if (!projects.some((x) => x.plan === p.plan)) projects.unshift(p);
    const ok = save();
    library();
    return ok
      ? 'Saved in this browser’s library.'
      : 'Storage unavailable. Download the TXT before leaving.';
  }
  function abrir(p) {
    $('output').textContent = p.plan;
    $('export').disabled = false;
    $('localStatus').textContent = '';
    if (p.synopsis) {
      $('titulo').value = p.title;
      $('sinopse').value = p.synopsis;
      $('genero').value = p.genre;
      $('duracao').value = p.duration;
      $('formato').value = p.ratio;
      $('audio').value = p.audio;
    }
    location.hash = 'producao';
  }
  function library() {
    $('library').replaceChildren();
    if (!projects.length) $('library').textContent = 'No saved projects.';
    projects.forEach((p, i) => {
      let a = card($('library'), p.title, p.genre + ' · ' + p.duration);
      let b = document.createElement('button');
      b.textContent = 'Open plan';
      b.onclick = () => {
        abrir(p);
      };
      let d = document.createElement('button');
      d.textContent = 'Delete';
      d.onclick = () => {
        if (confirm('Delete this local project?')) {
          projects.splice(i, 1);
          if (!save()) alert('Could not save this change in this browser.');
          library();
        }
      };
      a.append(b, ' ', d);
    });
  }
  library();
  $('form').onsubmit = (e) => {
    e.preventDefault();
    let p = { title: $('titulo').value, genre: $('genero').value, duration: $('duracao').value };
    p.plan = `CINEMA 360X — ${p.title}\nGenre: ${p.genre}\nDuration: ${p.duration}\nFormat: ${$('formato').value}\nAudio: ${$('audio').value}\nSynopsis: ${$('sinopse').value}\n\nSTRUCTURE\n1. Opening: present the setting and theme.\n2. Development: explore the conflict or concept.\n3. Ending: resolution and central message.\n\nBASE PROMPT\nCreate an audiovisual sequence in ${$('formato').value}, genre ${p.genre}, based on the synopsis above. Maintain visual continuity, audio ${$('audio').value}, consistent lighting and natural transitions.\n\nREVIEW: verify facts, consent, licenses and credits.`;
    p.synopsis = $('sinopse').value;
    p.ratio = $('formato').value;
    p.audio = $('audio').value;
    $('output').textContent = p.plan;
    $('export').disabled = false;
    $('localStatus').textContent = adicionar(p);
  };
  $('export').onclick = () => {
    let u = URL.createObjectURL(new Blob([$('output').textContent], { type: 'text/plain;charset=utf-8' }));
    let a = document.createElement('a');
    a.href = u;
    a.download = 'cinema360x-plan.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  let tasks = [
    'Purpose and audience',
    'Script',
    'Storyboard',
    'Visual identity',
    'Scenes',
    'Audio',
    'Audit',
    'Editing',
    'Subtitles and credits',
    'Publication',
  ];
  let states = [];
  try {
    states = JSON.parse(localStorage.getItem('cinema-checks-en') || '[]');
  } catch {}
  if (!Array.isArray(states)) states = [];
  function update() {
    let n = tasks.filter((_, i) => states[i]).length;
    $('progress').value = n;
    $('count').textContent = n + ' of 10 stages complete';
    try {
      localStorage.setItem('cinema-checks-en', JSON.stringify(states));
    } catch {}
  }
  tasks.forEach((t, i) => {
    let l = document.createElement('label'),
      c = document.createElement('input');
    c.type = 'checkbox';
    c.checked = !!states[i];
    c.onchange = () => {
      states[i] = c.checked;
      update();
    };
    l.append(c, ' ' + t);
    $('checks').append(l);
  });
  update();
  globalThis.CineEstudio = { adicionar };
  receiveDraft();
})();

