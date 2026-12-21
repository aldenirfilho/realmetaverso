(() => {
  'use strict';
  if (!window.REDE_360X) return;
  const {casos, agentes} = window.REDE_360X;
  const $ = id => document.getElementById(id);
  const perfis = new Map(agentes.map(a => [a.id, a]));
  const fichas = new Map(casos.map(c => [c.id, c]));
  const form = $('parecer');
  const normal = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const texto = (id, value) => { $(id).textContent = value; };
  const rotulo = c => c.volume === 'Extra' ? 'Suplemento' : 'Códice ' + c.volume;
  const link = (id, url, nome) => {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = nome;
    if ($(id).childNodes.length) $(id).append(' · ');
    $(id).append(a);
  };
  const volume = $('volume'), eixo = $('eixo'), termo = $('termo'), lista = $('lista');
  const ilustracoes = [
    [39, "medo", "Cartoon · The Diarrhea of Fear"],
    [41, "armas", "Cartoon · The Bronchoaspirative Investment in Weapons"],
    [78, "cimeira", "Cartoon · The Flush Summit"],
    [46, "paz", "Cartoon · Peace asked for the floor"],
    [36, "silencio", "Cartoon · The press's last roll"],
    [77, "clima", "Cartoon · The coal-fired flush"],
    [13, "veto", "Cartoon · Paper for whom?"],
    [66, "agua", "Scene · The dry side of the fence"],
    [24, "luz", "Scene · The lit city and the notebook in the dark"],
    [32, "fome", "Scene · The missing kilo"]
  ];
  const decisoes = [
    [[41, 38, 40], "kim-jong-un", "Kim Jong Un · The constitutional priority given to the arsenal"],
    [[22, 40, 69], "starmer-ajuda-internacional", "Keir Starmer · The trade-off between defense and international aid"],
    [[53, 57, 46], "vladimir-putin", "Vladimir Putin · The full-scale invasion of Ukraine"],
    [[36, 45, 37], "xi-jinping", "Xi Jinping · The Hong Kong security law"],
    [[33, 40, 77], "trump-paris", "Donald Trump · The US exit from the Paris Agreement"],
    [[40, 79, 82], "trump-oms", "Donald Trump · The US withdrawal from the WHO"],
    [[13, 79, 82], "bolsonaro-absorventes", "Jair Bolsonaro · The veto on distributing sanitary pads"],
    [[62, 66, 67], "modi-indo", "Narendra Modi · The announced suspension of the Indus treaty"]
  ];
  const chargesIA = [
    [[83, 20], "01-trono-de-papel", "The paper throne"],
    [[7, 73], "02-descarga-presidencial", "The presidential flush"],
    [[26, 83], "03-descarga-sem-sinal", "Flush with no signal"],
    [[33, 82], "04-privatizacao-da-descarga", "The privatization of the flush"],
    [[7, 33], "05-planilha-de-emergencia", "The emergency spreadsheet"],
    [[39, 45], "06-coletiva-de-descarga", "The flush press conference"],
    [[24, 26], "07-diarreia-de-torneiras", "The cloud came down"],
    [[84, 73], "08-enchente-de-decretos", "A flood of decrees"],
    [[5, 36], "09-microfone-no-ralo", "The drain asked for the floor"],
    [[7, 82], "10-auditoria-do-ralo", "The drain audit"],
    [[36, 73], "11-filtro-de-carimbos", "The rubber-stamp filter"],
    [[41, 83], "12-taxa-de-retorno", "The rate of return"],
    [[41, 83], "13-filtro-da-realidade", "The reality filter"],
    [[41, 7], "14-cano-da-mesa-diretora", "The Speaker's pipe"],
    [[20, 82], "15-rolo-tradutor", "The translator got clogged"],
    [[36, 83], "16-o-trem-do-rolo", "The roll train"],
    [[59], "17-tribunal-dos-sosias", "The court of look-alikes"],
    [[82, 83], "18-fantasmas-do-carimbo", "The ghosts of the rubber stamp"],
    [[36, 73], "19-corredor-de-espelhos", "The hall of mirrors"],
    [[76, 50], "20-a-mata-no-espelho", "The forest in the mirror"]
  ];
  const desfechos = [
    ['D1', 'AI leadership', [20, 24, 82]],
    ['D2', 'Digital dependence', [5, 26, 83]],
    ['D3', 'Power and classes', [24, 33, 84]],
    ['D4', 'Peace agreements', [39, 58, 60]],
    ['D5', 'Human data', [36, 50, 73]],
    ['D6', 'Access to study', [5, 24, 82]]
  ];
  const estudos = new Map([
    [14, ['oxigenio','Oxygen at the bedside']], [21,['antibioticos','Antibiotic review']],
    [26,['conexao','Access to appointments']], [30,['alimentos','Did the meal arrive?']],
    [74,['alimentos','Food security']], [82,['conexao','Measuring access']],
    [83,['conexao','Care without the network']]
  ]);
  let visiveis = [], atual = null;
  for (const [i, a] of agentes.entries()) {
    if (i === 0 || i === 5) {
      const h = document.createElement('h3');
      h.textContent = i === 0 ? 'In every round' : 'One specialty per round';
      $('perfis').append(h);
    }
    const d = document.createElement('details');
    const s = document.createElement('summary');
    s.textContent = String(i + 1).padStart(2,'0') + ' · ' + a.nome;
    d.append(s);
    for (const t of [a.pergunta, a.tarefa, 'Expected output · '+a.entrega, a.limite]) {
      const p = document.createElement('p'); p.textContent = t; d.append(p);
    }
    $('perfis').append(d);
    if (i >= 5) eixo.add(new Option(a.nome, a.id));
  }
  for (const v of new Set(casos.map(c => c.volume))) {
    volume.add(new Option(rotulo({volume:v}), v));
  }
  function avaliar() {
    const tem = nome => form.elements.namedItem(nome).checked;
    const risco = form.elements.namedItem('risco').value;
    if (risco === 'dano') return ['Pause the change and make amends','Call the local person in charge. Keep essential care going, offer a safe alternative and listen to the person affected. Before resuming, require a verified correction and a new human decision.'];
    if (risco !== 'avaliado') return ['Assess safety', 'Identify risks with the team and the people affected before proposing any intervention. Keep the essential service running while in doubt.'];
    if (!tem('fonte')) return ['Check the claim','Start from the card\'s source. Find the primary data and record its date, the population and what remains uncertain.'];
    if (!tem('voz')) return ['Hear who is missing','Include those who never reached the service. Offer a private way to disagree without losing access.'];
    if (!tem('limite')) return ['Set the safeguard','Record the time and money limit, who stops the action, who repairs the harm and which service must continue.'];
    if (!tem('revisao')) return ['Ask for human review','Bring the alternatives, the objections and the stop criterion to the responsible team. Wait for the decision before intervening.'];
    if (!tem('resultado')) return ['Follow the local trial','Keep to the agreed timeline. Compare the same shifts, record losses and check whether the cost shifted to someone else.'];
    if (!tem('retorno')) return ['Re-examine before scaling up','Look into missing feedback, uncertain results or any worsening. If there is harm, stop the change and arrange redress.'];
    return ['Decide on the next cycle','Report back the results, including uncertainties. The group can close, correct or propose a single new trial. Check local conditions again.'];
  }
  function atualizar() {
    if (!atual) return;
    const risco = form.elements.namedItem('risco');
    for (const nome of ['revisao','resultado','retorno']) {
      const el = form.elements.namedItem(nome);
      el.disabled = risco.value !== 'avaliado';
      if (el.disabled) el.checked = false;
    }
    const [titulo, proximo] = avaliar();
    texto('situacao', titulo); texto('passo', proximo);
    const respostas = ['Risco · '+form.querySelector('input[name=risco]:checked').parentElement.textContent.trim()];
    respostas.push(...Array.from(form.querySelectorAll('input[type=checkbox]'), el =>
      (el.checked ? '[assinalado] ' : '[unconfirmed] ') + el.parentElement.textContent.trim()));
    const instrucoes = atual.equipe.map((id,i) => {
      const a = perfis.get(id);
      return (i+1) + '. rede_' + id + ' · ' + a.nome + '\n' + a.pergunta + ' ' + a.tarefa +
        '\nExpected output · ' + a.entrega + '\n' + a.limite;
    });
    texto('roteiro', [
      'Restoration Network 360X · Card ' + atual.id + ' · ' + atual.titulo,
      rotulo(atual) + ' · ' + atual.origem,
      ...(atual.referencia && atual.referencia[1] !== atual.origem ? [atual.referencia.join(' · ')] : []),
      'Critical reading · ' + atual.revisao,
      'Proposta · ' + atual.reparo, 'Measure and limit · ' + atual.medida,
      'Statements by whoever filled in the card, without independent verification\n' + respostas.join('\n'),
      titulo + ' · ' + proximo,
      'Request to the coordinators · Run the first three profiles independently. Send disagreements to the specialist and to the person in charge of limits. Ask the last one for a synthesis that keeps the objections. Identify who actually answered. If a source or opinion is missing, state the gap. Do not invent results, take actions or use personal data.',
      ...instrucoes,
      'Local record to complete together\nPerson in charge and deadline ____\nLimits on hours and resources ____\nHow to keep the service going and repair harm ____\nBefore and after (part, total, period and losses) ____\nVoluntary account as an anonymous summary ____\nWhat remains unanswered ____\nHuman decision and review date ____',
      'https://aldenirfilho.github.io/realmetaverso/paradoxos/equilibrio/#p' + atual.id
    ].join('\n\n'));
    texto('aviso','');
  }
  function recalcular() {
    const a = Number($('peso').value);
    const antes = 40 + a*0.5, depois = 30 + a*0.5;
    const fmt = v => v.toLocaleString('pt-BR')+'%';
    $('antes').value = antes;
    $('depois').value = depois;
    texto('pesoA',fmt(a)); texto('pesoB',fmt(100-a));
    texto('taxaA',fmt(antes)); texto('taxaB',fmt(depois));
    texto('interpretacao','With this fixed composition, the rate falls by 10 percentage points. In the observed data, A\'s share went from 10% to 90%.');
  }
  $('peso').addEventListener('input',recalcular);
  function mostrar(c) {
    $('ficha').hidden = $('rodada').hidden = $('escolha').hidden = !c;
    if (atual !== c) {
      form.reset();
      $('peso').value = '50';
      $('roteiro').parentElement.open = false;
    }
    $('simpson').hidden = c?.id !== 82;
    if (c?.id === 82) recalcular();
    atual = c;
    if (!c) return;
    lista.value = String(c.id);
    const a = perfis.get(c.eixo);
    texto('origem', rotulo(c) + ' · Ficha ' + c.id);
    texto('caso', 'Ficha ' + c.id + ' · ' + a.nome);
    $('permalink').href = '#p' + c.id;
    for (const nome of ['titulo','revisao','reparo','medida']) texto(nome,c[nome]);
    texto('frente',a.nome); texto('pergunta',a.pergunta);
    texto('fontes','');
    if (c.pagina) {
      link('fontes','../#codice-'+c.volume.toLowerCase(),rotulo(c));
      link('fontes',c.origem.replace('https://aldenirfilho.github.io/realmetaverso/paradoxos/','../'),'Plate · PDF p. '+c.pagina);
    }
    if (c.referencia) link('fontes',c.referencia[1],c.referencia[0]);
    if (c.id === 14) link('fontes','#ensaio','Opinion on the queue');
    if (estudos.has(c.id)) {
      const [slug,nome] = estudos.get(c.id);
      link('fontes','../'+slug+'/',nome);
    }
    // Os três suplementos são associados por tema, fora da numeração dos Códices.
    const suplementos = {82: 'vi', 83: 'iv', 84: 'ix'};
    const missao = c.volume === 'Extra' ? suplementos[c.id] : c.volume.toLowerCase();
    if (missao) {
      const portal = 'https://aldenirfilho.github.io/projeto-360x-mundo/portal-do-acarau.html';
      link('fontes', portal + '?caso=' + c.id + '#missao-' + missao, 'Mission in Sobral · ' + missao.toUpperCase());
    }
    texto('ponte','Read together');
    link('ponte','../../agentes/#p-'+c.id,'Test the hypothesis with the Council');
    for (const [numero, destino, titulo] of ilustracoes) {
      if (c.id === numero) link('ponte','../diarreia/#'+destino,titulo);
    }
    for (const [numeros, destino, titulo] of decisoes) {
      if (numeros.includes(c.id)) link('ponte','../diarreia/#'+destino,titulo);
    }
    for (const [numeros, id, titulo] of chargesIA) {
      if (numeros.includes(c.id)) {
        link('ponte','../diarreia/#charge-'+id,'Charge · '+titulo);
      }
    }
    for (const [sigla, titulo, fichasLigadas] of desfechos) {
      if (fichasLigadas.includes(c.id)) {
        link('ponte','../desfechos/#'+sigla.toLowerCase(),'Mapa 360X · '+sigla+' · '+titulo);
      }
    }
    if (c.id === 82) link('ponte','../desfechos/#balanco','Simulate access by shift');
    if (c.id === 24) link('fontes','../desfechos/#d6','Update · 655 million without electricity in 2024');
    const par = fichas.get(c.conexao);
    link('ponte','#p'+par.id,par.id+' · '+par.titulo);
    $('anterior').disabled = c === visiveis[0];
    $('proxima').disabled = c === visiveis[visiveis.length-1];
    atualizar();
  }
  function filtrar(preferido) {
    const busca = normal(termo.value.trim());
    const num = /^#?\d+$/.test(busca) ? Number(busca.replace('#','')) : 0;
    visiveis = casos.filter(c => {
      if ((volume.value && volume.value !== c.volume) || (eixo.value && eixo.value !== c.eixo)) return false;
      if (num) return c.id === num;
      const hay = normal([c.titulo,c.revisao,c.reparo,c.medida,perfis.get(c.eixo).nome].join(' '));
      return busca.split(/\s+/).every(t => hay.includes(t));
    });
    lista.replaceChildren(...visiveis.map(c=>new Option(c.id+' · '+c.titulo,c.id)));
    const n = visiveis.length;
    texto('quantos', n ? n === 1 ? '1 ficha' : n+' fichas' : 'No cards. Try another term or clear the filters.');
    mostrar(visiveis.find(c=>c.id === preferido) || visiveis[0]);
  }
  function limpar() { termo.value = volume.value = eixo.value = ''; }
  function abrirHash() {
    const m = /^#p(\d+)$/.exec(location.hash);
    if (!m || !fichas.has(Number(m[1]))) return;
    const c = fichas.get(Number(m[1]));
    if (!visiveis.includes(c)) { limpar(); filtrar(c.id); } else mostrar(c);
    $('ficha').focus({preventScroll:true});
    $('ficha').scrollIntoView();
  }
  function escolher(c) {
    mostrar(c);
    history.replaceState(null,'','#p'+c.id);
  }
  for (const el of [termo,volume,eixo]) el.addEventListener('input',()=>{
    filtrar(atual?.id);
    history.replaceState(null,'',atual ? '#p'+atual.id : '#casos');
  });
  $('limpar').onclick = () => { limpar(); filtrar(14); history.replaceState(null,'','#casos'); termo.focus(); };
  lista.onchange = () => escolher(fichas.get(Number(lista.value)));
  for (const [nome,pulo] of [['anterior',-1],['proxima',1]]) {
    $(nome).onclick = () => {
      escolher(visiveis[visiveis.indexOf(atual)+pulo]);
      $('ficha').focus({preventScroll:true}); $('ficha').scrollIntoView();
    };
  }
  $('preparar').onclick = () => {
    $('rodada').scrollIntoView();
    form.querySelector('input[name=risco]:checked').focus({preventScroll:true});
  };
  form.addEventListener('change',atualizar);
  $('zerar').onclick = () => { form.reset(); atualizar(); };
  $('baixar').onclick = () => {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([$('roteiro').textContent],{type:'text/plain;charset=utf-8'}));
    a.href = url; a.download = 'rede-360x-ficha-'+atual.id+'.txt';
    document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  $('copiar').onclick = async () => {
    try { await navigator.clipboard.writeText($('roteiro').textContent); texto('aviso','Script copied.'); }
    catch { $('roteiro').parentElement.open = true; texto('aviso','Select the script text above or download the plan.'); }
  };
  $('filtros').hidden = false; $('reserva').hidden = true;
  filtrar(14);
  document.addEventListener('click',ev=>{
    const a = ev.target.closest('a[href^="#p"]');
    if (a && a.hash === location.hash && !ev.ctrlKey && !ev.metaKey) abrirHash();
  });
  window.addEventListener('hashchange',abrirHash);
  abrirHash();
})();
