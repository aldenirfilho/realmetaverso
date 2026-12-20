"use strict";

const worlds = {
  terra: { name: "Terra", type: "Esportivo", background: "#ebd9cb", ink: "#a96349", glyph: "◉" },
  arcana: { name: "Arcana", type: "Mágico", background: "#e0d6ed", ink: "#8263b0", glyph: "✳" },
  cosmos: { name: "Cosmos", type: "Espacial", background: "#e0e5c5", ink: "#84934b", glyph: "✦" }
};

const sports = [
  { id: "circuito-impulso", world: "terra", name: "Circuito Impulso", tags: ["Agilidade", "Precisão"],
    description: "Corrida, saltos e mudanças de direção em uma pista que convida a pensar com o corpo.",
    rules: ["Escolha uma rota entre os módulos da pista imaginária.", "Complete os trechos de corrida, equilíbrio e salto na sequência proposta.", "Cada módulo concluído soma pontos; a precisão de execução vale tanto quanto a chegada."],
    goal: "Construir uma passagem fluida pela pista, combinando movimento e escolhas de percurso." },
  { id: "duelo-runas", world: "arcana", name: "Duelo de Runas", tags: ["Estratégia", "Memória"],
    description: "Símbolos se combinam, caminhos se abrem. Cada sequência é uma nova jogada de imaginação.",
    rules: ["Observe as runas fictícias disponíveis na arena e memorize seus efeitos no jogo.", "Combine três símbolos para responder ao desafio da rodada.", "Uma combinação que resolve o enigma conquista a rodada; novas pistas mudam a estratégia seguinte."],
    goal: "Resolver os enigmas simbólicos com o menor número de combinações, respeitando as regras da rodada." },
  { id: "slalom-orbital", world: "cosmos", name: "Slalom Orbital", tags: ["Controle", "Antecipação"],
    description: "Uma nave, uma sequência de anéis e infinitas maneiras de encontrar a trajetória perfeita.",
    rules: ["Planeje a trajetória de uma nave imaginária pela sequência indicada de anéis.", "Antecipe curvas e zonas de gravidade fictícia para manter a rota.", "Anéis atravessados na ordem certa somam pontos; desviar de obstáculos preserva a sequência."],
    goal: "Completar o circuito espacial com a melhor combinação de precisão e continuidade." },
  { id: "revezamento-horizonte", world: "terra", name: "Revezamento Horizonte", tags: ["Cooperação", "Resistência"],
    description: "Uma equipe, um bastão e decisões compartilhadas. O próximo movimento começa com o outro.",
    rules: ["A equipe distribui os trechos entre seus participantes conforme as características de cada rota.", "Cada pessoa percorre sua etapa e passa o bastão dentro da zona de troca.", "A equipe combina caminhos de distâncias diferentes para concluir todo o trajeto."],
    goal: "Cruzar a linha de chegada com todas as etapas completas e trocas coordenadas." },
  { id: "travessia-portais", world: "arcana", name: "Travessia dos Portais", tags: ["Lógica", "Observação"],
    description: "Nem toda passagem leva adiante. Leia as pistas e descubra a ordem que conecta os mundos.",
    rules: ["Examine as pistas que revelam a posição de cada símbolo.", "Escolha uma ordem para os portais sem repetir símbolos.", "Verifique o alinhamento e use as pistas para revisar suas escolhas. Experimente essas regras no Desafio dos portais."],
    goal: "Encontrar uma sequência que satisfaça todas as pistas e reconecte os três mundos." },
  { id: "estafeta-estelar", world: "cosmos", name: "Estafeta Estelar", tags: ["Cooperação", "Planejamento"],
    description: "Passe um núcleo luminoso entre estações e transforme estratégia coletiva em uma nova órbita.",
    rules: ["A equipe posiciona seus exploradores em estações de uma arena espacial fictícia.", "Planeje a ordem de passagem do núcleo luminoso entre as estações.", "Cada transferência correta ativa uma estação; a missão termina quando todas estiverem conectadas."],
    goal: "Acender a rede inteira com uma sequência de passes coordenados pela equipe." }
];

