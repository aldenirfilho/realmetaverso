"use strict";

const worlds = {
  terra: { name: "Terra", type: "Sports", background: "#ebd9cb", ink: "#a96349", glyph: "◉" },
  arcana: { name: "Arcana", type: "Magic", background: "#e0d6ed", ink: "#8263b0", glyph: "✳" },
  cosmos: { name: "Cosmos", type: "Space", background: "#e0e5c5", ink: "#84934b", glyph: "✦" }
};

const sports = [
  { id: "circuito-impulso", world: "terra", name: "Impulse Circuit", tags: ["Agility", "Precision"],
    description: "Running, jumping and changes of direction on a track that invites you to think with your body.",
    rules: ["Choose a route between the modules of the imaginary track.", "Complete the running, balance and jumping sections in the given order.", "Each module completed scores points; precise execution counts as much as finishing."],
    goal: "Build a smooth passage through the track, combining movement and route choices." },
  { id: "duelo-runas", world: "arcana", name: "Rune Duel", tags: ["Strategy", "Memory"],
    description: "Symbols combine, paths open. Each sequence is a new move of imagination.",
    rules: ["Look at the fictional runes available in the arena and memorize their effects in the game.", "Combine three symbols to answer the round's challenge.", "A combination that solves the riddle wins the round; new clues change the next strategy."],
    goal: "Solve the symbolic riddles with the fewest combinations, following the round's rules." },
  { id: "slalom-orbital", world: "cosmos", name: "Orbital Slalom", tags: ["Control", "Anticipation"],
    description: "A ship, a sequence of rings and endless ways to find the perfect trajectory.",
    rules: ["Plan the trajectory of an imaginary ship through the given sequence of rings.", "Anticipate curves and zones of fictional gravity to hold the route.", "Rings crossed in the right order score points; avoiding obstacles keeps the sequence."],
    goal: "Complete the space circuit with the best combination of precision and continuity." },
  { id: "revezamento-horizonte", world: "terra", name: "Horizon Relay", tags: ["Cooperation", "Endurance"],
    description: "One team, one baton and shared decisions. The next move begins with someone else.",
    rules: ["The team divides the legs among its members according to each route's features.", "Each person runs their leg and passes the baton inside the exchange zone.", "The team combines routes of different lengths to complete the whole course."],
    goal: "Cross the finish line with every leg completed and coordinated handoffs." },
  { id: "travessia-portais", world: "arcana", name: "Crossing of the Portals", tags: ["Logic", "Observation"],
    description: "Not every passage leads forward. Read the clues and find the order that connects the worlds.",
    rules: ["Examine the clues that reveal each symbol's position.", "Choose an order for the portals without repeating symbols.", "Check the alignment and use the clues to revise your choices. Try these rules in the Portal challenge."],
    goal: "Find a sequence that satisfies every clue and reconnects the three worlds." },
  { id: "estafeta-estelar", world: "cosmos", name: "Stellar Relay", tags: ["Cooperation", "Planning"],
    description: "Pass a glowing core between stations and turn collective strategy into a new orbit.",
    rules: ["The team places its explorers at stations in a fictional space arena.", "Plan the order in which the glowing core passes between stations.", "Each correct transfer activates a station; the mission ends when all are connected."],
    goal: "Light up the whole network with a sequence of passes coordinated by the team." }
];

const puzzles = [
  { clues: ["The Star comes after the Moon.", "The Sun is at one of the ends.", "The Moon is not in the first portal."], solution: ["sol", "lua", "estrela"], hint: "If the Moon is not in the first portal and still has to come before the Star, it can only be in the middle." },
  { clues: ["The Star is in the middle portal.", "The Moon comes before the Sun.", "Each symbol appears only once."], solution: ["lua", "estrela", "sol"], hint: "The Star is already in the middle. Of the two remaining ends, the Moon has to come first." },
  { clues: ["The Moon is in the last portal.", "The Sun is not in the first portal.", "Each symbol appears only once."], solution: ["estrela", "sol", "lua"], hint: "The Moon is at the end and the Sun cannot be at the start. Which position is left for the Sun?" }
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
  return `<button class="sport-image-button" type="button" data-art="${arena.id}" aria-label="Enlarge image: ${arena.name}"><img src="${arena.image}" srcset="${arena.image.replace('.webp', '-small.webp')} 800w, ${arena.image} 1600w" sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1360px) calc((100vw - 110px) / 2), 625px" alt="${arena.alt}" width="1600" height="900" loading="lazy" decoding="async"><span class="image-expand" aria-hidden="true">⤢ Enlarge</span></button>`;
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
    return `<article class="sport-card"><div class="sport-art"><span class="sport-label">${world.name.toUpperCase()} / ${world.type.toUpperCase()}</span><button type="button" class="favorite-toggle" data-save="${sport.id}" aria-label="${saved ? "Remove" : "Save"} ${sport.name}${saved ? " from selection" : " in selection"}" aria-pressed="${saved}">${saved ? "★" : "☆"}</button>${sportArt(sport)}</div><div class="sport-body"><p class="arena-name">${arena.name}</p><h3>${sport.name}</h3><p class="sport-description">${sport.description}</p><div class="sport-tags">${sport.tags.map(tag => `<span>${tag}</span>`).join("")}</div><div class="sport-links"><button type="button" class="sport-open" data-open="${sport.id}" aria-label="See the rules of ${sport.name}">See the rules</button><button type="button" class="arena-compete" data-compete="${arena.id}" aria-label="Simulate a tournament in ${arena.name}">Play in this arena</button></div></div></article>`;
  }).join("");
  $("#empty-state").hidden = visible.length > 0;
  const isEmptySelection = onlyFavorites && favorites.size === 0;
  $("#empty-title").textContent = isEmptySelection ? "Your selection starts with a discovery." : "No events here.";
  $("#empty-description").textContent = isEmptySelection ? "Use the star on the cards to save your favorite events." : "Try another term or explore all the worlds.";
  $("#results-count").textContent = `${visible.length} ${visible.length === 1 ? "event to discover" : "events to discover"}`;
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
  toast(wasSaved ? "Event removed from your selection." : "Event added to your selection.");
}

