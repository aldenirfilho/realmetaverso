// Central e biblioteca adaptadas do protótipo CINEMA 360X.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const studios = [
    ['REALMETAVERSO FILMS', 'Fantasia e mundos narrativos'],
    ['NEXUS FILMS', 'Ciência e dilemas tecnológicos'],
    ['HIPÓCRATES MEDICAL STUDIOS', 'Educação científica'],
    ['HUMANIDADE DOCUMENTÁRIOS', 'Solidariedade e ambiente'],
    ['ORION FILMS', 'Astronomia e ficção especulativa'],
    ['ANIMATION 360X', 'Animação e comédia'],
    ['LUMEN FILMS', 'Fé e filosofia'],
  ];
  const films = [
    ['A Grande Cisão', 'Fantasia'],
    ['NEXUS — O Despertar', 'Ficção científica'],
    ['A Honra Acima do Poder', 'Documentário'],
    ['Entre a Vida e o Tempo', 'Documentário'],
    ['Os Guardiões da Terra', 'Documentário'],
    ['Paradoxos Inexoráveis', 'Ficção científica'],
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
      .filter((x) => $('filter').value === 'Todos' || x[1] === $('filter').value)
      .forEach((x) => card($('films'), x[0], x[1] + ' · Conceito em desenvolvimento'));
  }
  $('filter').onchange = showFilms;
  showFilms();
  let projects = [];
  try {
    projects = JSON.parse(localStorage.getItem('cinema-projects') || '[]');
  } catch {}
  function save() {
    try {
      localStorage.setItem('cinema-projects', JSON.stringify(projects));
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
      ? 'Salvo na biblioteca deste navegador.'
      : 'Sem acesso ao armazenamento. Baixe o TXT antes de sair.';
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
    if (!projects.length) $('library').textContent = 'Nenhum projeto salvo.';
    projects.forEach((p, i) => {
      let a = card($('library'), p.title, p.genre + ' · ' + p.duration);
      let b = document.createElement('button');
      b.textContent = 'Abrir plano';
      b.onclick = () => {
        abrir(p);
      };
      let d = document.createElement('button');
      d.textContent = 'Excluir';
      d.onclick = () => {
        if (confirm('Excluir projeto local?')) {
          projects.splice(i, 1);
          if (!save()) alert('Não foi possível salvar esta mudança neste navegador.');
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
    p.plan = `CINEMA 360X — ${p.title}\nGênero: ${p.genre}\nDuração: ${p.duration}\nFormato: ${$('formato').value}\nÁudio: ${$('audio').value}\nSinopse: ${$('sinopse').value}\n\nESTRUTURA\n1. Abertura: apresentar cenário e tema.\n2. Desenvolvimento: explorar conflito ou conceito.\n3. Encerramento: resolução e mensagem central.\n\nPROMPT BASE\nCriar sequência audiovisual em ${$('formato').value}, gênero ${p.genre}, baseada na sinopse acima. Manter continuidade visual, áudio ${$('audio').value}, iluminação coerente e transições naturais.\n\nREVISÃO: verificar fatos, consentimento, licenças e créditos.`;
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
    a.download = 'cinema360x-plano.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  let tasks = [
    'Propósito e público',
    'Roteiro',
    'Storyboard',
    'Identidade visual',
    'Cenas',
    'Áudio',
    'Auditoria',
    'Edição',
    'Legendas e créditos',
    'Publicação',
  ];
  let states = [];
  try {
    states = JSON.parse(localStorage.getItem('cinema-checks') || '[]');
  } catch {}
  if (!Array.isArray(states)) states = [];
  function update() {
    let n = tasks.filter((_, i) => states[i]).length;
    $('progress').value = n;
    $('count').textContent = n + ' de 10 etapas concluídas';
    try {
      localStorage.setItem('cinema-checks', JSON.stringify(states));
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
})();
