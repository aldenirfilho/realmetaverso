/* Realmetaverso · Códice Vivo Ilustrado · camada visual opcional · versão 2.3 (25/11/2026)
   ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X

   O que este arquivo faz: acrescenta ao Códice Vivo a prancha de abertura, os percursos de leitura,
   a galeria ampliável, os frisos das seções, o sumário e as conexões de cada capítulo, a retomada
   da leitura, o "copiar link", a leitura do Manifesto RM-ET-001 dentro do próprio códice e a Mesa
   das Mensagens, que lê do blog Mensagens que Importam a folha do dia e as últimas mensagens.

   O que ele não faz: não toca em nenhuma norma, lei, axioma ou contador. Os dados do cânone ficam
   no index.html. Se este arquivo ou a folha de estilo faltarem, o códice segue inteiro no modo texto.
   O que vem do blog entra sempre como texto, nunca como código, e só é buscado quando o leitor abre
   a Mesa (no aplicativo instalado, uma vez por dia).

   Como entra: o index.html chama window.CodiceIlustrado(contexto) uma vez, antes de abrir a primeira
   seção, e recebe de volta { aoAbrir(secao, trecho) }.

   Artes: quatro ilustrações originais geradas com IA (ChatGPT, 23/11/2026) e a prancha V (A Luz que Curvou),
   vetorial, desenhada por Claude em 25/11/2026 (fonte em assets/luz-fonte.svg), e a prancha IX (O Arco das
   Treze Pedras), vetorial de Claude em 05/12/2026 (fonte em assets/carta-fonte.svg); sem pessoas reais nem marcas.
   Primeira edição ilustrada: ChatGPT. Revisão, auditoria e esta versão: Claude. */
