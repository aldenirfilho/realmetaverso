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
    [39, "medo", "Charge · A Diarreia do Medo"],
    [41, "armas", "Charge · O Investimento Broncoaspirativo em Armas"],
    [78, "cimeira", "Charge · A Cúpula da Descarga"],
    [46, "paz", "Charge · A paz pediu a palavra"],
    [36, "silencio", "Charge · O último rolo da imprensa"],
    [77, "clima", "Charge · A descarga a carvão"],
    [13, "veto", "Charge · Papel para quem?"],
    [66, "agua", "Cena · O lado seco da cerca"],
    [24, "luz", "Cena · A cidade acesa e o caderno no escuro"],
    [32, "fome", "Cena · O quilo que falta"]
  ];
  const decisoes = [
    [[41, 38, 40], "kim-jong-un", "Kim Jong Un · A prioridade constitucional dada ao arsenal"],
    [[22, 40, 69], "starmer-ajuda-internacional", "Keir Starmer · A troca entre defesa e ajuda internacional"],
    [[53, 57, 46], "vladimir-putin", "Vladimir Putin · A invasão em grande escala da Ucrânia"],
    [[36, 45, 37], "xi-jinping", "Xi Jinping · A lei de segurança de Hong Kong"],
    [[33, 40, 77], "trump-paris", "Donald Trump · A saída dos EUA do Acordo de Paris"],
    [[40, 79, 82], "trump-oms", "Donald Trump · A retirada americana da OMS"],
    [[13, 79, 82], "bolsonaro-absorventes", "Jair Bolsonaro · O veto à distribuição de absorventes"],
    [[62, 66, 67], "modi-indo", "Narendra Modi · A suspensão anunciada do tratado do Indo"]
  ];
  const chargesIA = [
    [[83, 20], "01-trono-de-papel", "O trono de papel"],
    [[7, 73], "02-descarga-presidencial", "A descarga presidencial"],
    [[26, 83], "03-descarga-sem-sinal", "Descarga sem sinal"],
    [[33, 82], "04-privatizacao-da-descarga", "A privatização da descarga"],
    [[7, 33], "05-planilha-de-emergencia", "A planilha de emergência"],
    [[39, 45], "06-coletiva-de-descarga", "A coletiva de descarga"],
    [[24, 26], "07-diarreia-de-torneiras", "A nuvem desceu"],
    [[84, 73], "08-enchente-de-decretos", "Enchente de decretos"],
    [[5, 36], "09-microfone-no-ralo", "O ralo pediu a palavra"],
    [[7, 82], "10-auditoria-do-ralo", "A auditoria do ralo"],
    [[36, 73], "11-filtro-de-carimbos", "O filtro de carimbos"],
    [[41, 83], "12-taxa-de-retorno", "A taxa de retorno"],
    [[41, 83], "13-filtro-da-realidade", "O filtro da realidade"],
    [[41, 7], "14-cano-da-mesa-diretora", "O cano da Mesa Diretora"],
    [[20, 82], "15-rolo-tradutor", "O tradutor entupiu"],
    [[36, 83], "16-o-trem-do-rolo", "O trem do rolo"],
    [[59], "17-tribunal-dos-sosias", "O tribunal dos sósias"],
    [[82, 83], "18-fantasmas-do-carimbo", "Os fantasmas do carimbo"],
    [[36, 73], "19-corredor-de-espelhos", "O corredor de espelhos"],
    [[76, 50], "20-a-mata-no-espelho", "A mata no espelho"]
  ];
  const desfechos = [
    ['D1', 'Liderança em IA', [20, 24, 82]],
    ['D2', 'Dependência digital', [5, 26, 83]],
    ['D3', 'Energia e aulas', [24, 33, 84]],
    ['D4', 'Acordos de paz', [39, 58, 60]],
    ['D5', 'Dados humanos', [36, 50, 73]],
    ['D6', 'Acesso ao estudo', [5, 24, 82]]
  ];
  const estudos = new Map([
    [14, ['oxigenio','Oxigênio no leito']], [21,['antibioticos','Revisão de antibióticos']],
    [26,['conexao','Acesso à consulta']], [30,['alimentos','A refeição chegou?']],
    [74,['alimentos','Segurança alimentar']], [82,['conexao','Medir acesso']],
    [83,['conexao','Atendimento sem rede']]
  ]);
  let visiveis = [], atual = null;
  for (const [i, a] of agentes.entries()) {
    if (i === 0 || i === 5) {
      const h = document.createElement('h3');
      h.textContent = i === 0 ? 'Em toda rodada' : 'Uma especialidade por rodada';
      $('perfis').append(h);
    }
    const d = document.createElement('details');
    const s = document.createElement('summary');
    s.textContent = String(i + 1).padStart(2,'0') + ' · ' + a.nome;
    d.append(s);
    for (const t of [a.pergunta, a.tarefa, 'Entrega esperada · '+a.entrega, a.limite]) {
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
    if (risco === 'dano') return ['Pausar a mudança e reparar','Acione o responsável local. Mantenha o atendimento essencial, ofereça uma alternativa segura e ouça a pessoa atingida. Antes de retomar, exija correção verificada e nova decisão humana.'];
    if (risco !== 'avaliado') return ['Avaliar a segurança', 'Identifique riscos com a equipe e as pessoas afetadas antes de propor qualquer intervenção. Preserve o serviço essencial enquanto houver dúvida.'];
    if (!tem('fonte')) return ['Conferir a afirmação','Comece pela origem da ficha. Busque o dado primário e registre sua data, a população e o que continua incerto.'];
    if (!tem('voz')) return ['Ouvir quem falta','Inclua quem não chegou ao serviço. Ofereça um meio reservado de discordar sem perda de acesso.'];
    if (!tem('limite')) return ['Definir a proteção','Registre o limite de tempo e dinheiro, quem interrompe a ação, quem repara o prejuízo e qual serviço deve continuar.'];
    if (!tem('revisao')) return ['Pedir avaliação humana','Leve as alternativas, as objeções e o critério de parada à equipe responsável. Aguarde a decisão antes de intervir.'];
    if (!tem('resultado')) return ['Acompanhar o ensaio local','Respeite o prazo combinado. Compare os mesmos turnos, registre perdas e verifique se o custo passou a outra pessoa.'];
    if (!tem('retorno')) return ['Reexaminar antes de ampliar','Investigue a falta de retorno, o resultado incerto ou a piora. Se houver dano, interrompa a mudança e providencie reparação.'];
    return ['Deliberar sobre o próximo ciclo','Devolva os resultados, incluindo incertezas. O grupo pode encerrar, corrigir ou propor uma única nova experiência. Verifique de novo as condições locais.'];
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
      (el.checked ? '[assinalado] ' : '[sem confirmação] ') + el.parentElement.textContent.trim()));
    const instrucoes = atual.equipe.map((id,i) => {
      const a = perfis.get(id);
      return (i+1) + '. rede_' + id + ' · ' + a.nome + '\n' + a.pergunta + ' ' + a.tarefa +
        '\nEntrega esperada · ' + a.entrega + '\n' + a.limite;
    });
    texto('roteiro', [
      'Rede de Restauração 360X · Ficha ' + atual.id + ' · ' + atual.titulo,
      rotulo(atual) + ' · ' + atual.origem,
      ...(atual.referencia && atual.referencia[1] !== atual.origem ? [atual.referencia.join(' · ')] : []),
      'Leitura crítica · ' + atual.revisao,
      'Proposta · ' + atual.reparo, 'Medida e limite · ' + atual.medida,
      'Declarações de quem preencheu a ficha, sem verificação independente\n' + respostas.join('\n'),
      titulo + ' · ' + proximo,
      'Pedido à coordenação · Acione os três primeiros perfis de forma independente. Encaminhe as divergências ao especialista e ao responsável pelos limites. Peça ao último uma síntese que preserve as objeções. Identifique quem efetivamente respondeu. Se faltar fonte ou parecer, declare a lacuna. Não invente resultados, execute ações ou use dados pessoais.',
      ...instrucoes,
      'Registro local para completar em conjunto\nResponsável e prazo ____\nLimites de horas e recursos ____\nComo manter o serviço e reparar danos ____\nAntes e depois (parte, total, período e perdas) ____\nRelato voluntário em síntese anônima ____\nO que segue sem resposta ____\nDecisão humana e data de revisão ____',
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
    texto('interpretacao','Com essa composição fixa, a taxa cai 10 pontos percentuais. Nos dados observados, a participação de A mudou de 10% para 90%.');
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
      link('fontes',c.origem.replace('https://aldenirfilho.github.io/realmetaverso/paradoxos/','../'),'Tábua · PDF p. '+c.pagina);
    }
    if (c.referencia) link('fontes',c.referencia[1],c.referencia[0]);
    if (c.id === 14) link('fontes','#ensaio','Parecer sobre a fila');
    if (estudos.has(c.id)) {
      const [slug,nome] = estudos.get(c.id);
      link('fontes','../'+slug+'/',nome);
    }
    // Os três suplementos são associados por tema, fora da numeração dos Códices.
    const suplementos = {82: 'vi', 83: 'iv', 84: 'ix'};
    const missao = c.volume === 'Extra' ? suplementos[c.id] : c.volume.toLowerCase();
    if (missao) {
      const portal = 'https://aldenirfilho.github.io/projeto-360x-mundo/portal-do-acarau.html';
      link('fontes', portal + '?caso=' + c.id + '#missao-' + missao, 'Missão em Sobral · ' + missao.toUpperCase());
    }
    texto('ponte','Ler em conjunto');
    link('ponte','../../agentes/#p-'+c.id,'Testar a hipótese com o Conselho');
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
    if (c.id === 82) link('ponte','../desfechos/#balanco','Simular acesso por turno');
    if (c.id === 24) link('fontes','../desfechos/#d6','Atualização · 655 milhões sem eletricidade em 2024');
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
    texto('quantos', n ? n === 1 ? '1 ficha' : n+' fichas' : 'Nenhuma ficha. Tente outro termo ou limpe os filtros.');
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
    try { await navigator.clipboard.writeText($('roteiro').textContent); texto('aviso','Roteiro copiado.'); }
    catch { $('roteiro').parentElement.open = true; texto('aviso','Selecione o texto do roteiro acima ou baixe o plano.'); }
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