const puzzles = [
  { clues: ["A Estrela vem depois da Lua.", "O Sol fica em uma das extremidades.", "A Lua não ocupa o primeiro portal."], solution: ["sol", "lua", "estrela"], hint: "Se a Lua não está no primeiro portal e ainda precisa vir antes da Estrela, ela só pode ficar no meio." },
  { clues: ["A Estrela ocupa o portal do meio.", "A Lua vem antes do Sol.", "Cada símbolo aparece uma única vez."], solution: ["lua", "estrela", "sol"], hint: "A Estrela já ocupa o meio. Entre as duas extremidades restantes, a Lua precisa vir primeiro." },
  { clues: ["A Lua ocupa o último portal.", "O Sol não ocupa o primeiro portal.", "Cada símbolo aparece uma única vez."], solution: ["estrela", "sol", "lua"], hint: "A Lua está no fim e o Sol não pode estar no início. Qual posição sobra para o Sol?" }
];

const $ = (selector) => document.querySelector(selector);
const storageKey = "arena-infinita-favorites-v1";
let storageAvailable = true;
let favorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(saved)) favorites = new Set(saved.filter(id => sports.some(sport => sport.id === id)));
} catch { storageAvailable = false; }
let filter = "todos";
let onlyFavorites = false;
let selectedSport = null;
let round = 0;
let toastTimer;

function normalized(value) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }

const arenaBySport = Object.fromEntries(ArenaExpansion.arenas.map(arena => [arena.sport, arena]));

function sportArt(sport) {
  const arena = arenaBySport[sport.id];
  return `<button class="sport-image-button" type="button" data-art="${arena.id}" aria-label="Ampliar imagem: ${arena.name}"><img src="${arena.image}" srcset="${arena.image.replace('.webp', '-small.webp')} 800w, ${arena.image} 1600w" sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1360px) calc((100vw - 110px) / 2), 625px" alt="${arena.alt}" width="1600" height="900" loading="lazy" decoding="async"><span class="image-expand" aria-hidden="true">⤢ Ampliar</span></button>`;
}

function renderSports() {
  const query = normalized($("#sport-search").value);
  const visible = sports.filter(sport => (filter === "todos" || sport.world === filter)
    && (!onlyFavorites || favorites.has(sport.id))
    && normalized([sport.name, sport.description, arenaBySport[sport.id].name, worlds[sport.world].name, ...sport.tags].join(" ")).includes(query));
  $("#sport-grid").innerHTML = visible.map(sport => {
    const world = worlds[sport.world];
    const saved = favorites.has(sport.id);
    const arena = arenaBySport[sport.id];
    return `<article class="sport-card"><div class="sport-art"><span class="sport-label">${world.name.toUpperCase()} / ${world.type.toUpperCase()}</span><button type="button" class="favorite-toggle" data-save="${sport.id}" aria-label="${saved ? "Remover" : "Salvar"} ${sport.name}${saved ? " da seleção" : " na seleção"}" aria-pressed="${saved}">${saved ? "★" : "☆"}</button>${sportArt(sport)}</div><div class="sport-body"><p class="arena-name">${arena.name}</p><h3>${sport.name}</h3><p class="sport-description">${sport.description}</p><div class="sport-tags">${sport.tags.map(tag => `<span>${tag}</span>`).join("")}</div><div class="sport-links"><button type="button" class="sport-open" data-open="${sport.id}" aria-label="Conhecer as regras de ${sport.name}">Conhecer as regras</button><button type="button" class="arena-compete" data-compete="${arena.id}" aria-label="Simular torneio em ${arena.name}">Jogar nesta arena</button></div></div></article>`;
  }).join("");
  $("#empty-state").hidden = visible.length > 0;
  const isEmptySelection = onlyFavorites && favorites.size === 0;
  $("#empty-title").textContent = isEmptySelection ? "Sua seleção começa com uma descoberta." : "Nenhuma modalidade por aqui.";
  $("#empty-description").textContent = isEmptySelection ? "Use a estrela nos cards para guardar suas modalidades favoritas." : "Experimente outro termo ou explore todos os mundos.";
  $("#results-count").textContent = `${visible.length} ${visible.length === 1 ? "modalidade para descobrir" : "modalidades para descobrir"}`;
  $("#favorite-count").textContent = favorites.size;
  document.querySelectorAll(".filter").forEach(button => { const active = button.dataset.filter === filter; button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); });
  $("#favorites-filter").setAttribute("aria-pressed", String(onlyFavorites));
}

