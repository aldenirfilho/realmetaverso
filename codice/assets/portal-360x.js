/* Realmetaverso · Portal do Códice Vivo · 28/11/2026
   Expansão editorial e de navegação. Os textos canônicos continuam em index.html.
   Autor do universo: Aldenir Rocha de Oliveira Filho · Projeto 360X. */
(function () {
  'use strict';
  const ilustrar = window.CodiceIlustrado;
  window.CodiceIlustrado = function (cx) {
    const base = typeof ilustrar === 'function' ? ilustrar(cx) : null;
    if (!base) return base;
    try {
      const portal = preparar(cx);
      return {versao: '3.0', aoAbrir(sec, trecho) { base.aoAbrir(sec, trecho); portal.aoAbrir(sec, trecho); }};
    } catch (error) {
      console.warn('Portal indisponível; a edição ilustrada permanece acessível.', error);
      return base;
    }
  };

  function preparar(cx) {
    const {D, SEC, R, IDX, NODES, esc, strip, norm, purl, ligar, main, ganchos, inp, go} = cx;
    const root = document.documentElement;
    if (getComputedStyle(root).getPropertyValue('--rm-portal').trim() !== '1') return {aoAbrir() {}};
    const link = (sec, id, label, cls = '') => '<a class="' + cls + '" href="' + purl(sec, id) + '" data-go="' + sec + '"' + (id ? ' data-el="' + id + '"' : '') + '>' + label + '</a>';
    const picture = (key, alt, priority = false) => '<img src="assets/' + key + '-800.webp" srcset="assets/' + key + '-800.webp 800w, assets/' + key + '-1672.webp 1672w" sizes="' + (priority ? '(max-width: 900px) 100vw, calc(100vw - 272px)' : '(max-width: 650px) 100vw, 480px') + '" width="1672" height="941" alt="' + esc(alt) + '" decoding="async" ' + (priority ? 'fetchpriority="high"' : 'loading="lazy"') + '>';
    SEC.panorama = {id: 'panorama', e: '🧭', t: 'Panorama do universo', x: 'As duas linhagens, a hierarquia das normas e as instituições do Realmetaverso, em um só lugar.'};
    SEC.legado360 = {id: 'legado360', e: '☀', t: 'Legado 360°', x: 'Proteja a reserva de uma família e distribua uma contribuição voluntária entre seis áreas.'};
    SEC.essencias = {id: 'essencias', e: '✧', t: 'Astrolábio das Essências', x: 'Doze constelações simbólicas, numerologia, livre-arbítrio e um gerador de personagens.'};
    SEC.estante = {id: 'estante', e: '☆', t: 'Sua estante', x: 'Seus capítulos favoritos, guardados neste navegador para continuar no seu ritmo.'};

    const KEY = 'rmv-estante-v1';
    let saved = [];
    try { const value = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(value)) saved = value.filter(x => typeof x === 'string' && SEC[x]).slice(0, 40); } catch (_) {}
    saved = [...new Set(saved)];



    const eixos = [
      {grupo: 'fundamentos', e: '✧', t: 'Origem e sentido', d: 'Energia e Matéria, as Três Chamas, as onze eras e os princípios que sustentam o universo.', links: [['genese', 'gen-chamas', 'As Três Chamas'], ['genese', 'gen-eras', 'As onze eras'], ['fundamentos', 'fun-manifesto', 'Manifesto da Ordem do Caos']]},
      {grupo: 'fundamentos', e: '⚖', t: 'A arquitetura das normas', d: 'Incisos, livros, leis e atos. As propostas e os textos ratificados conservam seus próprios selos.', links: [['incisos', null, 'Carta dos Incisos'], ['codice', null, 'Os 19 livros'], ['leis', 'carta-petreas', 'Cláusulas Pétreas'], ['diario', null, 'Diário Oficial']]},
      {grupo: 'sociedade', e: '◇', t: 'Quem cuida do reino', d: 'Cúpula, Guardiões, Academias, Templos e Tribunal têm funções distintas na vida em sociedade.', links: [['sociedade', 'soc-instituicoes', 'Instituições'], ['sociedade', 'soc-tribunal', 'Tribunal e Juízes'], ['sociedade', 'soc-academias', 'Formação dos Guardiões']]},
      {grupo: 'sociedade', e: '⌂', t: 'Uma cidade, muitos caminhos', d: 'Sobral é a Cidade-Origem. A Rede da Cura, as guildas e as ordens ampliam a vida do universo.', links: [['leis', 'lei-origem', 'Cidade-Origem'], ['leis', 'lei-rede', 'Rede da Cura'], ['leis', 'lei-guildas', 'Guildas empresariais'], ['leis', 'lei-ordens', 'Arena e Traje']]},
      {grupo: 'narrativas', e: '☾', t: 'Pessoas que movem a história', d: 'Íris, Joaquim, Lia, Tomé, Vigília e Nico atravessam conflitos de cuidado, liberdade e tecnologia.', links: [['saga', 'saga-personagens', 'Conhecer os personagens'], ['saga', 'saga-arco', 'Doze capítulos, três atos'], ['saga', 'saga-contos', 'Ler os contos']]},
      {grupo: 'narrativas', e: '∞', t: 'Perguntas que mantêm a obra viva', d: 'Paradoxos, debates e pendências permanecem visíveis. Cada leitura pode abrir uma nova reflexão.', links: [['paradoxos', null, 'Paradoxos Inexoráveis'], ['polemicas', null, 'Polêmicas e debates'], ['revisao', 'rev-pendencias', 'Decisões em aberto'], ['ponte', null, 'Ponte com o mundo real']]}
    ];
    const hierarquia = [
      ['Fundamentos', 'O sentido e os princípios do universo.', 'fundamentos', 'fun-hierarquia'],
      ['Carta dos Incisos', 'As bases que orientam as demais normas.', 'incisos', null],
      ['Leis, Atos e Códice', 'O corpo normativo e suas publicações.', 'leis', null],
      ['Regimentos, códices e pactos', 'As regras de organização e funcionamento.', 'codice', 'livro-XV'],
      ['Ritos e instituições', 'A vida compartilhada no reino.', 'sociedade', 'soc-instituicoes'],
      ['Doutrina e axiomas', 'Princípios de interpretação e reflexão.', 'axiomas', null],
      ['Narrativa', 'Contos e cenas que dão vida às ideias.', 'saga', null]
    ];
    const lugares = [
      {key: 'aurora-sobral', label: 'CIDADE-ORIGEM', title: 'Tudo começa em Sobral', desc: 'O rio, a luz e o primeiro portal.', sec: 'leis', id: 'lei-origem', alt: 'Interpretação fantástica de Sobral, junto ao rio, sob uma aurora azul e dourada.'},
      {key: 'universidade', label: 'CONHECIMENTO', title: 'Universidade dos Guardiões', desc: 'Aprender, criar e cuidar juntos.', sec: 'sociedade', id: 'soc-academias', alt: 'Estudantes reunidos em uma universidade imaginária, entre livros, luz e arquitetura monumental.'},
      {key: 'conselho', label: 'VIDA EM SOCIEDADE', title: 'Honra em cada decisão', desc: 'Conheça as instituições do reino.', sec: 'sociedade', id: 'soc-instituicoes', alt: 'Interpretação artística de guardiões reunidos ao redor de uma mesa iluminada.'}
    ];
    const destinos = () => '<div class="rm-worlds">' + lugares.map(a => link(a.sec, a.id, picture(a.key, a.alt) + '<span class="rm-world-caption"><small>' + a.label + '</small><strong>' + a.title + '</strong><span>' + a.desc + '</span></span>', 'rm-world')).join('') + '</div>';
    const satelites = () => '<div class="rm-satellites">' + [
      ['../legado-360/', 'Legado 360°', 'Proteja a reserva de uma família e distribua uma contribuição voluntária entre seis áreas.'],
      ['../essencias/', 'Astrolábio das Essências', 'Expansão editorial v0.3: constelações simbólicas, trilhas e gerador de personagens'],
      ['../comece/', 'Comece aqui em 5 minutos', 'Primeira visita? O universo em oito ideias e cinco caminhos'],
      ['../atos/', 'Índice dos Atos', 'Todos os Atos numa página, com resumo e link'],
      ['../busca/', 'Busca única', 'Procure uma palavra no site inteiro'],
      ['../livro/', 'Baixar o livro', 'O site inteiro em PDF e Word'],
      ['../biblioteca/', 'Biblioteca Livre 360X', 'Todo o acervo: livros, Diários, Códices e primeiras edições'],
      ['../estudo/', 'Códice 360X · Estudo', 'App para iPhone e Mac: flashcards, questões comentadas, mnemônicos e pranchas'],
      ['../gratidao/', 'Gratidão do autor', 'Gratidão e agradecimentos de Aldenir Rocha de Oliveira Filho'],
      ['../origem/', 'Cidade-Origem', 'Sobral e a Luz que Curvou'],
      ['../orion/', 'Orion 360X', 'Ato nº 82: Sobral, a Fivela do Caçador, e o estudo de Órion'],
      ['../concordia/', 'Concórdia das Tradições', 'Muitas vozes à mesma mesa'],
      ['../tradicoes/', 'A Mesa Ampliada das Tradições', 'Ato nº 85: Espiritismo, Judaísmo e Islã à Mesa, e a Estrela da Manhã'],
      ['../arca/', 'A Arca da Humanidade Infinita', 'Ato nº 92: o Mundo 360X como Mapa das Provas e o reino como resolução'],
      ['../libertas-360x/', 'LIBERTAS 360X', 'Dívida pública, sete corolários e simulador de quitação'],
      ['../dignitas-360x/', 'Dignidade e oportunidade para todos', 'Projeto Dignitas 360X: quem faz um iPhone e um Galaxy, e quanto recebe'],
      ['../honra-acima-do-poder/', 'A honra acima do poder', 'Axioma 360X: a hierarquia dos seis valores'],
      ['../sete-livros/', 'Os Sete Livros dos Guardiões', 'Ato nº 97: Código de Honra, Estatuto, Universidade e Carteiras Arcanas'],
      ['../constituicao-arcana/', 'A Constituição Arcana', 'Ato nº 96: Assembleia, direitos, eleições e as doze soluções'],
      ['../constituicao/', 'A Constituição dos Guardiões', 'Ato nº 95: Sete Pilares, Código de Honra, Sete Escolas e o Juramento do Guardião'],
      ['../justica/', 'A Justiça Justa', 'Ato nº 94: a Pílula da Consciência, a Lei do Caçador e o julgamento pelo V da Honra'],
      ['../justica-monetaria/', 'Da Justiça Monetária', 'Ato nº 99: o XP é régua, não moeda, com a calculadora do preço justo'],
      ['../gratuidade/', 'A Porta Aberta', 'Ato nº 93: a gratuidade como Obra de Doação e o Guardião da Porta Aberta'],
      ['../cubo/', 'Cubo da Constância', 'O Relógio Cúbico que parte de Sobral'],
      ['../cubo-vivo/', 'O Cubo Vivo e o Elo de Sobral', 'Ato nº 81: todas as fés inteiras no mesmo organismo, Islã, Testemunhas de Jeová e o Anel de Einstein'],
      ['../extrato/', 'Extrato de Honra', 'O Espectro do Mérito em 91 camadas'],
      ['../anjo/', 'Anjo Antítese', 'O Anjo da cor complementar e a Escada Celeste'],
      ['../cor/', 'Qual é a sua cor?', 'Calculadora da Cor de Nascimento e do seu Anjo'],
      ['../protetores/', 'Os Protetores das Cores', 'Cão afim, animais protetores e plantas-amuleto de cada cor'],
      ['../querubins/', 'O Exército dos Querubins', 'Ato nº 73: quatro Castas, doze Ordens e a Grande Restauração'],
      ['../eras-perdidas/', 'As Eras Perdidas', 'Ato nº 80: recuperar eras esquecidas, com Prova e Guardiões da Memória'],
      ['../recomeco/', 'A Origem e o Recomeço', 'Ato nº 84: a Primeira Cúpula, Sobral 1919, o Recomeço de 2019 e o Catálogo dos Guardados'],
      ['../academias/', 'As Academias do Reino', 'Ato nº 76: universidades do Ceará, Santuário do Saber e as cores'],
      ['../camadas/', 'As Sete Camadas do Cubo', 'Ato nº 83: camadas de consciência, Andarilhos e as Sete Frestas'],
      ['../meio-consciente/', 'Meio Consciente e Dupla Proteção', 'Ato nº 71: livre-arbítrio, Leitura Serena e fé e médico juntos'],
      ['../ciclo/', 'O Ciclo da Oportunidade Honrada', 'O que soma XP vira mais oportunidade'],
      ['../biblia365/', 'Bíblia Sem Jaula 365', 'Leitura bíblica em 365 dias: continue de onde parou'],
      ['../diversamente/', 'DiversaMente', 'Revista de TDAH e neurodiversidade no Brasil: direitos, vínculos e fé sem estigma'],
      ['../paradoxos/', 'Paradoxos Inexoráveis', 'Coleção de Códices em PDF, jornais e charges'],
      ['../codice-360x/', 'App Códice 360X', 'Medo × Coragem: simulador, soluções, Honra, Mensagens e o Agente Códice 360X'],
      ['../guildas/', 'Junta das Guildas', 'Registro e simulador das guildas'],
      ['../ordens/', 'Arena e Traje', 'Casas, brasões e Olimpíadas'],
      ['../patrimonio-vivo/', 'Patrimônio Vivo 360X', 'Regeneração e modernização de edifícios históricos sem apagar sua memória']
    ].map(x => '<a href="' + x[0] + '"><strong>' + x[1] + '</strong><span>' + x[2] + '</span></a>').join('') + '</div>';

    R.panorama = () => '<section class="rm-pan-intro"><span class="rm-eyebrow">UM GUIA PARA SE ORIENTAR</span><h3>Um universo. Duas linhagens. Muitas conexões.</h3><p>O <b>Códice da Magia Branca</b> e o <b>Corpus da Chama e da Matéria</b> formam uma obra integrada. Este panorama apresenta os caminhos para o texto completo.</p></section>' +
      '<div class="rm-filter" role="group" aria-label="Filtrar eixos do panorama">' + [['todos', 'Tudo'], ['fundamentos', 'Fundamentos'], ['sociedade', 'Vida no reino'], ['narrativas', 'Histórias e reflexões']].map(([id, label]) => '<button class="btn" type="button" data-rm-filter="' + id + '" aria-pressed="' + (id === 'todos') + '">' + label + '</button>').join('') + '</div><p class="rm-filter-status" id="rm-filter-status" role="status">6 eixos para explorar</p>' +
      '<div class="rm-axis-grid">' + eixos.map(e => '<article class="rm-axis" data-rm-group="' + e.grupo + '"><span class="rm-axis-icon" aria-hidden="true">' + e.e + '</span><h3>' + e.t + '</h3><p>' + e.d + '</p><nav aria-label="' + e.t + '">' + e.links.map(l => link(...l)).join('') + '</nav></article>').join('') + '</div>' +
      '<section class="rm-hierarchy" id="pan-hierarquia"><div><span class="rm-eyebrow">COMO AS PARTES SE RELACIONAM</span><h3>A hierarquia do Códice</h3><p>Esta sequência vem dos Fundamentos. Use-a para entender como cada texto se situa na obra.</p>' + link('fundamentos', 'fun-hierarquia', 'Ler a hierarquia completa', 'btn') + '<p class="rm-note">A Constituição Arcana continua identificada como proposta. A Carta das Cláusulas Pétreas está publicada no Ato nº 58.</p></div><ol>' + hierarquia.map(x => '<li>' + link(x[2], x[3], '<strong>' + x[0] + '</strong><span>' + x[1] + '</span>') + '</li>').join('') + '</ol></section>' +
      '<section class="rm-section"><span class="rm-eyebrow">EXPLORE OS LUGARES</span><h3>O mundo além das páginas</h3>' + destinos() + '</section>' +
      '<section class="rm-section" id="pan-portais"><h3>Portais do Realmetaverso</h3><p class="rv-lede">Publicações complementares do mesmo universo.</p>' + satelites() + '</section>' +
      '<aside class="rm-reading-note"><b>Como acompanhar a obra</b><p>Os selos distinguem cânone, ratificação, proposta, narrativa e nota. ' + D.pend.filter(p => !p[2]).length + ' pendências continuam abertas; elas podem ser consultadas no painel de revisão.</p>' + link('revisao', 'rev-pendencias', 'Consultar as pendências') + '</aside>';

    R.legado360 = () => "<section class=\"rm-section\"><span class=\"rm-eyebrow\">PATRIMÔNIO E BEM COMUM</span><h3>Quanto pode virar legado?</h3><p>No Legado 360°, você escolhe as despesas da família, o prazo e o valor para imprevistos. Só o excedente de uma venda hipotética de ações pode financiar projetos. Experimente uma queda de 30% no valor da venda e veja o que muda.</p><p>Como em A Porta Aberta, o acesso é livre. Este exercício educativo usa referências brasileiras. Não recebe doações nem atribui XP.</p><div class=\"rm-satellites\"><a hreflang=\"pt-BR\" href=\"../legado-360/\"><strong>Explorar o Legado</strong><span>Uma proposta para a vida em comunidade</span></a><a hreflang=\"pt-BR\" href=\"../legado-360/#simulador\"><strong>Simular uma contribuição</strong><span>Família, operação e seis áreas de impacto</span></a><a hreflang=\"pt-BR\" href=\"../legado-360/espiral/\"><strong>A espiral financeira</strong><span>O que acontece quando todos tentam vender?</span></a><a hreflang=\"pt-BR\" href=\"../legado-360/espiral/livro.html\"><strong>Ler o livro</strong><span>Dez capítulos sobre liquidez e prioridades sociais</span></a></div></section>";
    R.essencias = () => "<section class=\"rm-section\"><span class=\"rm-eyebrow\">EXPANSÃO EDITORIAL · 18 DE DEZEMBRO DE 2026</span><h3>As escolhas dão sentido aos símbolos.</h3><p>O Astrolábio reúne doze constelações simbólicas, nove caminhos numerológicos e as chaves narrativas 11, 22 e 33. Toda combinação está aberta a qualquer personagem.</p><p>Escolha virtudes, uma trilha de aprendizagem e uma missão em comunidade. As seis trilhas complementam as Sete Escolas do Ato 97. Este módulo editorial não cria um novo Ato do Diário nem atribui XP automaticamente.</p><div class=\"rm-satellites\"><a href=\"../essencias/#constelacoes\"><strong>Explorar as constelações</strong><span>Doze territórios, arquétipos e perguntas</span></a><a href=\"../essencias/#gerador\"><strong>Criar minha ficha</strong><span>Identidade livre, cálculo local opcional e ficha para baixar</span></a><a href=\"../essencias/#codice\"><strong>Ler o Códice das Essências</strong><span>Oito princípios de liberdade, dignidade e cuidado</span></a><a href=\"../essencias/#fontes\"><strong>Continuidade e fontes</strong><span>Como a proposta anterior se conecta ao universo atual</span></a></div></section>";

    R.estante = () => '<div class="rm-saved" id="rm-saved"></div><p class="rm-note">A estante fica apenas neste navegador. Limpar os dados do site remove os favoritos. A retomada de leitura aparece também no início.</p>';

    const inicioBase = R.inicio;
    R.inicio = () => {
      const template = document.createElement('template');
      template.innerHTML = inicioBase();
      const capa = template.content.querySelector('.capa');
      const counts = capa.querySelector('.conta').outerHTML;
      const atos = Math.max(...D.dos.flatMap(o => o.atos.map(a => Number((a.n.match(/^Ato nº (\d+)$/) || [])[1]) || 0)));
      const welcome = '<header class="rm-hero">' + picture('aurora-sobral', lugares[0].alt, true) + '<div class="rm-hero-shade"></div><div class="rm-hero-copy"><span class="rm-eyebrow">PROJETO 360X · CÓDICE VIVO</span><h1>Realmetaverso</h1><p class="rm-hero-line">A imaginação encontra propósito.</p><p class="rm-hero-desc">Um universo de magia, conhecimento e humanidade. Explore suas origens, encontre os guardiões e descubra as histórias que conectam tudo.</p><nav aria-label="Comece sua exploração">' + link('panorama', null, 'Explorar o universo', 'btn rm-primary') + link('inicio', 'rv-percursos', 'Escolher uma leitura', 'btn rm-ghost') + '</nav><span class="rm-hero-sign">Por Aldenir Rocha de Oliveira Filho · Sobral, Ceará</span></div><div class="rm-hero-tag">CIDADE-ORIGEM <span>Interpretação artística de Sobral</span></div></header>' +
        '<section class="rm-stats" aria-label="O acervo em números">' + [[D.books.length, 'livros do Códice', 'codice'], [atos, 'atos normativos', 'diario'], [D.dos.filter(o => o.n !== 'Extra').length + ' + extra', 'edições do Diário', 'diario'], [D.glos.length, 'termos no glossário', 'glossario']].map(x => link(x[2], null, '<strong>' + x[0] + '</strong><span>' + x[1] + '</span>')).join('') + '</section>' +
        '<section class="rm-section rm-discover"><div class="rm-section-head"><div><span class="rm-eyebrow">ABRA UMA NOVA JANELA</span><h2>Há um mundo para descobrir.</h2></div>' + link('panorama', null, 'Ver a organização', 'rm-text-link') + '</div>' + destinos() + '</section>';
      capa.outerHTML = welcome;
      const map = template.content.querySelector('.mapa');
      if (map) map.insertAdjacentHTML('beforebegin', '<div class="rm-chapter-intro"><span class="rm-eyebrow">CADA TEXTO, UMA CONEXÃO</span><p>O Mapa Vivo conecta ' + NODES.length + ' entradas do acervo. Explore um ponto, uma seção ou uma data.</p></div>');
      const inventory = '<details class="rm-inventory"><summary>Ver o inventário completo do Códice</summary>' + counts + '<p>O total inclui a edição extra. As séries de axiomas mantêm numerações próprias.</p></details>';
      const gallery = template.content.querySelector('.rv-gallery');
      if (gallery) gallery.insertAdjacentHTML('beforebegin', inventory);
      return template.innerHTML;
    };

    [['panorama', 'Panorama do universo', 'Organização instituições hierarquia linhagens cidade origem guardiões'], ['estante', 'Sua estante', 'Favoritos guardar capítulos leitura']].forEach(([sec, t, x]) => IDX.push({sec, el: null, t, x, qt: norm(t), q: norm(t + ' ' + x)}));
    IDX.push({sec: 'legado360', el: null, t: SEC.legado360.t, x: SEC.legado360.x, qt: norm(SEC.legado360.t), q: norm(SEC.legado360.t + ' ' + SEC.legado360.x + ' legado 360 simulador patrimônio ações bolsa dinheiro liquidez espiral financeira sociedade mérito doação saúde educação segurança esporte tecnologia exploração espacial simulation wealth stocks finance family charity')});
    IDX.push({sec: 'essencias', el: null, t: SEC.essencias.t, x: SEC.essencias.x, qt: norm(SEC.essencias.t), q: norm(SEC.essencias.t + ' ' + SEC.essencias.x + ' astrologia astrology numerologia numerology zodíaco zodiac caminhos paths escolas schools personagem character liberdade freedom')});
    eixos.forEach(e => IDX.push({sec: 'panorama', el: null, t: e.t, x: e.d, qt: norm(e.t), q: norm(e.t + ' ' + e.d)}));

    const grupos = [
      ['DESCUBRA', ['inicio', 'panorama', 'genese', 'livro1', 'saga']],
      ['O CÓDICE', ['fundamentos', 'incisos', 'codice', 'leis', 'axiomas', 'diario']],
      ['VIDA NO REINO', ['sociedade', 'essencias', 'legado360', 'caderno', 'paradoxos', 'empresas', 'conexoes', 'polemicas']],
      ['SUA LEITURA', ['estante', 'glossario', 'revisao', 'ponte', 'acervo', 'manifesto', 'mesa']]
    ];
    const nav = document.getElementById('nav');
    nav.innerHTML = grupos.map(([label, ids]) => '<span class="rm-nav-label">' + label + '</span>' + ids.map(id => link(id, null, '<span class="em" aria-hidden="true">' + SEC[id].e + '</span><span>' + (id === 'inicio' ? 'Portal do universo' : SEC[id].t) + '</span>')).join('')).join('') + link('inicio', 'rv-galeria', '<span class="em" aria-hidden="true">🎨</span><span>Galeria ilustrada</span>');
    const marca = document.querySelector('.lomb-topo .marca');
    marca.insertAdjacentHTML('beforebegin', '<img class="rm-brand-seal" src="assets/brasao.svg" width="38" height="49" alt="">');
    document.querySelector('.lomb-topo small').textContent = 'O universo em um Códice Vivo';
    document.querySelector('.lomb-topo').insertAdjacentHTML('beforeend', '<button class="btn rm-menu-close" type="button" aria-label="Fechar índice">Fechar</button>');
    document.querySelector('.topo').insertAdjacentHTML('beforeend', '<button class="btn rm-focus" type="button" aria-pressed="false" aria-label="Modo foco" title="Oculta o índice para ampliar a leitura"><span aria-hidden="true">◐</span><span class="rot-b"> Foco</span></button>' + link('estante', null, '<span aria-hidden="true">☆</span><span class="rot-b"> Estante</span><span class="rm-saved-count" aria-label="Capítulos guardados"></span>', 'btn rm-estante'));
    document.body.insertAdjacentHTML('beforeend', '<button class="rm-menu-backdrop" type="button" aria-label="Fechar índice" hidden></button><nav class="rm-mobile-dock" aria-label="Navegação rápida">' + link('inicio', null, '<span aria-hidden="true">⌂</span>Início') + link('panorama', null, '<span aria-hidden="true">◇</span>Panorama') + '<button type="button" data-rm-search><span aria-hidden="true">⌕</span>Buscar</button>' + link('estante', null, '<span aria-hidden="true">☆</span>Estante') + '</nav><div class="rm-toast" role="status" aria-live="polite"></div>');
    ligar(nav);

    const toast = document.querySelector('.rm-toast');
    let toastTimer;
    const announce = text => { toast.textContent = text; toast.classList.add('rm-toast-visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('rm-toast-visible'), 3000); };
    function refreshSaved() {
      const count = document.querySelector('.rm-saved-count');
      count.textContent = saved.length ? String(saved.length) : '';
      document.querySelectorAll('[data-rm-save]').forEach(b => { const on = saved.includes(b.dataset.rmSave); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '★ Guardado' : '☆ Guardar capítulo'; });
      const area = document.getElementById('rm-saved');
      if (!area) return;
      area.innerHTML = saved.length ? '<p class="rv-lede">' + saved.length + ' capítulo' + (saved.length === 1 ? '' : 's') + ' na sua estante.</p><div class="rm-saved-grid">' + saved.map(s => '<article>' + link(s, null, '<span aria-hidden="true">' + SEC[s].e + '</span><h3>' + esc(SEC[s].t) + '</h3><p>' + esc(SEC[s].x) + '</p>') + '<button class="rv-copiar" type="button" data-rm-remove="' + s + '" aria-label="Remover ' + esc(SEC[s].t) + ' da estante">Remover da estante</button></article>').join('') + '</div>' : '<div class="rm-empty"><span aria-hidden="true">☆</span><h3>Seu próximo capítulo começa aqui.</h3><p>Abra uma seção e toque em <b>Guardar capítulo</b>. Ela aparecerá nesta estante para você voltar quando quiser.</p>' + link('panorama', null, 'Encontrar uma leitura', 'btn rm-primary') + '</div>';
      ligar(area);
    }
    function persistSaved() {
      try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; }
      catch (_) { announce('Favorito mantido nesta visita; o navegador não permitiu salvar.'); return false; }
    }
    const baseView = ganchos.view;
    ganchos.view = function (sec) {
      const view = baseView(sec);
      if (!view.dataset.rmPortal) {
        view.dataset.rmPortal = '1';
        const tools = view.querySelector('.rv-tools');
        if (tools && sec !== 'estante') tools.insertAdjacentHTML('beforeend', '<button type="button" class="rv-copiar" data-rm-save="' + sec + '" aria-pressed="false">☆ Guardar capítulo</button>');
        if (sec === 'revisao') {
          const header = view.querySelector('.cab');
          header.insertAdjacentHTML('afterend', '<aside class="rm-reading-note"><b>Contexto desta revisão</b><p>Esta seção preserva registros históricos e propostas em aberto. O acervo já registra o Compêndio v3.4 e os Atos nº 1 a 58; menções anteriores a consolidações pendentes devem ser lidas com a data do registro.</p>' + link('acervo', null, 'Conferir os documentos de origem') + '</aside>');
        }
      }
      return view;
    };

    const menu = document.getElementById('lombada'), menuButton = document.getElementById('b-menu'), backdrop = document.querySelector('.rm-menu-backdrop');
    const mobile = window.matchMedia('(max-width: 900px)');
    function syncMenu() {
      const open = mobile.matches && menu.classList.contains('aberta');
      backdrop.hidden = !open;
      menu.inert = mobile.matches && !open;
      document.body.classList.toggle('rm-menu-open', open);
    }
    function closeMenu(returnFocus) { menu.classList.remove('aberta'); menuButton.setAttribute('aria-expanded', 'false'); syncMenu(); if (returnFocus) menuButton.focus(); }
    new MutationObserver(syncMenu).observe(menu, {attributes: true, attributeFilter: ['class']});
    if (mobile.addEventListener) mobile.addEventListener('change', syncMenu);
    menuButton.addEventListener('click', () => { syncMenu(); if (menu.classList.contains('aberta')) menu.querySelector('.rm-menu-close').focus(); });
    backdrop.addEventListener('click', () => closeMenu(true));
    menu.querySelector('.rm-menu-close').addEventListener('click', () => closeMenu(true));
    menu.addEventListener('keydown', e => {
      if (!mobile.matches || !menu.classList.contains('aberta') || e.key !== 'Tab') return;
      const items = [...menu.querySelectorAll('a,button')].filter(x => !x.disabled && x.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    function setFocus(on) { root.classList.toggle('rm-focus-on', on); document.querySelector('.rm-focus').setAttribute('aria-pressed', String(on)); }
    try { setFocus(localStorage.getItem('rmv-focus') === '1'); } catch (_) {}
    document.querySelector('.rm-focus').addEventListener('click', () => { const on = !root.classList.contains('rm-focus-on'); setFocus(on); try { localStorage.setItem('rmv-focus', on ? '1' : '0'); } catch (_) {} });
    document.addEventListener('click', e => {
      const filter = e.target.closest('[data-rm-filter]');
      if (filter) {
        document.querySelectorAll('[data-rm-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === filter)));
        let total = 0;
        document.querySelectorAll('[data-rm-group]').forEach(a => { a.hidden = filter.dataset.rmFilter !== 'todos' && a.dataset.rmGroup !== filter.dataset.rmFilter; if (!a.hidden) total++; });
        document.getElementById('rm-filter-status').textContent = total + ' eixos para explorar';
      }
      const save = e.target.closest('[data-rm-save]'), remove = e.target.closest('[data-rm-remove]');
      if (save || remove) {
        const sec = (save || remove).dataset[save ? 'rmSave' : 'rmRemove'];
        if (!SEC[sec]) return;
        const existed = saved.includes(sec);
        saved = existed ? saved.filter(x => x !== sec) : [...saved, sec];
        const persisted = persistSaved(); refreshSaved();
        if (persisted) announce(existed ? 'Capítulo removido da estante.' : 'Capítulo guardado na sua estante.');
        if (remove) document.querySelector('#rm-saved a')?.focus();
      }
      if (e.target.closest('[data-rm-search]')) { inp.focus(); window.scrollTo({top: 0, behavior: 'instant'}); }
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inp.focus(); }
      if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') closeMenu(true);
    }, true);
    root.classList.add('rm-portal');
    syncMenu(); refreshSaved();
    let initial = true;
    return {aoAbrir(sec, trecho) {
      document.title = (sec === 'inicio' ? 'Realmetaverso' : SEC[sec].t + ' · Realmetaverso') + ' — Códice Vivo';
      document.querySelectorAll('.rm-mobile-dock a').forEach(a => { if (a.dataset.go === sec) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      refreshSaved(); syncMenu();
      if (!initial && !trecho) { const heading = document.querySelector('#v-' + sec + ' h1, #v-' + sec + ' h2'); if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true}); } }
      initial = false;
    }};
  }
})();