(function(){
'use strict';

window.CodiceIlustrado=function(cx){
  const raiz=document.documentElement;

  /* Só entra com a folha de estilo carregada: sem ela, as artes apareceriam soltas e fora de medida. */
  if(getComputedStyle(raiz).getPropertyValue('--rv-css').trim()!=='1')return null;

  /* Entra inteira ou não entra: se algo falhar no meio, devolve ao códice cada peça trocada e sai. */
  const g=cx.ganchos,antes={inicio:cx.R.inicio,apos:cx.AFTER.inicio,view:g.view,foco:g.focusEl,mapa:g.applyMap};
  const sub=document.querySelector('.lomb-topo small'),subTexto=sub?sub.textContent:'';
  try{return entrar(cx,raiz);}
  catch(e){
    cx.R.inicio=antes.inicio;cx.AFTER.inicio=antes.apos;g.view=antes.view;g.focusEl=antes.foco;g.applyMap=antes.mapa;
    delete cx.R.manifesto;delete cx.AFTER.manifesto;delete cx.SEC.manifesto;delete cx.R.mesa;delete cx.SEC.mesa;
    raiz.classList.remove('rv-on','rv-framed');
    if(sub)sub.textContent=subTexto;
    cx.main.removeAttribute('tabindex');
    document.querySelectorAll('.rv-skip,.rv-progress,.rv-lightbox,.rv-nav-sep,#nav a[data-go="manifesto"],#nav a[data-go="mesa"],#nav a[data-el="rv-galeria"]').forEach(x=>x.remove());
    throw e;
  }
};

function entrar(cx,raiz){
  const {D,SEC,R,AFTER,NODES,IDX,esc,strip,norm,$,$$,main,inp,purl,ligar,focoNode,focoInicio,ganchos}=cx;

  const emMoldura=(()=>{try{return window.self!==window.top;}catch(e){return true;}})();
  const meta=document.querySelector('meta[name="codice-url-publica"]');
  const urlPublica=meta&&meta.content?meta.content:'';
  const aviso=e=>{try{console.warn("Illustrated edition:",e);}catch(_){}};
  const NOTION_MANIFESTO='https://app.notion.com/p/4214e3810a8281c38ea5cf7ab888436e';
  const SITE_DIARIO='https://aldenirfilho.github.io/realmetaverso/en/';
  const SITE_CONCORDIA='https://aldenirfilho.github.io/realmetaverso/en/concordia/';
  const SITE_ORIGEM='https://aldenirfilho.github.io/realmetaverso/en/origem/';
  const SITE_MENSAGENS='https://aldenirfilho.github.io/biblia-sem-jaula-365/blog/';

  /* ───────── conteúdo desta camada ───────── */
  const ARTES=[
    ...(window.RMV_PRANCHAS || []),
    {k:'hero',n:'I',t:"The Fortress of Knowledge",sec:'sociedade',id:'soc-instituicoes',
     alt:"An obsidian and gold fortress on a promontory, with a great astrolabe-shaped stained-glass window beneath a blue aurora and a cosmic sky.",
     d:"An artistic interpretation of the architecture and pathways of the Realmetaverso."},
    {k:'genese',n:'II',t:"Matter Learns to Love",sec:'genese',id:'gen-prologo',
     alt:"Three flames, one white, one golden, and one cyan, converge on a point of light in the midnight-blue cosmos.",
     d:"Energy, matter, and the imagination that gives rise to the fictional universe."},
    {k:'biblioteca',n:'III',t:"The Memory of the Codices",sec:'codice',id:'livro-I',
     alt:"A techno-medieval library with shelves of ancient books, a golden astrolabe, and an open codex on the table.",
     d:"An imaginary library for preserving laws, stories, and questions."},
    {k:'ponte',n:'IV',t:"Love with Faith in Humanity",sec:'ponte',id:null,
     alt:"A stone bridge between an ancient city and a golden horizon; small figures cross it together.",
     d:"The symbolic passage between imagination and responsibility for life."},
    {k:'luz',n:'V',t:"The Light That Bent",sec:'leis',id:'lei-origem',
     alt:"A total solar eclipse with a golden corona above a small city and church tower; a telescope points at the Sun and dotted cyan lines show starlight bending as it passes near it.",
     d:"29 May 1919: starlight bends near the Sun, and the City of Origin gains its Day of Light.",credito:"Vector illustration by Claude, 25 November 2026."},
    {k:'aurora-sobral',n:'VI',t:"The Aurora of the City of Origin",sec:'leis',id:'lei-origem',
     alt:"A fantasy city inspired by Sobral on a riverbank, with historic towers, a golden observatory, and a cyan aurora beneath a celestial astrolabe.",
     d:"The memory of Ceará meets the horizons of the Realmetaverso in a fantasy interpretation of the City of Origin.",credito:"AI-generated art, ChatGPT, 28 November 2026."},
    {k:'universidade',n:'VII',t:"The University of the Guardians",sec:'sociedade',id:'soc-academias',
     alt:"Students and teachers study together in a library and observatory, with a golden celestial globe and windows overlooking the citadel.",
     d:"An imaginary place where knowledge is built together, among codices, questions, and new possibilities.",credito:"AI-generated art, ChatGPT, 28 November 2026."},
    {k:'conselho',n:'VIII',t:"The Circle of Guardians",sec:'sociedade',id:'soc-instituicoes',
     alt:"Guardians deliberate around a circular table with books and golden scales, in a hall opening toward the city and mountains.",
     d:"An artistic interpretation of responsibility and the collective pursuit of justice in the fictional universe.",credito:"AI-generated art, ChatGPT, 28 November 2026."},
    {k:'carta',n:'IX',t:"The Arch of Thirteen Stones",sec:'leis',id:'carta-petreas',
     alt:"A stone arch of thirteen carved blocks, the central keystone golden and marked with a star; a cyan constellation links the thirteen stones and, beneath the arch, a white flame burns on a small altar before a sleeping town.",
     d:"The Charter of Entrenched Clauses: thirteen stones no future law can remove. The golden keystone is No. 13, the first to become entrenched.",credito:"Vector illustration by Claude, 5 December 2026."},
    {k:'espectro',n:'X',t:"The Spectrum Born in Sobral",sec:'leis',id:'lei-extrato',
     alt:"A golden cube shines in the night sky above the small silhouette of Sobral and its church tower; thirteen rainbow-coloured beams fan out from it, each with seven threads, descending to touch the curved horizon of the planet, where cities light up.",
     d:"From the Cube above Sobral, the 13 Bands of 7 tones of the Spectrum of Merit reach cities and continents.",credito:"Vector illustration by Claude, 8 December 2026."},
    {k:'chamas',n:'XI',t:"The Thirteen Flames of the Council",sec:'leis',id:'lei-guildas-encantadas',
     alt:"The golden Cube floats in the night sky above a plaza of four ring-shaped terraces, from outside in Base, Bronze, Silver and Gold; around it, thirteen braziers with lit flames, each bearing the name of a Craft, send threads of golden light to the Cube.",
     d:"The 13 craft-guilds keep their Flame, which never goes out, around the Cube; the four terraces are the divisions of the Council, and the fortune of each is measured in honour.",credito:"Vector illustration by Claude, 8 December 2026."},
    {k:'anjo',n:'XII',t:"The Antithesis that Guards Honour",sec:'leis',id:'lei-anjo',
     alt:"In the night sky above Sobral, two figures of light stand side by side at the same height, holding a shield together: the one on the left in red, the one on the right, winged, in green, the complementary colour. Behind them, a ladder of light rises to three golden flashes.",
     d:"A person and their Guardian Angel, in complementary colours, on the same level; above, the Celestial Ladder of Act No. 66.",credito:"Vector illustration by Claude, 8 December 2026."},
    {k:'reciproca',n:'XIII',t:'A Reciprocidade Espectral Austral',sec:'leis',id:'lei-anjo',
     alt:"In the night sky above Sobral, the Southern Cross shines at the centre of a wheel of eight colours linked in pairs; below, a red figure and a green winged angel exchange two arcs of light, one in each direction.",
     d:"Training in both directions: the Angel teaches the opposite colour and learns from the protected person what matters, under the Southern Cross (Act No. 66, Arts. 10 and 12-A).",credito:"Vector illustration by Claude, 8 December 2026."},
    {k:'protetores',n:'XIV',t:"The Wheel of Protectors",sec:'leis',id:'lei-anjo',
     alt:"In the night sky above Sobral, a seated caramel mutt keeps watch at the centre of a wheel of eight coloured medallions; each medallion holds a sprig of a plant, a paw and a feather in the colour of that spectrum.",
     d:"The Protectors of the Colours: for each spectrum, a kindred dog, three free animals and amulet plants (official annex to Act No. 66).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'querubins',n:'XV',t:"The Mother Worksite of Sobral",sec:'leis',id:'lei-querubins',
     alt:"Under a total solar eclipse in the night sky of Sobral, twelve four-winged cherubim of light form a ring around a plan drawn on the ground, each in the colour of its Caste and with its instrument on its chest.",
     d:"The Army of the Cherubim: four Castes and twelve Orders in a ring over the Mother Plant, under the eclipse of 1919 (Act No. 73).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'ciclo',n:'XVI',t:"The Spiral of Opportunity",sec:'leis',id:'lei-meio-consciente',
     alt:"In the night sky of Sobral, a golden spiral grows from a seed of light and opens into three turns, with green, blue, gold and orange dots; below, a person of light climbs a staircase of glowing steps.",
     d:"The Cycle of Honoured Opportunity: what earns XP becomes more opportunity, and the cycle comes back one step higher (Act No. 71, Art. 2-A).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'querubins-fases',n:'XVII',t:"The seven phases from Sobral",sec:'leis',id:'lei-querubins',
     alt:"Seven coloured concentric arcs rise from an eclipse over Sobral and open out to the whole planet, numbered from one to seven.",
     d:"The Army follows seven phases: Sobral, the Acaraú Marches, Ceará, Brazil, South America, the other continents and the whole planet, each one by joining (Act No. 73, Art. 10).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'querubins-escada',n:'XVIII',t:"The ladder of the 13 Bands",sec:'leis',id:'lei-querubins',
     alt:"Thirteen golden steps climb from left to right; on the sixth, a cherub and a person of light stand side by side.",
     d:"The Cherubim also earn XP in the same 13 Bands as people, and a mission done together with people counts for more (Act No. 73, Arts. 12 and 13).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'querubins-restauracao',n:'XIX',t:"The Great Restoration",sec:'leis',id:'lei-querubins',
     alt:"At dawn, a spirit with dark wings and another with golden wings walk towards each other; in the centre, a cherub with one wing of each colour holds a brick.",
     d:"There are no more angels and demons: the restored spirits work side by side to earn honour (Act No. 73, Arts. 15 to 17).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'querubins-samurai',n:'XX',t:"The Guardian Samurai",sec:'leis',id:'lei-querubins',
     alt:"Under the moon, a cherub with four blue wings and a samurai helmet holds a key instead of a sword and guards a spring that runs between the stones of the hills.",
     d:"The discipline and loyalty of the samurai become the guarding of springs, portals and borders (Act No. 73, Art. 18).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'insignias',n:'XXI',t:"The insignia of the Army",sec:'leis',id:'lei-querubins',
     alt:"Thirteen insignia climb diagonally, from the green circle of the Seed of Light to the thirteen-rayed sun of the Whole Light, passing through hexagons, shields and stars with one, two or three wings; below, nine medals with coloured ribbons.",
     d:"The 13 titles the Cherubim reach by the sum of XP, one per Band and the same in every Caste, and the nine Orders of Merit (Annex No. 1 to Act No. 73).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'linhagens',n:'XXII',t:"The two lineages",sec:'leis',id:'lei-querubins',
     alt:"Four four-winged cherubim: on the left, under a torii, a samurai in a kabuto helmet holding a key and a protectress with a headband holding a scale; on the right, before a castle, a knight in a plumed helmet with a compass and a dame commander with a diadem holding a lifebuoy.",
     d:"The combat names of the Cherubim: the Samurai Lineage and the Knight Lineage, with their Protectresses and Matriarchs, on the same level in each Band (Annex No. 2 to Act No. 73).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'academias',n:'XXIII',t:"The Wheel of the Academies",sec:'leis',id:'lei-academias',
     alt:"A wheel of eight coloured slices, one per Spectrum of the Council, with the Academies of Ceará: the public ones wear a golden crown (UFC and IFCE in Amber, UVA in Gold, URCA in Green, UECE in Indigo, UNILAB in Violet and UFCA in the Prism) and the private ones appear without a crown; the Blue slice shows a chair waiting.",
     d:"The Academies of Ceará across the eight Spectra; the crown marks the Common Sanctuary of Knowledge (Act No. 76).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'bussola',n:'XXIV',t:"The Compass of Intuition",sec:'leis',id:'lei-intuicao',
     alt:"In the night sky above the hills of Sobral, an eight-pointed compass, gold and blue, with an open eye at the centre; four stars form H, O, N and R, and below a blue road and a golden road meet in a person of light with the star A above their head.",
     d:"The Inversion of the Polarities: the road of prudence and the road of courage reach the same point, guided by the H.O.N.R.A. Protocol (Act No. 74).",credito:"Vector illustration by Claude, 9 December 2026."},
    {k:'memoria',n:'XXV',t:"The Guardians of Memory",sec:'leis',id:'lei-eras-perdidas',
     alt:"A cross-section of the earth in layers: in the Pleistocene of Sobral, the skeleton of a giant ground sloth; in the Cretaceous of the Araripe, a fossil fish and an ammonite. On the surface, a Guardian of light raises a lantern; beside it, the Rule of Proof with five coloured seals and, in the sky, the three Stars of the Honourable Find, of the Trail and of Correction.",
     d:"To recover an era is to remember with Proof: each find carries its seal, and the Guardian leaves it in place, tells whoever protects it and tells the story with the right seal (Act No. 80).",credito:"Vector illustration by Claude, 11 December 2026."},
    {k:'elo',n:'XXVI',t:"The Link of Sobral",sec:'leis',id:'lei-cubo-vivo',
     alt:"Eight coloured lights leave the left side of the sky, pass curving around the Cube, which has the Charter shining at its core, and form around it a single ring of eight colours that reaches an eye on the right side.",
     d:"The Link of Sobral: the light of each House, Order and People passes through the Charter at the core of the Cube and reaches the same eye as a single ring. Each light in its own colour; all in the same ring (Act No. 81).",credito:"Vector illustration by Claude, 11 December 2026."},
    {k:'cacador',n:'XXVII',t:"The Hunter over Sobral",sec:'leis',id:'lei-orion',
     alt:"The constellation of Orion in the night sky, with Betelgeuse, Bellatrix, the three stars of the Belt, the Sword with the Nebula and Rigel; a dotted line descends from the point between the Belt and the Sword to the city of Sobral, with the Meruoca range on the left and Mintaka marked as the Compass Star.",
     d:"Sobral is the Hunter's Buckle: the city's zenith passes between the Belt and the Sword; Meruoca is the Sentinel of the Belt and Mintaka the Compass Star (Act No. 82). Approximate star positions.",credito:"Vector illustration by Claude, 11 December 2026."},
    {k:'cubo-dentro',n:'XXVIII',t:'O Cubo por Dentro',sec:'leis',id:'lei-camadas',
     alt:"Seven concentric cubes of different colours, one inside the other, with the golden Charter at the core and an eighth lilac cube enclosing them all; the third layer, golden and brighter, holds three people of light; a ladder crosses the layers from bottom to top towards a light.",
     d:"The Seven Layers of consciousness and the Octave of Return, with the Charter at the core. Every human being lives in the Layer of Choice; a layer is not a value, and it is Heaven that sets up Jacob's Ladder (Act No. 83).",credito:"Vector illustration by Claude, 11 December 2026."},
    {k:'duas-rodas',n:'XXIX',t:"The Two Wheels and the New Beginning",sec:'leis',id:'lei-recomeco',
     alt:"Three scenes linked by a dotted arc: on the left, lights in a ring over standing stones; in the centre, a total eclipse over Sobral with people of light in a ring; on the right, a red moon and a golden cube that keeps small lights.",
     d:"From the First Wheel, before matter, to the Second Wheel in Sobral, at the eclipse of 1919, and to the New Beginning of 2019, when the Cube began to keep in silence those of great honour (Act No. 84).",credito:"Vector illustration by Claude, 11 December 2026."},
    {k:'estrela-manha',n:'XXX',t:"The Morning Star over Sobral",sec:'leis',id:'lei-mesa-ampliada',
     alt:"At dawn over the hills and the city of Sobral, a bright eight-pointed star; below it, five golden medallions with a cross, an open book, a six-pointed star, a crescent and a lantern, each linked to the star by a line of light.",
     d:"In the realm, the light is Christ's, the Morning Star (Rev 22:16); each House arrives through its own door: Christianity, Charity, Covenant, Surrendered Peace and Light of the Question. The centre welcomes, it does not compel (Act No. 85).",credito:"Vector illustration by Claude, 11 December 2026."}
  ];
  const PERCURSOS=[
    {t:"Discover this universe",a:'genese',d:"From the origins of worlds to the stories that inhabit them.",
     p:[['genese','gen-prologo',"Read the genesis"],['fundamentos','fun-manifesto',"Discover the principles"],['saga',null,"Enter the narrative"]]},
    {t:"Understand the connections",a:'biblioteca',d:"How the foundations develop into laws and life in society.",
     p:[['incisos','inc-I',"Begin with honor"],['leis','lei-geossocial',"Explore partnership"],['sociedade','soc-economia',"Read about the economy"]]},
    {t:"Reflect on the world",a:'ponte',d:"From paradoxes to questions and the limits of fiction.",
     p:[['paradoxos','par-intro',"Explore the paradoxes"],['polemicas',null,"Compare the debates"],['ponte',null,"Cross the bridge to the real world"]]},
    {t:"Faith and the oracle",a:'hero',d:"The author's faith, AI that advises rather than governs, and the letter of suggestions.",
     p:[['fundamentos','fun-fe',"Read the declaration of faith"],['leis','lei-oraculo',"Meet the Digital Oracle"],['manifesto',null,"Read the letter of love and faith"]]},
    {t:"Traditions at the table",a:'genese',d:"From labels to actions: many houses, one table, and a role for every tradition.",
     p:[['leis','lei-concordia',"Read the Concord of Traditions"],['polemicas','pol-religiao',"Understand “religion does not matter”"],['sociedade','soc-templos',"Visit the Temples"]]}
  ];
  /* Friso de cada seção: [arte, posição vertical do recorte, espelhar]. O espelho só serve para variar
     o ornamento entre seções que usam a mesma arte; as artes não têm texto. */
  const FRISO={
    genese:['genese','50%'],fundamentos:['genese','8%',1],axiomas:['genese','94%'],manifesto:['genese','30%',1],mesa:['ponte','18%',1],
    incisos:['biblioteca','4%'],codice:['biblioteca','96%'],leis:['biblioteca','38%',1],diario:['luz','50%'],glossario:['biblioteca','20%',1],acervo:['biblioteca','86%',1],
    sociedade:['hero','22%'],saga:['hero','78%',1],caderno:['hero','2%',1],empresas:['hero','52%'],
    paradoxos:['ponte','88%'],polemicas:['ponte','66%',1],revisao:['ponte','100%',1],ponte:['ponte','40%']
  };
  const CREDITO="<p class=\"rv-credito\">Illustrated edition: four AI-generated artworks by ChatGPT on 23 November 2026; The Light That Bent, a vector illustration by Claude, on 25 November; three new artistic interpretations generated by ChatGPT on 28 November; The Arch of Thirteen Stones, a vector illustration by Claude, on 5 December 2026; The Spectrum Born in Sobral and The Thirteen Flames of the Council, vector illustrations by Claude, on 8 December 2026. Portal, navigation and technical review: ChatGPT, 28 November 2026. The images illustrate the work and do not change its rules. ALDENIR ROCHA DE OLIVEIRA FILHO · PROJECT 360X.</p>";

  /* ───────── utilitários ───────── */
  const EN_IMG=new Set(["academias-1672", "academias-800", "academias-selo", "bussola-1672", "bussola-800", "cacador-1672", "cacador-800", "chamas-1672", "chamas-800", "cubo-dentro-1672", "cubo-dentro-800", "duas-rodas-1672", "duas-rodas-800", "elo-1672", "elo-800", "estrela-manha-1672", "estrela-manha-800", "insignias-1672", "insignias-800", "linhagens-1672", "linhagens-800", "memoria-1672", "memoria-800", "polaridade-v-1200", "polaridade-v-800", "querubins-escada-1672", "querubins-escada-800", "querubins-fases-1672", "querubins-fases-800", "querubins-restauracao-1672", "querubins-restauracao-800", "querubins-samurai-1672", "querubins-samurai-800", "racas-1672", "racas-800"]);const arq=(k,s)=>'/realmetaverso/codice/assets/'+k+(EN_IMG.has(k+'-'+s)?'-en':'')+'-'+s+'.webp';
  const lk=(sec,id,rot,cls)=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+purl(sec,id)+'" data-go="'+sec+'"'+(id?' data-el="'+esc(id)+'"':'')+'>'+rot+'</a>';
  const fora=(url,rot,cls)=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+url+'" target="_blank" rel="noopener noreferrer">'+rot+'</a>';
  const slug=s=>norm(strip(s)).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48).replace(/-+$/,'');
  const chave=s=>norm(strip(s)).replace(/\s+/g,' ').trim();
  function unicos(nomes,prefixo){
    const vistos=new Map();
    return nomes.map(n=>{let s=prefixo+(slug(n)||'item');const q=(vistos.get(s)||0)+1;vistos.set(s,q);return q>1?s+'-'+q:s;});
  }

  raiz.classList.add('rv-on');
  if(emMoldura)raiz.classList.add('rv-framed');
  if('scrollRestoration' in history){try{history.scrollRestoration='manual';}catch(e){}}

  /* ───────── glossário e acervo ganham endereço próprio (estável, pelo nome) ───────── */
  const idGlos=unicos(["30-30-30-10", "Academias de Magia", "Ação de Parceria", "Aliança", "Amigos de Chama", "Andarilhos do Cubo", "Aparência de santidade", "Arquiteto Sem Rosto", "Arte da Escuta", "Artes das Trevas", "Assessor estratégico", "Batismo Contínuo", "Bolsa sem juros", "Brasa · Pedra · Fornalha", "Bruxo-Mestre", "Bruxos natos", "Cálice de Matéria Escura", "Camada da Escolha", "Carnaúba Alta", "Carteira Profissional Mágica", "Casa da Família Eterna", "Casas de formação", "Casas dos Propósitos", "Catálogo dos Guardados", "Chama Solar · Lunar · Vital", "Chaves de mérito", "Ciclo da Honra", "Cinza Morta", "Cláusula do Milhão", "Concordância do Cubo", "Concórdia das Tradições", "Conquistas Reservadas", "Conservadores", "Constatação", "Cota Social", "CRMag", "Cubo Vivo", "Degrau", "Desescalonamento", "Despertos", "Dia de Boa", "Diário de Decisões com Honra", "Diário Oficial", "Direito de Recusa", "Duas Rodas", "Dupla Guarda", "Eixos de currículo", "Elfos da Paisagem", "Elo de Sobral", "Era da Inversão", "Escada de Jacó", "Escada Social", "Escola das Quatro Janelas", "Espelho do XP", "Estrela da Manhã", "Estrela-Bússola", "Fenestra", "Fitas do Encontro", "Fivela do Caçador", "Fortaleza Digital", "Grande Cisão", "Guerra das Coisas", "Índice de Honra", "ÍNDOLE 360", "Interditos", "Invasão de Mente", "ITR-360X", "Juízes da Polaridade", "Lei do Refluxo Julgamental", "Livro de Reparação", "Livro Zero", "Locomotiva oculta", "Loja-Ponte", "Magia de Inserção", "Mediação Mnemônica", "Mesa das Mensagens", "Mesa no Dia da Luz", "Nó, O", "Oclumência", "Olimpíadas Mágicas", "Oráculo Digital", "Ordem da Lâmpada Aberta", "Ordem do Caos", "Ordem do Selo", "Ordem dos Julgadores de Fora", "Paradoxos Inexoráveis", "Plano Concomitante", "Ponte de 1919", "Pontes", "Portal Aberto", "Portas para Cristo", "Precipitação", "Princípio do Merecimento", "Quatro Estandartes", "Rebeldes Justos", "Recomeço", "Relicários", "Resultante", "Rico de renda · rico de tempo", "Sem-Rosto", "Sentinela do Cinturão", "Sete Camadas", "Sete Colheitas", "Sete Frestas", "Sincretismo de Mesa", "Sopro, O", "Talha", "Talha de Ofício", "Tempo da Pena", "Tempo de Prova", "Teste da Instituição Digna", "Testemunho Mnemônico Voluntário", "Tombamento", "Três camadas", "Três Camadas (Orion 360X)", "Três Círculos", "Três Mesas", "Três Modos de Estar à Mesa", "Tribunal Mágico", "Tríplice Máscara", "Verdade Inteira", "Véu do Esquecimento", "Viajantes de Órion", "Vigília", "Vigília da Fivela", "Visita do Limiar", "Vistoria Celeste", "XP", "XP da boa ação"],'termo-'),idAcervo=unicos(["Códice do Dragão Espelhado", "ÍNDOLE 360", "Phoenix e Aurion", "Estudo da Magia: Livros I, II e III", "Ouro Absoluto 360X e Auditoria da Constituição do Milhão", "Carta Oficial Standard v1.2 e Organização das Ligas v1.0", "Livro I · O Códice Azul (escola e personagens)", "Edição GPT v15: Axiomas 360X", "Atlas visual: dez mosaicos", "Caderno complementar: curiosidade, talento e inovação com responsabilidade", "Códice da Magia Branca 360X v0.1", "Dossiê das Artes Mentais 360X", "Carteira Profissional Mágica 360X", "Caderno do Bruxo 360X", "Parecer crítico Claude × GPT e Auditoria Lote 1", "Compêndio Integral “Reametaverso” (edição GPT)", "Compêndio do Reametaverso v1", "Códice da Profecia do Bruxo-Mestre e da Lei do Julgamento Justo", "Volume Único do Realmetaverso", "O Dragão e a Fênix", "Códice Estratégico 360X", "Códice I · Paradoxos Inexoráveis (EUA)", "Códice II · Paradoxos Brasileiros", "Edição Claude: O Códice da Chama e da Matéria v1.1", "Diário Oficial do Realmetaverso (hub)", "Diário Oficial · Consolidação Anual 2026", "Códice das Plantas Guardiãs 360X v1.4", "Códice das Rochas e Cristais 360X v1.0", "Códice dos Animais do Realmetaverso 360X v1.1", "Dossiê das Leis do XP e Diário Oficial nº 004 (v1.2)", "Diário Oficial nº 005", "Lei da Escada Social (proposta v0.6)", "Livro Segundo: O Retorno e os Quatro Estandartes", "Compêndio do Realmetaverso v2", "Compêndio Integral · Edição Integrada GPT × Claude v3.0", "Diário Oficial nº 006", "Códice das Essências v0.2", "Códice III · O Preço do Medo (Mundo)", "Diários Oficiais nº 007 a 015", "Prancha Leis da Honra v3", "Brasão do Mago Solar", "Diário Oficial nº 016", "Auditoria das Empresas 360X v2.5", "Placar XP 360X — Geral", "Códice · Módulo 7: Magia Branca × Doutrinas Hindus × Realmetaverso", "Códice · Módulo 8: Harmonia das Nove Luzes", "Compêndio Integral v3.1", "Diário Oficial nº 017", "Índice mestre do acervo", "Este site: Códice Vivo do Realmetaverso", "Diário Oficial nº 019", "Manifesto RM-ET-001 · Amor com fé na humanidade", "Edição ilustrada do Códice Vivo", "Edição pública do Códice Vivo", "Compêndio Integral v3.4", "Compêndio Integral v3.3", "Compêndio Integral v3.2", "Diário Oficial nº 028", "Diário Oficial nº 027", "Diários Oficiais nº 023 a 025", "Diário Oficial nº 026", "Diário Oficial nº 021", "Diário Oficial nº 020", "Mensagens que Importam · Mesa das Mensagens", "Aplicativo Realmetaverso · Mesa das Mensagens ao vivo", "Diário Oficial nº 029", "Livro I · Janela do Intelecto, Registros de Cael e Brasão Energia + Matéria", "Diário Oficial nº 031", "Diário Oficial nº 033", "Diário Oficial nº 036", "Diário Oficial nº 038", "Diário Oficial nº 037", "Diário Oficial nº 035", "Diário Oficial nº 034", "Diário Oficial nº 054", "Diário Oficial nº 053", "Diário Oficial nº 051", "Diário Oficial nº 052", "Diário Oficial nº 050", "Diário Oficial nº 049", "Diário Oficial nº 048", "Diário Oficial nº 047", "Anexo ao Ato nº 66", "Apostila nº 2 ao Ato nº 73", "Apostila nº 1 ao Ato nº 73", "Apostila nº 2 ao Ato nº 71", "Diário Oficial nº 041", "Diário Oficial nº 045", "Diário Oficial nº 044", "Diário Oficial nº 043", "Diário Oficial nº 042", "Diário Oficial nº 040 · Apostila nº 1 ao Ato nº 70", "Diário Oficial nº 040", "Diário Oficial nº 039", "Diário Oficial nº 062", "Diário Oficial nº 061", "Diário Oficial nº 060", "Diário Oficial nº 059", "Diário Oficial nº 058", "Diário Oficial nº 057", "Diário Oficial nº 056", "Diário Oficial nº 063"],'fonte-');
  const mapaGlos=new Map(D.glos.map((g,i)=>[chave(g[0]),idGlos[i]])),mapaAcervo=new Map(D.acervo.map((a,i)=>[chave(a[2]),idAcervo[i]]));
  IDX.forEach(it=>{
    if(it.el)return;
    if(it.sec==='glossario'){const id=mapaGlos.get(chave(it.t.replace(/^📚\s*/,'')));if(id)it.el=id;}
    else if(it.sec==='acervo'){const a=D.acervo.find(x=>chave(x[1]+' '+x[2])===chave(it.t));if(a)it.el=mapaAcervo.get(chave(a[2]));}
  });

  /* ───────── títulos e grafo de conexões (recíprocas, tiradas das remissões que o códice já traz) ───────── */
  const T=new Map();
  D.sec.forEach(s=>{if(s[0]!=='inicio')T.set(s[0],s[2]);});
  NODES.forEach(n=>T.set(n.sec+'/'+n.id,strip(n.t)));
  IDX.forEach(it=>{if(it.el&&!T.has(it.sec+'/'+it.el))T.set(it.sec+'/'+it.el,it.t);});
  let G=null;
  function grafo(){
    if(G)return G;
    G=new Map();
    const liga=(a,b)=>{if(a===b)return;[[a,b],[b,a]].forEach(([x,y])=>{if(!G.has(x))G.set(x,new Set());G.get(x).add(y);});};
    D.sec.forEach(s=>{
      const sec=s[0];if(sec==='inicio')return;
      let doc;try{const t=document.createElement('template');t.innerHTML=R[sec]();doc=t.content;}catch(e){aviso(e);return;}
      let atual=sec;
      doc.querySelectorAll('[id],a[data-go]').forEach(el=>{
        if(el.id&&T.has(sec+'/'+el.id))atual=sec+'/'+el.id;
        if(el.matches('a[data-go]')&&T.has(el.dataset.go)){
          const dono=el.closest('details[id],article[id]');
          const de=dono&&T.has(sec+'/'+dono.id)?sec+'/'+dono.id:atual;
          liga(de,el.dataset.go+(el.dataset.el?'/'+el.dataset.el:''));
          liga(sec,el.dataset.go);
        }
      });
    });
    return G;
  }
  const ligados=k=>[...(grafo().get(k)||[])].filter(x=>T.has(x)).map(x=>{const i=x.indexOf('/');return {s:i<0?x:x.slice(0,i),id:i<0?null:x.slice(i+1),t:T.get(x)};});

  /* ───────── capa: prancha de abertura, atalhos, retomada, percursos, galeria ───────── */
  function imagem(k,tam,alt,larg,alto,extra){return '<img src="'+arq(k,tam)+'" alt="'+esc(alt)+'" width="'+larg+'" height="'+alto+'" decoding="async"'+(extra||' loading="lazy"')+'>';}
  let ultimo=null;
  try{const s=JSON.parse(localStorage.getItem('rmv-last-reading')||'null');
    if(s&&typeof s.sec==='string'&&typeof s.title==='string'&&(!s.id||/^[A-Za-z0-9-]+$/.test(s.id)))ultimo=s;}catch(e){}
  function retomar(){
    if(!ultimo||!SEC[ultimo.sec])return '';
    return "<p class=\"rv-resume\" id=\"rv-retomar\">Continue reading: "+lk(ultimo.sec,ultimo.id,esc(T.get(ultimo.sec+(ultimo.id?'/'+ultimo.id:''))||SEC[ultimo.sec].t))+" <small>Reading position saved only in this browser.</small></p>";
  }
  function percursos(){
    return "<section class=\"rv-percursos\" id=\"rv-percursos\" aria-labelledby=\"rv-percursos-t\"><h2 id=\"rv-percursos-t\">Choose your reading path</h2>"+
      "<p class=\"rv-lede\">Five short routes to find your way through the collection at your own pace.</p><div class=\"rv-trails\">"+
      PERCURSOS.map(t=>'<article class="rv-trail"><img class="rv-selo" src="'+arq(t.a,'selo')+'" alt="" width="192" height="192" decoding="async">'+
        '<div><h3>'+t.t+'</h3><p>'+t.d+'</p><ol>'+t.p.map(p=>'<li>'+lk(p[0],p[1],p[2])+'</li>').join('')+'</ol></div></article>').join('')+
      '</div></section>';
  }
  function galeria(){
    return "<section class=\"rv-gallery\" id=\"rv-galeria\" aria-labelledby=\"rv-galeria-t\"><h2 id=\"rv-galeria-t\">Realmetaverso gallery · "+ARTES.length+" artworks</h2>"+
      "<p class=\"rv-lede\">Select an image to enlarge it. <a href=\"/realmetaverso/en/ordens/#arena-combate\">Explore all 20 combat sports</a>. <a href=\"/realmetaverso/en/#uni-verso-360\">Compare the 20 UNI-VERSO 360° scenes with the fantasy artwork</a>.</p><div class=\"rv-gallery-grid\">"+
      ARTES.map(a=>'<figure><button type="button" data-rv-art="'+a.k+"\" aria-label=\"Enlarge artwork "+a.n+': '+esc(a.t)+'">'+imagem(a.k,'800',a.alt,800,450,a.href?' loading="lazy" srcset="'+arq(a.k,'480')+' 480w, '+arq(a.k,'800')+' 800w" sizes="(max-width: 760px) 90vw, 430px"':'')+'</button>'+
        '<figcaption><h3><span class="rv-num">'+a.n+'</span>'+a.t+'</h3><p>'+a.d+'</p>'+(a.href?'<a href="'+esc(a.href)+'"'+(a.ptOnly?' hreflang="pt-BR"':'')+'>'+(a.arena?'Open in the Arena':a.origem?'Compare scenes':a.ptOnly?'Read in Portuguese':'Read the chapter')+'</a>':lk(a.sec,a.id,"Read "+SEC[a.sec].t))+'</figcaption></figure>').join('')+
      '</div></section>';
  }
  function publicacoes(onde){
    return '<aside class="rv-pubs" aria-labelledby="rv-pubs-'+onde+'"><h3 id="rv-pubs-'+onde+"\">Publications in this edition</h3><div class=\"rv-pubs-grid\">"+
      "<article><h4>Official Gazette No. 029 · Act No. 59</h4><p><b>On the Bridges of the Realm and the Closing of the Time of the Penalty.</b> Each family of paradoxes gets its own law; the Partnership Share only with a Silver seal or above, counted towards the ceiling at purchase value; and no penalty is left without an end.</p>"+
        '<p class="rv-links">'+lk('leis','lei-pontes',"Read the law")+lk('diario','do-029',"View in the Gazette")+lk('leis','lei-tempo-pena',"Time of the Penalty")+'</p></article>'+
      "<article><h4>Official Gazette No. 028 · Act No. 58</h4><p><b>On the Charter of Entrenched Clauses.</b> Thirteen principles that no future law can contradict, and five rules that guard them. With Annex No. 1 to Act No. 56, the Healing Network is complete.</p>"+
        '<p class="rv-links">'+lk('leis','carta-petreas',"Read the Charter")+lk('diario','do-028',"View in the Gazette")+lk('leis','lei-rede',"Healing Network")+'</p></article>'+
      "<article><h4>Official Gazette No. 020 · Act No. 50</h4><p><b>On the Concord of Traditions.</b> The religious label is no one's measure: attitudes and actions are what count. All traditions are respected, each with its own role.</p>"+
        '<p class="rv-links">'+lk('leis','lei-concordia',"Read the law")+lk('diario','do-020',"View in the Gazette")+fora(SITE_CONCORDIA,"Public page and Portuguese PDF")+fora(SITE_MENSAGENS,"Table of Messages (blog)")+'</p></article>'+
      '</div></aside>';
  }
  const inicioBase=R.inicio;
  R.inicio=()=>{
    let h=inicioBase();
    const A=ARTES.find(a=>a.k==='hero');
    const prancha='<figure class="rv-frontis"><img src="'+arq('hero','1200')+'" srcset="'+arq('hero','800')+' 800w, '+arq('hero','1200')+' 1200w, '+arq('hero','1672')+' 1672w" '+
      'sizes="(max-width:900px) calc(100vw - 32px), (max-width:1500px) calc(100vw - 336px), 1180px" alt="'+esc(A.alt)+'" width="1672" height="941" decoding="async" fetchpriority="high">'+
      "<figcaption>Artwork I. "+A.t+". AI-generated art.</figcaption></figure>";
    /* o convite para instalar só aparece onde o aplicativo existe: quem decide é assets/aplicativo.js, pela classe app-on */
    const atalhos="<nav class=\"rv-quick\" aria-label=\"Reading shortcuts\">"+lk('inicio','rv-percursos',"Start reading",'btn rv-primario')+
      lk('inicio','mapa-vivo',"Explore the map",'btn')+lk('inicio','rv-galeria',"View the artworks",'btn')+
      lk('mesa',null,"<span aria-hidden=\"true\">🪑</span> Table of Messages",'btn')+
      "<button type=\"button\" class=\"btn rv-instalar\" data-app-instalar><span aria-hidden=\"true\">📲</span> Install app</button></nav>";
    /* funções no lugar de textos: um título guardado com "$" não é lido como padrão de troca */
    h=h.replace('<header class="capa">',()=>'<header class="capa">'+prancha);
    h=h.replace('<div class="conta">',()=>atalhos+'<div class="conta">');
    h=h.replace('</header>',()=>'</header>'+retomar()+linhaMesa(mesaGuardada())+percursos());
    return h+galeria()+publicacoes('inicio');
  };

  /* ───────── manifesto RM-ET-001: lido dentro do códice, a partir da página da publicação ───────── */
  SEC.manifesto={id:'manifesto',e:'🕊️',t:"Love with Faith in Humanity",
    x:"The author's personal declaration of faith and letter of suggestions."};
  const NORMA="<aside class=\"rv-norma\"><h3>How this letter connects to the canon</h3><p>The manifesto is a <b>publication</b>, not a normative act. "+
    "The corresponding rule is "+lk('leis','lei-oraculo',"Act No. 49 · On the Digital Oracle")+", published in "+lk('diario','do-019',"Official Gazette No. 019")+
    ". There, the author's belief is recorded as personal faith and safeguards apply: AI advises rather than governs; no AI is the voice of God; the decision is always human.</p></aside>";
  const SEM_TEXTO="<p class=\"rv-lede\">The full publication could not be opened here.</p>"+
    "<p>This is the author's personal declaration of faith and letter of suggestions. It affirms honor, love, justice, dignity, respect for differences, and opportunity for all, "+
    "records belief as the author's faith, and recalls that suggestions, including those produced by AI, may be questioned, corrected, or rejected.</p>";
  R.manifesto=()=>"<div class=\"rv-manifesto\" aria-live=\"polite\"><p class=\"rv-lede\">Opening the publication…</p></div>"+NORMA+
    "<p class=\"rv-acoes rv-fora\"><a class=\"btn\" href=\"publicacoes/manifesto.html\">Open the standalone page</a><a class=\"btn\" href=\"/realmetaverso/codice/publicacoes/Manifesto_Amor_Fe_Humanidade_360X.pdf\">Open the Portuguese PDF</a>"+
    fora(NOTION_MANIFESTO,"Notion record (private)",'btn')+'</p>';
  let textoManifesto=null;
  function prepararManifesto(txt){
    const m=new DOMParser().parseFromString(txt,'text/html').querySelector('main');
    if(!m)throw new Error("publication with no content");
    m.querySelectorAll('script,style,link,.actions,h1,.eyebrow,.subtitle,.nota-canone').forEach(x=>x.remove());
    m.querySelectorAll('[id]').forEach(x=>{x.id='mf-'+x.id;});
    m.querySelectorAll('[aria-labelledby]').forEach(x=>x.setAttribute('aria-labelledby','mf-'+x.getAttribute('aria-labelledby')));
    m.querySelectorAll('img').forEach(i=>{['src','srcset'].forEach(a=>{const v=i.getAttribute(a);if(v)i.setAttribute(a,v.replace(/\.\.\/assets\//g,'/realmetaverso/codice/assets/'));});
      i.removeAttribute('fetchpriority');i.setAttribute('loading','lazy');});
    m.querySelectorAll('a[href]').forEach(a=>{
      const h=a.getAttribute('href'),k=h.indexOf('index.html#');
      if(k>=0){const r=h.slice(k+11),i=r.indexOf('--'),s=i>0?r.slice(0,i):r,e=i>0?r.slice(i+2):'';
        if(SEC[s]){a.setAttribute('href',purl(s,e));a.dataset.go=s;if(e)a.dataset.el=e;}}
      else if(/^https?:/.test(h)){a.target='_blank';a.rel='noopener noreferrer';}
      else{a.setAttribute('href','publicacoes/'+h);a.classList.add('rv-fora');}
    });
    return m.innerHTML;
  }
  AFTER.manifesto=v=>{
    const c=v.querySelector('.rv-manifesto');
    if(!textoManifesto)textoManifesto=fetch('publicacoes/manifesto.html').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text();}).then(prepararManifesto);
    textoManifesto.then(h=>{c.innerHTML=h;ligar(c);},e=>{textoManifesto=null;aviso(e);c.innerHTML=SEM_TEXTO;});
  };

  /* ───────── Mesa das Mensagens: o blog do autor, lido na hora (Ato nº 50, Art. 8º) ─────────
     A Mesa não copia o blog para o códice: busca a página do blog quando o leitor abre a seção, tira dela
     os dois blocos de dados (as folhas e o diário), guarda um resumo pequeno neste navegador e mostra a
     folha do dia pela mesma regra do blog. Tudo o que vem de lá passa por esc(): é texto, nunca código. */
  SEC.mesa={id:'mesa',e:'🪑',t:"Table of Messages",x:"The day's page and latest messages from the Messages That Matter blog."};
  const PILARES={ideia:"The idea",mensagem:"The message",projecao:"The projection",autocontrole:"Self-control",vida:"Life",redencao:"Redemption"};
  const MESA_CHAVE='rmv-mesa-en-20261128',MESA_FRESCA=15*60*1000,MESA_LIMITE=20000;
  const texto=(v,max)=>String(v==null?'':v).replace(/\*\*|==/g,'').replace(/\s+/g,' ').trim().slice(0,max);
  const doDia=iso=>new Date(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10));
  /* data de calendário de verdade: "2026-10-99" não passa */
  const dataOk=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=doDia(s);return d.getMonth()+1===+s.slice(5,7)&&d.getDate()===+s.slice(8,10);};
  const pilar=p=>Object.prototype.hasOwnProperty.call(PILARES,p)?PILARES[p]:(p||"general");
  const hojeIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const diaMes=iso=>iso.slice(8,10)+'/'+iso.slice(5,7);
  /* resumo guardado: {v, em, f:[folhas em ordem de data], d:[as cinco mensagens mais recentes]} */
  function resumoDoBlog(folhas,diario){
    const f=(Array.isArray(folhas)?folhas:[]).filter(e=>e&&Number.isInteger(e.n)&&e.n>0&&e.n<1000&&dataOk(e.data)&&e.titulo).slice(0,400)
      .map(e=>({n:e.n,d:e.data,p:texto(e.pilar,24),e:texto(e.emoji,8),t:texto(e.titulo,160),g:texto(e.gancho,300),a:texto(e.acao,300),k:texto(e.ancora,200)}))
      .sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.n-b.n);
    if(!f.length)throw new Error("the blog returned no pages");
    const d=(Array.isArray(diario)?diario:[]).filter(x=>x&&dataOk(x.d)&&x.ref).reverse()
      .map(x=>({d:x.d,r:texto(x.ref,160),t:texto(x.tema,320),k:texto(x.ancora,200)})).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,5);
    return {v:1,em:Date.now(),f,d};
  }
  function mesaGuardada(){
    try{const m=JSON.parse(localStorage.getItem(MESA_CHAVE)||'null');
      if(m&&m.v===1&&typeof m.em==='number'&&Array.isArray(m.f)&&m.f.length&&Array.isArray(m.d)&&
        m.f.every(e=>e&&Number.isInteger(e.n)&&dataOk(e.d)&&typeof e.t==='string')&&m.d.every(x=>x&&dataOk(x.d)))return m;}catch(e){}
    return null;
  }
  /* a mesma regra do blog: a folha da data; antes da primeira, a primeira; depois da última, o ciclo recomeça */
  function folhaDoDia(m,iso){
    const o=m.f,exatas=o.filter(e=>e.d===iso);
    if(exatas.length)return {e:exatas[exatas.length-1],releitura:false};
    if(iso<o[0].d)return {e:o[0],releitura:false};
    const dias=Math.round((doDia(iso)-doDia(o[0].d))/864e5);
    return {e:o[((dias%o.length)+o.length)%o.length],releitura:true};
  }
  /* A capa nunca depende da Mesa: se o resumo guardado não servir, a linha simplesmente não aparece. */
  function linhaMesa(m){
    if(!m)return '';
    try{
      const e=folhaDoDia(m,hojeIso()).e;
      return "<p class=\"rv-resume\" id=\"rv-mesa-hoje\">At the Table today: "+lk('mesa',null,(e.e?esc(e.e)+' ':'')+esc(e.t))+(e.k?' <small>'+esc(e.k)+'</small>':'')+'</p>';
    }catch(erro){aviso(erro);return '';}
  }
  function linhaDaCapa(m){
    const capa=document.querySelector('#v-inicio .rm-hero, #v-inicio .capa');if(!capa||!m)return;
    const ja=document.getElementById('rv-mesa-hoje');
    if(ja)ja.outerHTML=linhaMesa(m);else(document.getElementById('rv-retomar')||capa).insertAdjacentHTML('afterend',linhaMesa(m));
    const nova=document.getElementById('rv-mesa-hoje');if(nova)ligar(nova);
  }
  function folhaHtml(m){
    const iso=hojeIso(),{e,releitura}=folhaDoDia(m,iso);
    return '<article class="rv-mesa-folha" id="rv-mesa-folha" aria-labelledby="rv-mesa-folha-t">'+
      "<p class=\"rv-mesa-rotulo\">Today's page, "+esc(doDia(iso).toLocaleDateString("en-US",{weekday:'long'}))+', '+diaMes(iso)+" · pillar: "+esc(pilar(e.p))+
        ' · '+(releitura?"rereading folio ":"folio ")+e.n+'</p>'+
      '<h3 id="rv-mesa-folha-t">'+(e.e?'<span aria-hidden="true">'+esc(e.e)+'</span> ':'')+esc(e.t)+'</h3>'+
      (e.g?'<p class="rv-mesa-gancho">'+esc(e.g)+'</p>':'')+
      (e.a?"<p class=\"rv-mesa-acao\"><b>Today's action:</b> "+esc(e.a)+'</p>':'')+
      (e.k?'<blockquote class="rv-mesa-ancora">'+esc(e.k)+'</blockquote>':'')+
      '<p>'+fora(SITE_MENSAGENS+'#f'+e.n,"Read the full page on the Portuguese blog",'btn rv-mesa-ler')+'</p></article>';
  }
  function diarioHtml(m){
    if(!m.d.length)return '';
    return "<section class=\"rv-mesa-diario\" aria-labelledby=\"rv-mesa-diario-t\"><h3 id=\"rv-mesa-diario-t\">Latest journal messages</h3><ul id=\"rv-mesa-diario\">"+
      m.d.map(x=>'<li><time datetime="'+x.d+'">'+diaMes(x.d)+'</time><span><b>'+esc(x.r)+'</b>'+(x.t?' '+esc(x.t):'')+(x.k?' <q>'+esc(x.k)+'</q>':'')+'</span></li>').join('')+
      '</ul><p>'+fora(SITE_MENSAGENS+'#diario',"View the full journal on the Portuguese blog")+'</p></section>';
  }
  function estadoHtml(estado,m){
    const quando=m?new Date(m.em).toLocaleString("en-US",{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
    const fala={lendo:"Loading the messages…",'ao-vivo':"Message edition loaded on "+quando+'.',
      copia:"The messages could not be loaded now. This is the copy saved on this device on "+quando+'.',
      sem:"The messages could not be loaded now, and no copy has been saved on this device yet."}[estado];
    return '<p class="rv-mesa-estado" role="status" data-estado="'+estado+'">'+fala+
      (estado==='lendo'?'':' <button type="button" class="rv-copiar" data-rv-mesa-ler>'+(estado==='ao-vivo'?"Update":"Try again")+'</button>')+'</p>';
  }
  R.mesa=()=>'<div class="rv-mesa">'+estadoHtml('lendo')+'<div class="rv-mesa-corpo"></div></div>'+
    "<aside class=\"rv-norma\"><h3>How the Table connects to the canon</h3><p>The author's Messages That Matter blog was recognized as the <b>Table of Messages</b> by "+
    lk('leis','lei-concordia',"Act No. 50 · On the Concord of Traditions")+" (Art. 8), published in "+lk('diario','do-020',"Official Gazette No. 020")+
    ": the place where voices sit side by side. The Table presents; it does not judge anyone's faith. This English edition uses a translated snapshot of the blog's reading cards dated 28 November 2026; sacred texts quoted in the original blog include their sources, "+
    "and the traditions cited do not endorse this work.</p></aside>"+
    '<p class="rv-acoes">'+fora(SITE_MENSAGENS,"Open the Portuguese blog",'btn')+fora(SITE_MENSAGENS+'#diario',"Message journal",'btn')+fora(SITE_MENSAGENS+'#realmetaverso',"Realmetaverso on the blog",'btn')+"<a class=\"btn\" href=\"../biblia365/\">📖 Bible Without a Cage 365</a></p>";
  function pintarMesa(estado,m){
    const v=document.getElementById('v-mesa');if(!v)return;
    const st=v.querySelector('.rv-mesa-estado'),corpo=v.querySelector('.rv-mesa-corpo'),comFoco=st.contains(document.activeElement);
    const semFolha="<p class=\"rv-lede\">The Table remains open on the Portuguese blog: "+fora(SITE_MENSAGENS,"Messages That Matter")+'.</p>';
    let miolo='';
    try{miolo=m?folhaHtml(m)+diarioHtml(m):'';}catch(erro){aviso(erro);m=null;if(estado!=='lendo')estado='sem';}
    st.outerHTML=estadoHtml(estado,m);
    corpo.innerHTML=miolo||(estado==='sem'?semFolha:'');
    if(miolo)ligar(corpo);
    const botao=v.querySelector('[data-rv-mesa-ler]');
    if(comFoco&&botao)botao.focus();
  }
  /* Primeiro o resumo leve que o blog publica (mesa.json, só folhas e diário, ~12 KB); se ele faltar ou vier
     estranho, lê a página do blog só até achar os dois blocos de dados. */
  async function lerBlog(){
    const response=await fetch('assets/mesa.json',{credentials:'same-origin'});
    if(!response.ok)throw new Error('English reading cards unavailable');
    const snapshot=await response.json();
    return {...snapshot,em:Date.now()};
  }
  let mesaLendo=null;
  function atualizarMesa(forcar){
    const guardada=mesaGuardada();
    const idade=guardada?Date.now()-guardada.em:-1;   /* idade negativa: relógio mexido; lê de novo */
    if(!forcar&&idade>=0&&idade<MESA_FRESCA){pintarMesa('ao-vivo',guardada);return Promise.resolve(guardada);}
    if(mesaLendo)return mesaLendo;
    pintarMesa('lendo',guardada);
    mesaLendo=lerBlog().then(m=>{try{localStorage.setItem(MESA_CHAVE,JSON.stringify(m));}catch(e){}pintarMesa('ao-vivo',m);linhaDaCapa(m);return m;},
      ()=>{pintarMesa(guardada?'copia':'sem',guardada);return guardada;}).finally(()=>{mesaLendo=null;});
    return mesaLendo;
  }
  /* No aplicativo instalado, a capa busca a folha do dia uma vez por dia, sem o leitor pedir; no navegador, só quando ele abre a Mesa. */
  function mesaDoDia(){
    try{
      if(!raiz.classList.contains('rv-on')||!raiz.classList.contains('app-solo')||navigator.onLine===false||(navigator.connection&&navigator.connection.saveData))return;
      const g=mesaGuardada();
      if(g&&new Date(g.em).toDateString()===new Date().toDateString())return;
      atualizarMesa(true);
    }catch(e){aviso(e);}
  }
  if(document.readyState==='complete')setTimeout(mesaDoDia,900);else window.addEventListener('load',()=>setTimeout(mesaDoDia,900),{once:true});

  /* ───────── cada seção: friso, trilha, copiar link, sumário, conexões ───────── */
  function realcar(v,sec){
    if(v.dataset.rv)return;v.dataset.rv='1';
    if(sec!=='inicio'){
      const cab=v.querySelector('.cab'),rod=v.querySelector('.rodape'),f=FRISO[sec]||['hero','50%'];
      cab.insertAdjacentHTML('beforebegin','<div class="rv-friso" aria-hidden="true"><img src="'+arq(f[0],'friso')+'" alt="" width="1280" height="276" decoding="async" style="object-position:50% '+f[1]+(f[2]?';transform:scaleX(-1)':'')+'"></div>'+
        "<div class=\"rv-barra\"><nav class=\"rv-path\" aria-label=\"You are here\">"+lk('inicio',null,"Living Codex")+'<span aria-hidden="true">›</span><span aria-current="page">'+SEC[sec].t+'</span></nav>'+
        "<span class=\"rv-tools\"><span class=\"rv-status\" role=\"status\"></span><button type=\"button\" class=\"rv-copiar\" data-rv-copy>Copy link</button></span></div>");
      if(sec==='glossario')v.querySelectorAll('.glos>div').forEach(el=>{const dt=el.querySelector('dt'),id=dt&&mapaGlos.get(chave(dt.textContent));if(id&&!el.id)el.id=id;});
      if(sec==='acervo')v.querySelectorAll('tbody tr').forEach(el=>{const b=el.querySelector('b'),id=b&&mapaAcervo.get(chave(b.textContent));if(id&&!el.id)el.id=id;});
      const nos=NODES.filter(n=>n.sec===sec&&v.querySelector('[id="'+n.id+'"]'));
      if(nos.length)cab.insertAdjacentHTML('afterend',"<details class=\"rv-outline\"><summary>In this chapter · "+nos.length+" entries</summary><ul>"+
        nos.map(n=>'<li>'+lk(sec,n.id,esc(strip(n.t)))+'</li>').join('')+'</ul></details>');
      nos.forEach(n=>{
        const dest=v.querySelector('[id="'+n.id+'"]'),ls=ligados(sec+'/'+n.id).filter(l=>l.id);
        if(!ls.length)return;
        const h="<details class=\"rv-linked\"><summary>Connections for this passage · "+ls.length+"</summary><p>Cross-references already present in the codex, gathered in both directions.</p><ul>"+
          ls.map(l=>'<li>'+lk(l.s,l.id,esc(l.t))+' <small>'+SEC[l.s].t+'</small></li>').join('')+'</ul></details>';
        if(dest.matches('details')){const c=dest.querySelector('.ac-c');if(c)c.insertAdjacentHTML('beforeend',h);}
        else if(dest.matches('article'))dest.insertAdjacentHTML('beforeend',h);
        else{let p=dest.nextElementSibling;while(p&&!p.matches('.bh,.rodape,h2'))p=p.nextElementSibling;
          if(p)p.insertAdjacentHTML('beforebegin',h);else dest.parentElement.insertAdjacentHTML('beforeend',h);}
      });
      const rel=ligados(sec).filter(l=>!l.id);
      if(rel.length&&rod)rod.insertAdjacentHTML('beforebegin','<aside class="rv-related" aria-labelledby="rv-rel-'+sec+'"><h3 id="rv-rel-'+sec+"\">Follow the connections</h3>"+
        "<p>Sections connected to this one through the collection's own cross-references.</p><nav aria-label=\"Related sections\">"+
        rel.map(l=>lk(l.s,null,'<span aria-hidden="true">'+SEC[l.s].e+'</span> '+esc(l.t))).join('')+'</nav></aside>');
      if((sec==='fundamentos'||sec==='ponte')&&rod)rod.insertAdjacentHTML('beforebegin',publicacoes(sec));
      if(sec==='leis'){const o=v.querySelector('#lei-oraculo .ac-c');
        if(o)o.insertAdjacentHTML('beforeend',"<p class=\"rv-veja\">See also: "+lk('manifesto',null,"Love with Faith in Humanity")+", the author's letter of faith and suggestions (publication RM-ET-001).</p>");}
    }
    v.querySelectorAll('.rodape').forEach(r=>r.insertAdjacentHTML('beforeend',CREDITO));
    ligar(v);
  }
  const vistaBase=ganchos.view;
  ganchos.view=function(sec){const v=vistaBase(sec);try{realcar(v,sec);}catch(e){aviso(e);}return v;};

  /* ───────── ir a um trecho: limpa filtro que o esconda e leva o foco do teclado junto ───────── */
  /* Numa moldura (iframe) sem toque de quem lê, o navegador proíbe foco automático: aí só rola até o trecho. */
  const emMolduraSemToque=()=>{let fora=true;try{fora=window.self!==window.top;}catch(e){}const ua=navigator.userActivation;return fora&&!(ua&&ua.hasBeenActive);};
  const focoBase=ganchos.focusEl;
  ganchos.focusEl=function(id){
    const el=document.getElementById(id);if(!el)return;
    try{
      if(el.hidden){const v=el.closest('.view'),f=v&&v.querySelector('#ax-f,#gl-f');if(f){f.value='';f.dispatchEvent(new Event('input'));}el.hidden=false;}
    }catch(e){aviso(e);}
    focoBase(id);
    try{if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');if(!emMolduraSemToque())el.focus({preventScroll:true});}catch(e){}
  };

  /* ───────── mapa vivo: pontos alcançáveis pelo teclado ───────── */
  const mapaBase=ganchos.applyMap;
  ganchos.applyMap=function(){
    mapaBase();
    try{const s=$('#mv-svg');if(s)s.querySelectorAll('.no').forEach(g=>{const fut=g.classList.contains('fut');g.setAttribute('tabindex',fut?'-1':'0');g.setAttribute('aria-hidden',String(fut));});}catch(e){aviso(e);}
  };
  const aposInicio=AFTER.inicio;
  AFTER.inicio=function(v){
    aposInicio(v);
    try{
      const s=$('#mv-svg');
      s.querySelectorAll('.no').forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',strip(NODES[+g.dataset.n].t));});
      const c=s.querySelector('.centro');if(c){c.setAttribute('tabindex','0');c.setAttribute('role','button');c.setAttribute('aria-label',"Map overview");}
      s.addEventListener('keydown',e=>{
        if(e.key!=='Enter'&&e.key!==' ')return;
        const n=e.target.closest('[data-n]');
        if(n){e.preventDefault();focoNode(+n.dataset.n);}
        else if(e.target.closest('.centro')){e.preventDefault();focoInicio();}
      });
      new MutationObserver(()=>ligar($('#mv-foco'))).observe($('#mv-foco'),{childList:true,subtree:true});
    }catch(e){aviso(e);}
  };

  /* ───────── moldura da página: pular para o conteúdo, progresso, índice, janela das pranchas ───────── */
  document.body.insertAdjacentHTML('afterbegin',"<a class=\"rv-skip\" href=\"#main\">Skip to content</a><div class=\"rv-progress\" aria-hidden=\"true\"></div>");
  main.setAttribute('tabindex','-1');
  $('.rv-skip').addEventListener('click',e=>{e.preventDefault();main.focus({preventScroll:true});window.scrollTo(0,0);});
  $('#nav').insertAdjacentHTML('beforeend','<span class="rv-nav-sep" role="presentation"></span>'+
    lk('inicio','rv-galeria',"<span class=\"em\">🎨</span><span>Illustrated gallery</span>")+
    lk('manifesto',null,"<span class=\"em\">🕊️</span><span>Love with Faith in Humanity</span>")+
    lk('mesa',null,"<span class=\"em\">🪑</span><span>Table of Messages</span>"));
  const sub=$('.lomb-topo small');if(sub)sub.textContent=sub.textContent.replace("Living Codex ·","Illustrated Living Codex ·");
  document.body.insertAdjacentHTML('beforeend','<dialog class="rv-lightbox" aria-labelledby="rv-art-t"><div class="rv-dialog-head"><h2 id="rv-art-t"></h2>'+
    "<button class=\"btn\" type=\"button\" data-rv-close>Close</button></div><img alt=\"\"><p></p><nav class=\"rv-art-nav\" aria-label=\"Browse the illustrations\"><button class=\"btn\" type=\"button\" data-rv-prev>Previous</button><span class=\"rv-art-count\" aria-live=\"polite\"></span><button class=\"btn\" type=\"button\" data-rv-next>Next</button></nav></dialog>");
  const janela=$('.rv-lightbox');let botaoArte=null;
  const fecharJanela=()=>{if(janela.close)janela.close();else janela.removeAttribute('open');};
  janela.addEventListener('close',()=>{if(botaoArte)botaoArte.focus();});

  let arteAtual=0;
  function mostrarArte(i){
    arteAtual=(i+ARTES.length)%ARTES.length;
    const a=ARTES[arteAtual];$('#rv-art-t').textContent=a.t;
    const im=janela.querySelector('img');im.src=arq(a.k,'1672');im.alt=a.alt;
    janela.querySelector('p').textContent=a.d+' '+(a.credito||"AI-generated art, ChatGPT, 23 November 2026.");
    janela.querySelector('.rv-art-count').textContent=(arteAtual+1)+' of '+ARTES.length;
  }
  janela.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();mostrarArte(arteAtual+(e.key==='ArrowRight'?1:-1));}});

  const enderecoDaLeitura=()=>(emMoldura&&urlPublica?urlPublica:location.href.split('#')[0])+location.hash;
  document.addEventListener('click',e=>{
    const arte=e.target.closest('[data-rv-art]');
    if(arte){
      const a=ARTES.find(x=>x.k===arte.dataset.rvArt);
      if(a){botaoArte=arte;mostrarArte(ARTES.indexOf(a));
        if(janela.showModal)janela.showModal();else janela.setAttribute('open','');}
      return;
    }
    if(e.target.closest('[data-rv-close]')){fecharJanela();return;}
    if(e.target.closest('[data-rv-prev]')){mostrarArte(arteAtual-1);return;}
    if(e.target.closest('[data-rv-next]')){mostrarArte(arteAtual+1);return;}
    if(e.target.closest('[data-rv-mesa-ler]')){atualizarMesa(true);return;}
    if(e.target===janela){const b=janela.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)fecharJanela();return;}
    const copiar=e.target.closest('[data-rv-copy]');
    if(copiar){
      const st=copiar.parentElement.querySelector('.rv-status'),url=enderecoDaLeitura();
      const naMao=()=>{st.innerHTML="Copy the address: <input type=\"text\" readonly aria-label=\"Address of this reading\">";const i=st.querySelector('input');i.value=url;i.focus();i.select();};
      try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(()=>{st.textContent="Link copied.";},naMao);else naMao();}catch(_){naMao();}
    }
  });
  const barra=$('.rv-progress');
  const progresso=()=>{const max=raiz.scrollHeight-innerHeight;barra.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';};
  window.addEventListener('scroll',progresso,{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){$('#lombada').classList.remove('aberta');$('#b-menu').setAttribute('aria-expanded','false');}
    const ae=document.activeElement;
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable))){e.preventDefault();inp.focus();}
  });
  (window.requestIdleCallback||(f=>setTimeout(f,600)))(()=>{try{grafo();}catch(e){aviso(e);}});

  /* ───────── chamado pelo códice a cada seção aberta ───────── */
  function aoAbrir(sec,trecho){
    $$('#nav a[data-el]').forEach(a=>a.removeAttribute('aria-current'));
    requestAnimationFrame(progresso);
    if(sec==='mesa')atualizarMesa(false);
    if(sec==='inicio')return;
    ultimo={sec,id:trecho||null,title:T.get(sec+(trecho?'/'+trecho:''))||SEC[sec].t};
    try{localStorage.setItem('rmv-last-reading',JSON.stringify(ultimo));}catch(e){}
    const ja=document.getElementById('rv-retomar');
    if(ja)ja.outerHTML=retomar();
    else{const capa=document.querySelector('#v-inicio .rm-hero, #v-inicio .capa');if(capa)capa.insertAdjacentHTML('afterend',retomar());}
    const novo=document.getElementById('rv-retomar');if(novo)ligar(novo);
  }
  return {versao:'2.3',aoAbrir};
}
})();