function toast(message) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2500);
}

function toggleFavorite(id) {
  const wasSaved = favorites.has(id);
  if (wasSaved) favorites.delete(id); else favorites.add(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); }
  catch { storageAvailable = false; }
  updateStorageNote();
  renderSports();
  if (selectedSport) updateDialogFavorite();
  toast(wasSaved ? "Modalidade removida da sua seleção." : "Modalidade adicionada à sua seleção.");
}

function updateStorageNote() {
  $("#storage-note").textContent = storageAvailable ? "Sua seleção fica salva apenas neste navegador. Nenhum cadastro necessário." : "O armazenamento do navegador está indisponível. Sua seleção dura apenas enquanto esta página estiver aberta.";
}

function updateDialogFavorite() {
  const saved = favorites.has(selectedSport.id);
  $("#dialog-favorite").textContent = saved ? "Remover da minha seleção ★" : "Adicionar à minha seleção ☆";
  $("#dialog-favorite").setAttribute("aria-pressed", String(saved));
}

function openSport(id) {
  selectedSport = sports.find(sport => sport.id === id);
  if (!selectedSport) return;
  const world = worlds[selectedSport.world];
  $("#dialog-world").textContent = `${world.name.toUpperCase()} / UNIVERSO ${world.type.toUpperCase()}`;
  $("#dialog-glyph").textContent = world.glyph;
  $("#dialog-title").textContent = selectedSport.name;
  $("#dialog-description").textContent = selectedSport.description;
  $("#dialog-tags").innerHTML = selectedSport.tags.map(tag => `<span>${tag}</span>`).join("");
  $("#dialog-rules").innerHTML = selectedSport.rules.map(rule => `<li>${rule}</li>`).join("");
  $("#dialog-goal").textContent = selectedSport.goal;
  updateDialogFavorite();
  $("#sport-dialog").showModal();
  $("#sport-dialog").scrollTop = 0;
  document.body.classList.add("dialog-open");
}

$("#sport-grid").addEventListener("click", event => {
  const save = event.target.closest("[data-save]");
  const open = event.target.closest("[data-open]");
  if (save) {
    const id = save.dataset.save;
    toggleFavorite(id);
    const replacement = document.querySelector(`[data-save="${id}"]`);
    if (replacement) replacement.focus({ preventScroll: true });
    else $("#favorites-filter").focus({ preventScroll: true });
  } else if (open) openSport(open.dataset.open);
});
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => { filter = button.dataset.filter; renderSports(); }));
document.querySelectorAll("[data-world]").forEach(link => link.addEventListener("click", () => { filter = link.dataset.world; onlyFavorites = false; $("#sport-search").value = ""; renderSports(); }));
$("#favorites-filter").addEventListener("click", () => { onlyFavorites = !onlyFavorites; renderSports(); });
$("#sport-search").addEventListener("input", renderSports);
$("#reset-filters").addEventListener("click", () => { filter = "todos"; onlyFavorites = false; $("#sport-search").value = ""; renderSports(); $("#sport-search").focus({ preventScroll: true }); });
$(".dialog-close").addEventListener("click", () => $("#sport-dialog").close());
$("#sport-dialog").addEventListener("close", () => { document.body.classList.remove("dialog-open"); const trigger = selectedSport && document.querySelector(`[data-open="${selectedSport.id}"]`); (trigger || $("#favorites-filter")).focus({ preventScroll: true }); });
$("#sport-dialog").addEventListener("click", event => { if (event.target === $("#sport-dialog")) { const rect = event.target.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.target.close(); } });
$("#dialog-favorite").addEventListener("click", () => { if (selectedSport) toggleFavorite(selectedSport.id); });

