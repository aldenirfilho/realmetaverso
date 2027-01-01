(() => {
  'use strict';
  const el = id => document.getElementById('pt-' + id);
  const tema = el('tema'), formato = el('formato'), form = el('form');
  const a = el('interesse'), b = el('concorrencia'), fonte = el('fonte');
  const limpar = t => t.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g,' ').trim().slice(0,100);
  let origem=null, mexeu=false;
  form.addEventListener('input',()=>{mexeu=true});
  form.querySelectorAll('[data-tema]').forEach(b=>b.addEventListener('click',()=>{mexeu=true}));
  document.addEventListener('radar-nota',event=>{
    if(mexeu)return;
    origem=event.detail;
    tema.value=limpar(origem.titulo);
    montar();
  });
  function roteiro() {
    const creditos=origem?'\n\nNOTÍCIA DE ORIGEM\n'+origem.nota+'\n'+origem.fonte+'\n'+origem.edicao:'';
    return el('texto').innerText+'\n'+el('projeto').href+creditos;
  }
  const projetos = {
    nexus: ['NEXUS 360X','../../nexus-360x/'],
    honra: ['A honra acima do poder','../../honra-acima-do-poder/'],
    paradoxo: ['Paradoxos Inexoráveis','../../paradoxos/'],
    cinema: ['CINEMA 360X','../../cinema-360x/#oficina']
  };
  const temas = [
    [/clima|chuva|tempo|temperatura|el nino|seca|calor|tempestade|enchente/, 'paradoxo',
      'por que a previsão muda?', 'Compare dois boletins para a mesma cidade e a mesma hora.',
      'Qual foi o horário de emissão de cada boletim?', 'O que a estação local registrou no fim do dia?',
      'Se houver diferença entre bairros, investigue a cobertura das estações de medição.'],
    [/flamengo|corinthians|palmeiras|futebol|brasileir|\bcopa\b|haaland|campeonato|time |serie a|libertadores/, 'honra',
      'o que um placar deixa de fora?', 'Escolha um lance decisivo e reconstrua a sequência com a súmula oficial.',
      'Qual decisão mudou a partida?', 'O que dizem o regulamento e as duas equipes?',
      'Se a polêmica continuar, acompanhe o desfecho no boletim da competição.'],
    [/chat\s*gpt|gemini|\bia\b|artificial|claude|openai|\bgpt\b|robo/, 'nexus',
      'como conferir uma resposta convincente?', 'Faça uma pergunta com resposta verificável e abra a fonte original ao lado da resposta.',
      'A referência existe e sustenta a afirmação?', 'O resultado muda quando a pergunta ganha uma data e um lugar?',
      'Se surgir uma divergência, repita o teste em outra ferramenta com a mesma pergunta.'],
    [/aposta|betano|bet365|superbet|cassino|loteria|mega.sena|mega da virada/, 'honra',
      'quem ganha com a promessa de prêmio?', 'Use um exemplo fictício de custo acumulado e compare com as condições publicadas.',
      'Quais despesas ficam fora da publicidade?', 'Como a empresa informa os riscos de perda?',
      'Se o anúncio omitir condições relevantes, procure a autoridade reguladora e peça resposta à empresa.'],
    [/ouro|prata|dolar|preco|economia|gasolina|imposto|juros|salario|divida|dinheiro|bolsa familia/, 'nexus',
      'o que muda no orçamento de uma família?', 'Compare dois valores da mesma série oficial, com unidade e data visíveis.',
      'O dado foi corrigido pela inflação?', 'Quem sente a diferença primeiro e por quê?',
      'Se a próxima divulgação mudar a tendência, refaça a comparação com a mesma metodologia.'],
    [/youtube|netflix|filme|serie|cinema|streaming|game|jogo|gta|roblox|tiktok/, 'cinema',
      'o que faz uma história circular?', 'Compare uma cena descrita em palavras com a promessa feita na divulgação.',
      'Qual é a expectativa criada pelo título?', 'Que recorte do público aparece nas métricas?',
      'Se a discussão persistir, compare o interesse antes e depois do lançamento.'],
    [/elei|voto|tse|governo|president|lula|bolsonaro|politica/, 'honra',
      'como verificar o que circula nas redes?', 'Recupere a declaração completa e situe a fala na linha do tempo.',
      'O que o documento oficial realmente registra?', 'A pessoa citada teve espaço para responder?',
      'Se houver uma decisão oficial, compare o texto final com a proposta original.'],
    [/saude|sus\b|doenca|covid|vacina|virus|hospital|medicina|epidemia|dengue/, 'paradoxo',
      'o que um boletim de saúde pode revelar?', 'Abra o boletim oficial e destaque o período, o território e a população estudada.',
      'O dado mede casos, internações ou óbitos?', 'Há atraso de notificação ou mudança de critério?',
      'Se o próximo boletim confirmar a mudança, procure um epidemiologista para discutir as limitações.'],
    [/./, 'paradoxo',
      'o que está por trás dessa busca?', 'Mostre a pergunta de um leitor e localize um registro público que ajude a respondê-la.',
      'Qual é a origem da informação que está circulando?', 'Que evidência poderia mudar essa interpretação?',
      'Se o interesse persistir por mais uma semana, investigue como o tema afeta uma comunidade local.']
  ];
  function atualizarLinks() {
    for (const id of ['br','global']) {
      const u = new URL('https://trends.google.com/trends/explore');
      u.searchParams.set('hl','pt-BR');
      u.searchParams.set('date','now 7-d');
      if (id === 'br') u.searchParams.set('geo','BR');
      u.searchParams.set('q', limpar(tema.value));
      el(id).href = u.href;
      el(id).target = '_blank';
      el(id).rel = 'noopener noreferrer';
    }
  }
  function invalidar() {
    el('aviso').textContent = 'Dados alterados. Use “Montar roteiro” para atualizar o rascunho.';
    el('copiar').disabled = true;
    el('produzir').disabled = true;
  }
  function editarTema() {
    origem=null;
    el('origem').hidden=true;
    a.value = b.value = fonte.value = '';
    atualizarLinks();
    invalidar();
  }
  function montar() {
    const t = limpar(tema.value);
    if (!t) { tema.focus(); return; }
    const chave = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    let [,projeto,gancho,cena,p1,p2,continua] = temas.find(([rx]) => rx.test(chave));
    if(origem){
      projeto=({'Tecnologia e IA':'nexus','Flamengo':'honra','Economia':'nexus'})[origem.editoria]||'paradoxo';
      gancho='o que muda para quem vive essa situação?';
      cena='Abra a publicação de '+origem.fonte.split(' (')[0]+'. Mostre a data e explique um fato em linguagem simples.';
      p1='Quem é diretamente afetado e o que já foi confirmado?';
      p2='Qual informação ainda depende de confirmação ou de uma nova medição?';
      continua='Acompanhe uma atualização da fonte e verifique se ela muda a conclusão da primeira reportagem.';
    }
    const doc = formato.value === 'doc';
    el('duracao').textContent = formato.selectedOptions[0].textContent + ' · Rascunho';
    el('titulo').textContent = t + ' — ' + gancho;
    const haDados = a.value !== '' && b.value !== '' && fonte.value.trim() !== '';
    el('status').textContent = haDados
      ? (Number(a.value) >= 50 && Number(b.value) <= 35 ? 'Oportunidade para testar segundo os dados informados.' : 'Fora dos critérios de oportunidade desta oficina.')
      : 'Oportunidade sem classificação. Preencha as duas notas e as fontes para avaliar.';
    el('nota').hidden = !haDados;
    el('nota').textContent = haDados ? 'Interesse ' + a.value + '/100 · Concorrência ' + b.value + '/100 · ' + fonte.value.trim() : '';
    const inicio = 'Pergunte ao público “' + t + ' — ' + gancho + '”';
    const cenas = doc ? [
      ['0:00 – 0:40',inicio + ' Apresente uma situação concreta.'],
      ['0:40 – 2:00',cena],
      ['2:00 – 4:00','Ouça uma fonte que conheça o assunto. Pergunte “' + p1 + '”'],
      ['4:00 – 6:30','Busque uma segunda fonte independente. Investigue “' + p2 + '”'],
      ['6:30 – 8:00','Retome a cena inicial. Mostre o que foi possível verificar, os limites e onde consultar os registros.']
    ] : [
      ['0 – 5 s',inicio],
      ['5 – 30 s',cena + ' Exiba a origem e a data.'],
      ['30 – 45 s','Responda com um fato confirmado e deixe uma questão em aberto. Indique a fonte na descrição.']
    ];
    el('cenas').replaceChildren(...cenas.map(([tempo,acao]) => {
      const li = document.createElement('li'), marca = document.createElement('strong');
      marca.textContent = tempo;
      li.append(marca,' ' + acao);
      return li;
    }));
    el('perguntas').replaceChildren(...[p1,p2].map(q => {
      const li = document.createElement('li');
      li.textContent = q;
      return li;
    }));
    el('proxima').textContent = continua;
    el('projeto').textContent = projetos[projeto][0];
    el('projeto').href = projetos[projeto][1];
    el('copiar').disabled = false;
    el('produzir').disabled = false;
    el('aviso').textContent = '';
    atualizarLinks();
  }
  el('produzir').addEventListener('click',()=>{
    const plano={
      criado:Date.now(),titulo:el('titulo').textContent,
      texto:roteiro(),formato:formato.value
    };
    try{
      sessionStorage.setItem('rmv-radar-pauta-v1',JSON.stringify(plano));
      location.assign('../../cinema-360x/?origem=radar#producao');
    }catch{
      el('aviso').textContent='O navegador impediu a transferência. Copie o roteiro e cole na sinopse do CINEMA 360X.';
    }
  });
  el('copiar').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(roteiro());
      el('aviso').textContent = 'Roteiro copiado.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el('texto'));
      const selecao = window.getSelection();
      if (selecao) { selecao.removeAllRanges(); selecao.addRange(range); }
      el('aviso').textContent = 'Use a opção Copiar do aparelho para copiar o texto selecionado.';
    }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    montar();
    if (limpar(tema.value)) el('titulo').focus();
  });
  form.addEventListener('invalid', e => { if (el('criterios').contains(e.target)) el('criterios').open = true; }, true);
  tema.addEventListener('input',editarTema);
  [a,b,fonte,formato].forEach(no => no.addEventListener('input',invalidar));
  form.querySelectorAll('[data-tema]').forEach(botao => botao.addEventListener('click', () => {
    tema.value = botao.dataset.tema;
    editarTema();
    montar();
  }));
  tema.value = limpar(new URLSearchParams(location.search).get('q') || '') || 'ChatGPT';
  el('oficina').hidden = false;
  montar();
})();
