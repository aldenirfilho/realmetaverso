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
      console.warn("Portal unavailable; the illustrated edition remains accessible.", error);
      return base;
    }
  };

  function preparar(cx) {
    const {D, SEC, R, IDX, NODES, esc, strip, norm, purl, ligar, main, ganchos, inp, go} = cx;
    const root = document.documentElement;
    if (getComputedStyle(root).getPropertyValue('--rm-portal').trim() !== '1') return {aoAbrir() {}};
    const link = (sec, id, label, cls = '') => '<a class="' + cls + '" href="' + purl(sec, id) + '" data-go="' + sec + '"' + (id ? ' data-el="' + id + '"' : '') + '>' + label + '</a>';
    const picture = (key, alt, priority = false) => '<img src="/realmetaverso/codice/assets/' + key + '-800.webp" srcset="/realmetaverso/codice/assets/' + key + '-800.webp 800w, /realmetaverso/codice/assets/' + key + '-1672.webp 1672w" sizes="' + (priority ? '(max-width: 900px) 100vw, calc(100vw - 272px)' : '(max-width: 650px) 100vw, 480px') + '" width="1672" height="941" alt="' + esc(alt) + '" decoding="async" ' + (priority ? 'fetchpriority="high"' : 'loading="lazy"') + '>';
    SEC.panorama = {id: 'panorama', e: '🧭', t: "Universe overview", x: "The two lineages, the hierarchy of rules, and the institutions of the Realmetaverso, all in one place."};
    SEC.legado360 = {id: 'legado360', e: '☀', t: 'Legado 360° · Portuguese', x: 'Protect a family reserve and divide a voluntary contribution among six fields. The simulator is in Portuguese.'};
    SEC.essencias = {id: 'essencias', e: '✧', t: 'Astrolabe of Essences', x: 'Twelve symbolic constellations, numerology, free will and a character creator. Full module in Portuguese.'};
    SEC.estante = {id: 'estante', e: '☆', t: "Your bookshelf", x: "Your favorite chapters, saved in this browser so you can continue at your own pace."};

    const KEY = 'rmv-estante-v1';
    let saved = [];
    try { const value = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(value)) saved = value.filter(x => typeof x === 'string' && SEC[x]).slice(0, 40); } catch (_) {}
    saved = [...new Set(saved)];



    const eixos = [
      {grupo: 'fundamentos', e: '✧', t: "Origins and meaning", d: "Energy and Matter, the Three Flames, the eleven eras, and the principles that sustain the universe.", links: [['genese', 'gen-chamas', "The Three Flames"], ['genese', 'gen-eras', "The eleven eras"], ['fundamentos', 'fun-manifesto', "Manifesto of the Order of Chaos"]]},
      {grupo: 'fundamentos', e: '⚖', t: "The structure of the rules", d: "Clauses, books, laws, and acts. Proposals and ratified texts retain their own status labels.", links: [['incisos', null, "Charter of Clauses"], ['codice', null, "The 19 books"], ['leis', 'carta-petreas', "Entrenched Clauses"], ['diario', null, "Official Gazette"]]},
      {grupo: 'sociedade', e: '◇', t: "Who cares for the realm", d: "The High Council, Guardians, Academies, Temples, and Tribunal have distinct roles in society.", links: [['sociedade', 'soc-instituicoes', "Institutions"], ['sociedade', 'soc-tribunal', "Tribunal and Judges"], ['sociedade', 'soc-academias', "Training the Guardians"]]},
      {grupo: 'sociedade', e: '⌂', t: "One city, many paths", d: "Sobral is the City of Origin. The Healing Network, guilds, and orders enrich the life of the universe.", links: [['leis', 'lei-origem', "City of Origin"], ['leis', 'lei-rede', "Healing Network"], ['leis', 'lei-guildas', "Business guilds"], ['leis', 'lei-ordens', "Arena and Attire"]]},
      {grupo: 'narrativas', e: '☾', t: "The people who move the story", d: "Íris, Joaquim, Lia, Tomé, Vigília, and Nico face conflicts involving care, freedom, and technology.", links: [['saga', 'saga-personagens', "Meet the characters"], ['saga', 'saga-arco', "Twelve chapters, three acts"], ['saga', 'saga-contos', "Read the stories"]]},
      {grupo: 'narrativas', e: '∞', t: "Questions that keep the work alive", d: "Paradoxes, debates, and unresolved questions remain visible. Each reading can spark a new reflection.", links: [['paradoxos', null, "Inexorable Paradoxes"], ['polemicas', null, "Controversies and debates"], ['revisao', 'rev-pendencias', "Open decisions"], ['ponte', null, "Bridge to the real world"]]}
    ];
    const hierarquia = [
      ["Foundations", "The meaning and principles of the universe.", 'fundamentos', 'fun-hierarquia'],
      ["Charter of Clauses", "The foundations that guide the other rules.", 'incisos', null],
      ["Laws, Acts, and Codex", "The body of rules and its publications.", 'leis', null],
      ["Regulations, codices, and pacts", "The rules of organization and operation.", 'codice', 'livro-XV'],
      ["Rites and institutions", "Shared life in the realm.", 'sociedade', 'soc-instituicoes'],
      ["Doctrine and axioms", "Principles of interpretation and reflection.", 'axiomas', null],
      ["Narrative", "Stories and scenes that bring ideas to life.", 'saga', null]
    ];
    const lugares = [
      {key: 'aurora-sobral', label: "CITY OF ORIGIN", title: "It all begins in Sobral", desc: "The river, the light, and the first portal.", sec: 'leis', id: 'lei-origem', alt: "A fantasy interpretation of Sobral beside the river, beneath a blue and golden aurora."},
      {key: 'universidade', label: "KNOWLEDGE", title: "University of the Guardians", desc: "Learning, creating, and caring together.", sec: 'sociedade', id: 'soc-academias', alt: "Students gathered in an imaginary university among books, light, and monumental architecture."},
      {key: 'conselho', label: "LIFE IN SOCIETY", title: "Honor in every decision", desc: "Discover the institutions of the realm.", sec: 'sociedade', id: 'soc-instituicoes', alt: "An artistic interpretation of guardians gathered around an illuminated table."}
    ];
    const destinos = () => '<div class="rm-worlds">' + lugares.map(a => link(a.sec, a.id, picture(a.key, a.alt) + '<span class="rm-world-caption"><small>' + a.label + '</small><strong>' + a.title + '</strong><span>' + a.desc + '</span></span>', 'rm-world')).join('') + '</div>';
    // Only the Portuguese edition contains the complete text of these recent entries.
    // Keep the same anchors when a reader switches editions or resumes a saved passage.
    const originals = [
      ['067', 97, 'sete-livros', 'sete-livros', 'The Seven Books of the Guardians'],
      ['066', 96, 'constituicao-arcana', 'constituicao-arcana', 'The Arcane Constitution'],
      ['065', 95, 'constituicao-guardioes', 'constituicao', 'The Ethical Constitution of the Guardians'],
      ['064', 94, 'justica-justa', 'justica', 'Fair Justice']
    ].filter(([number]) => !D.dos.some(o => o.n === number));
    for (const sec of ['leis', 'diario', 'acervo']) {
      const render = R[sec];
      const links = originals.map(([number, act, law, page, title]) => {
        const el = sec === 'leis' ? 'lei-' + law : sec === 'diario' ? 'do-' + number : 'fonte-diario-oficial-n-' + number;
        const t = 'Act No. ' + act + ' · ' + title;
        const x = 'Official Gazette No. ' + number + ' (Portuguese)';
        if (sec === 'leis') IDX.push({sec, el, t, x, qt: norm(t), q: norm(t + ' ' + x)});
        return '<li id="' + el + '"><a hreflang="pt-BR" href="../../' + page + '/">' + t + '</a> · ' + x + '</li>';
      });
      if (links.length) R[sec] = () => '<aside class="rm-reading-note"><b>Recent acts available in Portuguese</b><ul>' + links.join('') + '</ul></aside>' + render();
    }
    const satelites = () => '<div class="rm-satellites">' + [
      ['../mesquinhez/', 'How do you recognize pettiness?', 'Prudence, reciprocity and the Guardians’ bridge dilemma'],
      ['../../legado-360/', 'Legado 360° · Portuguese', 'Protect a family reserve and divide a voluntary contribution among six fields. The simulator is in Portuguese.'],
      ['../../essencias/', 'Astrolabe of Essences · Portuguese', 'Editorial expansion v0.3: symbolic constellations, learning tracks and character creator'],
      ['../comece/', "Start here in 5 minutes", "First visit? The universe in eight ideas and five paths"],
      ['../atos/', "Index of Acts", "Every Act on one page, with a summary and link"],
      ['../busca/', "Single search", "Search for a word across the whole site"],
      ['../livro/', "Download the book", "The whole site in PDF and Word (in Portuguese)"],
      ['../biblioteca/', 'Biblioteca Livre 360X', "The whole collection: books, Gazettes, Codices and first editions"],
      ['../gratidao/', "The author's gratitude", "Gratitude and acknowledgements from Aldenir Rocha de Oliveira Filho"],
      ['../origem/', "City of Origin", "Sobral and the Light That Bent"],
      ['../orion/', 'Orion 360X', "Act No. 82: Sobral, the Hunter's Buckle, and the study of Orion"],
      ['../concordia/', "Concord of Traditions", "Many voices at one table"],
      ['../tradicoes/', "The Enlarged Table of the Traditions", "Act No. 85: Spiritism, Judaism and Islam at the Table, and the Morning Star"],
      ...originals.map(([, act, , page, title]) => ['../../' + page + '/', title, 'Act No. ' + act + ' (Portuguese)']),
      ['../arca/', "The Ark of Infinite Humanity", "Act No. 92: the 360X World as the Map of the Trials and the realm as its resolution"],
      ['../gratuidade/', 'A Porta Aberta', "Act No. 93: free access as a Work of Donation and the Guardian of the Open Door"],
      ['../cubo/', "Cube of Constancy", "The Cubic Clock that starts from Sobral"],
      ['../cubo-vivo/', "The Living Cube and the Link of Sobral", "Act No. 81: every faith whole in the same organism, Islam, Jehovah's Witnesses and the Einstein Ring"],
      ['../extrato/', "Honour Statement", "The Spectrum of Merit in 91 layers"],
      ['../anjo/', "Antithesis Angel", "The Angel of the complementary colour and the Celestial Ladder"],
      ['../cor/', "What is your colour?", "Calculator of your Birth Colour and your Angel"],
      ['../protetores/', "The Protectors of the Colours", "Kindred dog, protector animals and amulet plants for each colour"],
      ['../querubins/', "The Army of the Cherubim", "Act No. 73: four Castes, twelve Orders and the Great Restoration"],
      ['../eras-perdidas/', "The Lost Eras", "Act No. 80: recovering forgotten eras, with Proof and Guardians of Memory"],
      ['../recomeco/', "The Origin and the New Beginning", "Act No. 84: the First Dome, Sobral 1919, the New Beginning of 2019 and the Catalogue of the Guarded"],
      ['../academias/', "The Academies of the Realm", "Act No. 76: universities of Ceará, Sanctuary of Knowledge and the colours"],
      ['../camadas/', "The Seven Layers of the Cube", "Act No. 83: layers of consciousness, Wanderers and the Seven Rifts"],
      ['../meio-consciente/', "Conscious Medium and Double Protection", "Act No. 71: free will, Serene Reading, and faith and doctor together"],
      ['../ciclo/', "The Cycle of Honoured Opportunity", "What earns XP becomes more opportunity"],
      ['../biblia365/', "Bible Without a Cage 365", "Bible reading in 365 days: continue where you left off"],
      ['../diversamente/', 'DiversaMente', "Magazine on ADHD and neurodiversity in Brazil: rights, bonds and faith without stigma"],
      ['../paradoxos/', "Inexorable Paradoxes", "PDF collection of Codices, newspapers and cartoons"],
      ['../guildas/', "Guild Council", "Guild register and simulator"],
      ['../ordens/', "Arena and Attire", "Houses, coats of arms, and Olympics"],
      ['../patrimonio-vivo/', "Living Heritage 360X", "Regenerating and modernizing historic buildings without erasing their memory"]
    ].map(x => '<a href="' + x[0] + '"><strong>' + x[1] + '</strong><span>' + x[2] + '</span></a>').join('') + '</div>';

    R.panorama = () => "<section class=\"rm-pan-intro\"><span class=\"rm-eyebrow\">A GUIDE TO FINDING YOUR WAY</span><h3>One universe. Two lineages. Many connections.</h3><p>The <b>White Magic Codex</b> and the <b>Corpus of Flame and Matter</b> form an integrated work. This overview offers routes to the complete text.</p></section>" +
      "<div class=\"rm-filter\" role=\"group\" aria-label=\"Filter overview themes\">" + [['todos', "All"], ['fundamentos', "Foundations"], ['sociedade', "Life in the realm"], ['narrativas', "Stories and reflections"]].map(([id, label]) => '<button class="btn" type="button" data-rm-filter="' + id + '" aria-pressed="' + (id === 'todos') + '">' + label + '</button>').join('') + "</div><p class=\"rm-filter-status\" id=\"rm-filter-status\" role=\"status\">6 themes to explore</p>" +
      '<div class="rm-axis-grid">' + eixos.map(e => '<article class="rm-axis" data-rm-group="' + e.grupo + '"><span class="rm-axis-icon" aria-hidden="true">' + e.e + '</span><h3>' + e.t + '</h3><p>' + e.d + '</p><nav aria-label="' + e.t + '">' + e.links.map(l => link(...l)).join('') + '</nav></article>').join('') + '</div>' +
      "<section class=\"rm-hierarchy\" id=\"pan-hierarquia\"><div><span class=\"rm-eyebrow\">HOW THE PARTS CONNECT</span><h3>The hierarchy of the Codex</h3><p>This sequence comes from the Foundations. Use it to understand each text's place in the work.</p>" + link('fundamentos', 'fun-hierarquia', "Read the full hierarchy", 'btn') + "<p class=\"rm-note\">The Arcane Constitution remains identified as a proposal. The Charter of Entrenched Clauses is published in Act No. 58.</p></div><ol>" + hierarquia.map(x => '<li>' + link(x[2], x[3], '<strong>' + x[0] + '</strong><span>' + x[1] + '</span>') + '</li>').join('') + '</ol></section>' +
      "<section class=\"rm-section\"><span class=\"rm-eyebrow\">EXPLORE THE PLACES</span><h3>The world beyond the pages</h3>" + destinos() + '</section>' +
      "<section class=\"rm-section\" id=\"pan-portais\"><h3>Realmetaverso portals</h3><p class=\"rv-lede\">Companion publications from the same universe.</p>" + satelites() + '</section>' +
      "<aside class=\"rm-reading-note\"><b>How to follow the work</b><p>Status labels distinguish canon, ratification, proposal, narrative, and notes. " + D.pend.filter(p => !p[2]).length + " questions remain unresolved; they can be consulted in the review panel.</p>" + link('revisao', 'rev-pendencias', "View open questions") + '</aside>';

    R.legado360 = () => "<section class=\"rm-section\"><span class=\"rm-eyebrow\">WEALTH AND THE COMMON GOOD · PORTUGUESE</span><h3>How much could become a legacy?</h3><p>Choose living costs, a time horizon and an emergency reserve. Only the surplus from a hypothetical stock sale can fund projects. Test a 30% drop in sale proceeds and see what changes.</p><p>As in The Open Door, access is free. This educational exercise uses Brazilian examples. It accepts no donations and awards no XP.</p><div class=\"rm-satellites\"><a hreflang=\"pt-BR\" href=\"../../legado-360/\"><strong>Explore Legado</strong><span>A proposal for community life</span></a><a hreflang=\"pt-BR\" href=\"../../legado-360/#simulador\"><strong>Simulate a contribution</strong><span>Family needs, operating expenses and six fields</span></a><a hreflang=\"pt-BR\" href=\"../../legado-360/espiral/\"><strong>The financial spiral</strong><span>What if everyone tries to sell?</span></a><a hreflang=\"pt-BR\" href=\"../../legado-360/espiral/livro.html\"><strong>Read the book</strong><span>Ten chapters on liquidity and social priorities</span></a></div></section>";
    R.essencias = () => "<section class=\"rm-section\"><span class=\"rm-eyebrow\">EDITORIAL EXPANSION · 18 DECEMBER 2026 · PORTUGUESE</span><h3>Your choices give meaning to the symbols.</h3><p>The Astrolabe brings together twelve symbolic constellations, nine numerological paths and the narrative keys 11, 22 and 33. Every combination is open to every character.</p><p>Choose virtues, a learning track and a community mission. The six tracks complement the Seven Schools established in Act 97. This is an editorial module, with no new Official Gazette Act or automatic XP.</p><div class=\"rm-satellites\"><a href=\"../../essencias/#constelacoes\" hreflang=\"pt-BR\"><strong>Explore the constellations · Portuguese</strong><span>Twelve territories, archetypes and questions</span></a><a href=\"../../essencias/#gerador\" hreflang=\"pt-BR\"><strong>Create a character · Portuguese</strong><span>Free identity, optional local calculation and a downloadable character sheet</span></a><a href=\"../../essencias/#codice\" hreflang=\"pt-BR\"><strong>Read the Codex of Essences · Portuguese</strong><span>Eight principles of freedom, dignity and care</span></a><a href=\"../../essencias/#fontes\" hreflang=\"pt-BR\"><strong>Continuity and sources · Portuguese</strong><span>How the earlier proposal connects to the current universe</span></a></div></section>";

    R.estante = () => "<div class=\"rm-saved\" id=\"rm-saved\"></div><p class=\"rm-note\">Your bookshelf stays in this browser. Clearing site data removes your favorites. Your reading resume point also appears on the home page.</p>";

    const inicioBase = R.inicio;
    R.inicio = () => {
      const template = document.createElement('template');
      template.innerHTML = inicioBase();
      const capa = template.content.querySelector('.capa');
      const counts = capa.querySelector('.conta').outerHTML;
      const atos = Math.max(...D.dos.flatMap(o => o.atos.map(a => Number((a.n.match(/^(?:Ato nº|Act No\.) (\d+)$/) || [])[1]) || 0)));
      const welcome = '<header class="rm-hero">' + picture('aurora-sobral', lugares[0].alt, true) + "<div class=\"rm-hero-shade\"></div><div class=\"rm-hero-copy\"><span class=\"rm-eyebrow\">PROJECT 360X · LIVING CODEX</span><h1>Realmetaverso</h1><p class=\"rm-hero-line\">Imagination meets purpose.</p><p class=\"rm-hero-desc\">A universe of magic, knowledge, and humanity. Explore its origins, meet the guardians, and discover the stories that connect it all.</p><nav aria-label=\"Begin your exploration\">" + link('panorama', null, "Explore the universe", 'btn rm-primary') + link('inicio', 'rv-percursos', "Choose a reading", 'btn rm-ghost') + "</nav><span class=\"rm-hero-sign\">By Aldenir Rocha de Oliveira Filho · Sobral, Ceará</span></div><div class=\"rm-hero-tag\">CITY OF ORIGIN <span>An artistic interpretation of Sobral</span></div></header>" +
        "<section class=\"rm-stats\" aria-label=\"The collection in numbers\">" + [[D.books.length, "Codex books", 'codice'], [atos, "normative acts", 'diario'], [D.dos.filter(o => o.n !== 'Extra').length + ' + extra', "Gazette editions", 'diario'], [D.glos.length, "glossary entries", 'glossario']].map(x => link(x[2], null, '<strong>' + x[0] + '</strong><span>' + x[1] + '</span>')).join('') + '</section>' +
        "<section class=\"rm-section rm-discover\"><div class=\"rm-section-head\"><div><span class=\"rm-eyebrow\">OPEN A NEW WINDOW</span><h2>There is a world to discover.</h2></div>" + link('panorama', null, "See the structure", 'rm-text-link') + '</div>' + destinos() + '</section>';
      capa.outerHTML = welcome;
      const map = template.content.querySelector('.mapa');
      if (map) map.insertAdjacentHTML('beforebegin', "<div class=\"rm-chapter-intro\"><span class=\"rm-eyebrow\">EVERY TEXT, A CONNECTION</span><p>The Living Map connects " + NODES.length + " collection entries. Explore a point, a section, or a date.</p></div>");
      const inventory = "<details class=\"rm-inventory\"><summary>View the full Codex inventory</summary>" + counts + "<p>The total includes the extra edition. Each axiom series retains its own numbering.</p></details>";
      const gallery = template.content.querySelector('.rv-gallery');
      if (gallery) gallery.insertAdjacentHTML('beforebegin', inventory);
      return template.innerHTML;
    };

    [['panorama', "Universe overview", "Organization institutions hierarchy lineages city origin guardians"], ['estante', "Your bookshelf", "Favorites save chapters reading"]].forEach(([sec, t, x]) => IDX.push({sec, el: null, t, x, qt: norm(t), q: norm(t + ' ' + x)}));
    IDX.push({sec: 'legado360', el: null, t: SEC.legado360.t, x: SEC.legado360.x, qt: norm(SEC.legado360.t), q: norm(SEC.legado360.t + ' ' + SEC.legado360.x + ' legado 360 simulador patrimônio ações bolsa dinheiro liquidez espiral financeira sociedade mérito doação saúde educação segurança esporte tecnologia exploração espacial simulation wealth stocks finance family charity')});
    IDX.push({sec: 'essencias', el: null, t: SEC.essencias.t, x: SEC.essencias.x, qt: norm(SEC.essencias.t), q: norm(SEC.essencias.t + ' ' + SEC.essencias.x + ' astrologia astrology numerologia numerology zodíaco zodiac caminhos paths escolas schools personagem character liberdade freedom')});
    eixos.forEach(e => IDX.push({sec: 'panorama', el: null, t: e.t, x: e.d, qt: norm(e.t), q: norm(e.t + ' ' + e.d)}));

    const grupos = [
      ["DISCOVER", ['inicio', 'panorama', 'genese', 'livro1', 'saga']],
      ["THE CODEX", ['fundamentos', 'incisos', 'codice', 'leis', 'axiomas', 'diario']],
      ["LIFE IN THE REALM", ['sociedade', 'essencias', 'legado360', 'caderno', 'paradoxos', 'empresas', 'conexoes', 'polemicas']],
      ["YOUR READING", ['estante', 'glossario', 'revisao', 'ponte', 'acervo', 'manifesto', 'mesa']]
    ];
    const nav = document.getElementById('nav');
    nav.innerHTML = grupos.map(([label, ids]) => '<span class="rm-nav-label">' + label + '</span>' + ids.map(id => link(id, null, '<span class="em" aria-hidden="true">' + SEC[id].e + '</span><span>' + (id === 'inicio' ? "Universe portal" : SEC[id].t) + '</span>')).join('')).join('') + link('inicio', 'rv-galeria', "<span class=\"em\" aria-hidden=\"true\">🎨</span><span>Illustrated gallery</span>");
    const marca = document.querySelector('.lomb-topo .marca');
    marca.insertAdjacentHTML('beforebegin', '<img class="rm-brand-seal" src="/realmetaverso/codice/assets/brasao.svg" width="38" height="49" alt="">');
    document.querySelector('.lomb-topo small').textContent = "The universe in a Living Codex";
    document.querySelector('.lomb-topo').insertAdjacentHTML('beforeend', "<button class=\"btn rm-menu-close\" type=\"button\" aria-label=\"Close contents\">Close</button>");
    document.querySelector('.topo').insertAdjacentHTML('beforeend', "<button class=\"btn rm-focus\" type=\"button\" aria-pressed=\"false\" aria-label=\"Focus mode\" title=\"Hide the contents panel to expand the reading area\"><span aria-hidden=\"true\">◐</span><span class=\"rot-b\"> Focus</span></button>" + link('estante', null, "<span aria-hidden=\"true\">☆</span><span class=\"rot-b\"> Bookshelf</span><span class=\"rm-saved-count\" aria-label=\"Saved chapters\"></span>", 'btn rm-estante'));
    document.body.insertAdjacentHTML('beforeend', "<button class=\"rm-menu-backdrop\" type=\"button\" aria-label=\"Close contents\" hidden></button><nav class=\"rm-mobile-dock\" aria-label=\"Quick navigation\">" + link('inicio', null, "<span aria-hidden=\"true\">⌂</span>Home") + link('panorama', null, '<span aria-hidden="true">◇</span>Panorama') + "<button type=\"button\" data-rm-search><span aria-hidden=\"true\">⌕</span>Search</button>" + link('estante', null, "<span aria-hidden=\"true\">☆</span>Bookshelf") + '</nav><div class="rm-toast" role="status" aria-live="polite"></div>');
    ligar(nav);

    const toast = document.querySelector('.rm-toast');
    let toastTimer;
    const announce = text => { toast.textContent = text; toast.classList.add('rm-toast-visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('rm-toast-visible'), 3000); };
    function refreshSaved() {
      const count = document.querySelector('.rm-saved-count');
      count.textContent = saved.length ? String(saved.length) : '';
      document.querySelectorAll('[data-rm-save]').forEach(b => { const on = saved.includes(b.dataset.rmSave); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? "★ Saved" : "☆ Save chapter"; });
      const area = document.getElementById('rm-saved');
      if (!area) return;
      area.innerHTML = saved.length ? '<p class="rv-lede">' + saved.length + " chapter" + (saved.length === 1 ? '' : 's') + " on your bookshelf.</p><div class=\"rm-saved-grid\">" + saved.map(s => '<article>' + link(s, null, '<span aria-hidden="true">' + SEC[s].e + '</span><h3>' + esc(SEC[s].t) + '</h3><p>' + esc(SEC[s].x) + '</p>') + '<button class="rv-copiar" type="button" data-rm-remove="' + s + "\" aria-label=\"Remove " + esc(SEC[s].t) + " from bookshelf\">Remove from bookshelf</button></article>").join('') + '</div>' : "<div class=\"rm-empty\"><span aria-hidden=\"true\">☆</span><h3>Your next chapter begins here.</h3><p>Open a section and select <b>Save chapter</b>. It will appear on this bookshelf so you can return whenever you like.</p>" + link('panorama', null, "Find a reading", 'btn rm-primary') + '</div>';
      ligar(area);
    }
    function persistSaved() {
      try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; }
      catch (_) { announce("Favorite kept for this visit; the browser did not allow saving."); return false; }
    }
    const baseView = ganchos.view;
    ganchos.view = function (sec) {
      const view = baseView(sec);
      if (!view.dataset.rmPortal) {
        view.dataset.rmPortal = '1';
        const tools = view.querySelector('.rv-tools');
        if (tools && sec !== 'estante') tools.insertAdjacentHTML('beforeend', '<button type="button" class="rv-copiar" data-rm-save="' + sec + "\" aria-pressed=\"false\">☆ Save chapter</button>");
        if (sec === 'revisao') {
          const header = view.querySelector('.cab');
          header.insertAdjacentHTML('afterend', "<aside class=\"rm-reading-note\"><b>Context for this review</b><p>This section preserves historical records and open proposals. The archive already lists Compendium v3.4 and Acts Nos. 1–58; earlier mentions of pending consolidations should be read in the context of their recorded date.</p>" + link('acervo', null, "Check the source documents") + '</aside>');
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
        document.getElementById('rm-filter-status').textContent = total + " themes to explore";
      }
      const save = e.target.closest('[data-rm-save]'), remove = e.target.closest('[data-rm-remove]');
      if (save || remove) {
        const sec = (save || remove).dataset[save ? 'rmSave' : 'rmRemove'];
        if (!SEC[sec]) return;
        const existed = saved.includes(sec);
        saved = existed ? saved.filter(x => x !== sec) : [...saved, sec];
        const persisted = persistSaved(); refreshSaved();
        if (persisted) announce(existed ? "Chapter removed from your bookshelf." : "Chapter saved to your bookshelf.");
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
      document.title = (sec === 'inicio' ? 'Realmetaverso' : SEC[sec].t + ' · Realmetaverso') + " — Living Codex";
      document.querySelectorAll('.rm-mobile-dock a').forEach(a => { if (a.dataset.go === sec) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      refreshSaved(); syncMenu();
      if (!initial && !trecho) { const heading = document.querySelector('#v-' + sec + ' h1, #v-' + sec + ' h2'); if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true}); } }
      initial = false;
    }};
  }
})();