function loadPuzzle(moveFocus = false) {
  $("#round-label").textContent = `MISSÃO ${String(round + 1).padStart(2, "0")} / 03`;
  $("#puzzle-clues").innerHTML = puzzles[round].clues.map(clue => `<li>${clue}</li>`).join("");
  $("#puzzle-form").reset();
  document.querySelectorAll(".portal select").forEach(select => { select.disabled = false; });
  $("#puzzle-feedback").textContent = "Cada símbolo deve aparecer uma única vez.";
  $("#puzzle-feedback").className = "puzzle-feedback";
  $("#check-puzzle").hidden = false;
  $("#puzzle-hint").hidden = false;
  $("#next-puzzle").hidden = true;
  if (moveFocus) $("#portal-0").focus({ preventScroll: true });
}

$("#puzzle-form").addEventListener("submit", event => {
  event.preventDefault();
  const values = [0, 1, 2].map(index => $(`#portal-${index}`).value);
  const feedback = $("#puzzle-feedback");
  if (new Set(values).size < 3) { feedback.textContent = "Há um símbolo repetido. Use Sol, Lua e Estrela uma vez cada."; feedback.className = "puzzle-feedback error"; return; }
  const correct = values.every((value, index) => value === puzzles[round].solution[index]);
  feedback.className = `puzzle-feedback ${correct ? "success" : "error"}`;
  if (correct) {
    feedback.textContent = round === 2 ? "Três missões concluídas! Os mundos estão conectados. Sua jornada na Arena Infinita começou." : "Portais alinhados! Você reconectou os mundos. Uma nova missão espera por você.";
    $("#check-puzzle").hidden = true;
    $("#puzzle-hint").hidden = true;
    $("#next-puzzle").hidden = false;
    $("#next-puzzle").innerHTML = round === 2 ? 'Jogar novamente' : 'Próxima missão';
    document.querySelectorAll(".portal select").forEach(select => { select.disabled = true; });
    $("#next-puzzle").focus({ preventScroll: true });
  } else feedback.textContent = "Quase! Essa ordem ainda não atende a todas as pistas. Leia uma de cada vez e tente de novo.";
});
$("#puzzle-hint").addEventListener("click", () => { $("#puzzle-feedback").textContent = puzzles[round].hint; $("#puzzle-feedback").className = "puzzle-feedback"; });
$("#next-puzzle").addEventListener("click", () => { round = (round + 1) % puzzles.length; loadPuzzle(true); });

function closeMenu() { $("#mobile-nav").hidden = true; $(".menu-toggle").setAttribute("aria-expanded", "false"); $(".menu-toggle").setAttribute("aria-label", "Abrir menu"); }
$(".menu-toggle").addEventListener("click", () => { const open = $("#mobile-nav").hidden; $("#mobile-nav").hidden = !open; $(".menu-toggle").setAttribute("aria-expanded", String(open)); $(".menu-toggle").setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu"); });
document.querySelectorAll("#mobile-nav a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#mobile-nav").hidden) { closeMenu(); $(".menu-toggle").focus(); } });
window.matchMedia("(min-width: 1001px)").addEventListener("change", event => { if (event.matches) closeMenu(); });
updateStorageNote();
renderSports();
loadPuzzle();