function updateStorageNote() {
  $("#storage-note").textContent = storageAvailable ? "Your selection is saved only in this browser. No sign-up needed." : "Browser storage is unavailable. Your selection lasts only while this page is open.";
}

function updateDialogFavorite() {
  const saved = favorites.has(selectedSport.id);
  $("#dialog-favorite").textContent = saved ? "Remove from my selection ★" : "Add to my selection ☆";
  $("#dialog-favorite").setAttribute("aria-pressed", String(saved));
}

function openSport(id) {
  selectedSport = sports.find(sport => sport.id === id);
  if (!selectedSport) return;
  const world = worlds[selectedSport.world];
  $("#dialog-world").textContent = `${world.name.toUpperCase()} / UNIVERSE ${world.type.toUpperCase()}`;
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
  $("#round-label").textContent = `MISSION ${String(round + 1).padStart(2, "0")} / 03`;
  $("#puzzle-clues").innerHTML = puzzles[round].clues.map(clue => `<li>${clue}</li>`).join("");
  $("#puzzle-form").reset();
  document.querySelectorAll(".portal select").forEach(select => { select.disabled = false; });
  $("#puzzle-feedback").textContent = "Each symbol must appear only once.";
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
  if (new Set(values).size < 3) { feedback.textContent = "A symbol is repeated. Use Sun, Moon and Star once each."; feedback.className = "puzzle-feedback error"; return; }
  const correct = values.every((value, index) => value === puzzles[round].solution[index]);
  feedback.className = `puzzle-feedback ${correct ? "success" : "error"}`;
  if (correct) {
    feedback.textContent = round === 2 ? "Three missions completed! The worlds are connected. Your journey in the Infinite Arena has begun." : "Portals aligned! You reconnected the worlds. A new mission is waiting for you.";
    $("#check-puzzle").hidden = true;
    $("#puzzle-hint").hidden = true;
    $("#next-puzzle").hidden = false;
    $("#next-puzzle").innerHTML = round === 2 ? 'Play again' : 'Next mission';
    document.querySelectorAll(".portal select").forEach(select => { select.disabled = true; });
    $("#next-puzzle").focus({ preventScroll: true });
  } else feedback.textContent = "Almost! This order does not meet every clue yet. Read them one at a time and try again.";
});
$("#puzzle-hint").addEventListener("click", () => { $("#puzzle-feedback").textContent = puzzles[round].hint; $("#puzzle-feedback").className = "puzzle-feedback"; });
$("#next-puzzle").addEventListener("click", () => { round = (round + 1) % puzzles.length; loadPuzzle(true); });

function closeMenu() { $("#mobile-nav").hidden = true; $(".menu-toggle").setAttribute("aria-expanded", "false"); $(".menu-toggle").setAttribute("aria-label", "Open menu"); }
$(".menu-toggle").addEventListener("click", () => { const open = $("#mobile-nav").hidden; $("#mobile-nav").hidden = !open; $(".menu-toggle").setAttribute("aria-expanded", String(open)); $(".menu-toggle").setAttribute("aria-label", open ? "Close menu" : "Open menu"); });
document.querySelectorAll("#mobile-nav a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#mobile-nav").hidden) { closeMenu(); $(".menu-toggle").focus(); } });
window.matchMedia("(min-width: 1001px)").addEventListener("change", event => { if (event.matches) closeMenu(); });
updateStorageNote();
renderSports();
loadPuzzle();
