(function (root) {
  "use strict";

  const WORLD_IDS = ["terra", "arcana", "cosmos"];
  const WORLD_NAMES = { terra: "Terra", arcana: "Arcana", cosmos: "Cosmos" };
  const ATTRIBUTES = ["agility", "strategy", "control", "teamwork"];
  const ATTRIBUTE_NAMES = { agility: "agility", strategy: "strategy", control: "control", teamwork: "cooperation" };
  const ROUND_NAMES = ["Quarterfinals", "Semifinals", "Final and bronze"];

  function randomFrom(seed) {
    let hash = 2166136261;
    for (const character of String(seed)) {
      hash ^= character.codePointAt(0);
      hash = Math.imul(hash, 16777619);
    }
    let state = hash >>> 0;
    return function () {
      state += 0x6D2B79F5;
      let value = state;
      value = Math.imul(value ^ value >>> 15, value | 1);
      value ^= value + Math.imul(value ^ value >>> 7, value | 61);
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }

  function shuffled(items, random) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
  }

  function arenaFocus(arena) {
    if (ATTRIBUTES.includes(arena.focus)) return arena.focus;
    const sport = String(arena.sport || arena.sportId || arena.id).toLowerCase();
    if (/revezamento|estafeta/.test(sport)) return "teamwork";
    if (/impulso|basalto/.test(sport)) return "agility";
    if (/slalom|orion|órion/.test(sport)) return "control";
    return arena.world === "terra" ? "agility" : arena.world === "cosmos" ? "control" : "strategy";
  }

  function copyCharacter(character) {
    if (!character || typeof character.id !== "string" || !character.id || !character.name || !WORLD_IDS.includes(character.world)) {
      throw new Error("The character list contains an invalid identifier.");
    }
    const stats = {};
    ATTRIBUTES.forEach(attribute => {
      const value = character.stats && character.stats[attribute];
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
        throw new Error("Character attributes must be between 0 and 100.");
      }
      stats[attribute] = value;
    });
    return { id: character.id, name: String(character.name), world: character.world, role: String(character.role || "Competitor"), stats };
  }

  function createTournament(options) {
    const { characters, arenas, arenaId } = options || {};
    const seed = String(options && options.seed || "").trim();
    if (!seed || seed.length > 64) throw new Error("Use a seed of 1 to 64 characters.");
    if (!Array.isArray(characters) || !Array.isArray(arenas)) throw new Error("Tournament data is not available.");
    const arenaIndex = arenas.findIndex(arena => arena.id === arenaId);
    if (arenaIndex < 0) throw new Error("Choose a valid arena.");
    const arena = arenas[arenaIndex];
    if (!WORLD_IDS.includes(arena.world)) throw new Error("The arena must belong to one of the three worlds.");
    const roster = characters.map(copyCharacter);
    if (new Set(roster.map(character => character.id)).size !== roster.length) throw new Error("There are repeated characters in the list.");
    const random = randomFrom(seed + "|" + arena.id + "|participants");
    const reducedWorld = WORLD_IDS[(arenaIndex + 2) % WORLD_IDS.length];
    const selected = WORLD_IDS.flatMap(world => {
      const quota = world === reducedWorld ? 2 : 3;
      const candidates = roster.filter(character => character.world === world);
      if (candidates.length < quota) throw new Error("Missing representatives of " + WORLD_NAMES[world] + " to build the bracket.");
      return shuffled(candidates, random).slice(0, quota);
    });
    const participants = shuffled(selected, random);
    return {
      version: 1,
      seed,
      arena: { id: arena.id, name: String(arena.name), world: arena.world, sport: String(arena.sport || ""), focus: arenaFocus(arena) },
      participants,
      reducedWorld,
      nextRound: 0,
      completed: false,
      bracket: {
        quarters: Array.from({ length: 4 }, (_, index) => ({ id: "q" + (index + 1), a: participants[index * 2].id, b: participants[index * 2 + 1].id })),
        semis: [],
        final: [],
        bronze: []
      },
      podium: []
    };
  }

  function weightedAbility(character, focus) {
    const others = ATTRIBUTES.filter(attribute => attribute !== focus);
    return character.stats[focus] * 0.6 + others.reduce((sum, attribute) => sum + character.stats[attribute], 0) / others.length * 0.4;
  }

  function resolveWinner(a, b, scoreA, scoreB, focus, seed) {
    if (scoreA !== scoreB) return { winnerId: scoreA > scoreB ? a.id : b.id, tieBreak: null };
    if (a.stats[focus] !== b.stats[focus]) return { winnerId: a.stats[focus] > b.stats[focus] ? a.id : b.id, tieBreak: "Higher attribute of " + ATTRIBUTE_NAMES[focus] + "." };
    if (a.stats.teamwork !== b.stats.teamwork) return { winnerId: a.stats.teamwork > b.stats.teamwork ? a.id : b.id, tieBreak: "Higher cooperation attribute." };
    return { winnerId: randomFrom(seed + "|tiebreak")() < 0.5 ? a.id : b.id, tieBreak: "Reproducible draw by code." };
  }

  function simulateMatch(a, b, arena, seed, matchId) {
    const matchSeed = seed + "|" + arena.id + "|" + matchId + "|" + a.id + "|" + b.id;
    const random = randomFrom(matchSeed);
    const focus = arenaFocus(arena);
    const score = character => Math.round((weightedAbility(character, focus) * 0.8 + random() * 20) * 10) / 10;
    const scoreA = score(a);
    const scoreB = score(b);
    const outcome = resolveWinner(a, b, scoreA, scoreB, focus, matchSeed);
    const winner = outcome.winnerId === a.id ? a : b;
    const loser = outcome.winnerId === a.id ? b : a;
    const stories = {
      agility: "combined rhythm and precision to complete the course",
      strategy: "read the arena's signals and found the best sequence",
      control: "held the trajectory and found space between the rings",
      teamwork: "coordinated the legs and kept the team's rhythm"
    };
    return {
      id: matchId,
      a: a.id,
      b: b.id,
      scoreA,
      scoreB,
      winnerId: winner.id,
      loserId: loser.id,
      tieBreak: outcome.tieBreak,
      narrative: winner.name + " " + stories[focus] + "."
    };
  }

  function advanceRound(state) {
    const next = JSON.parse(JSON.stringify(state));
    if (next.completed) return next;
    const find = id => next.participants.find(character => character.id === id);
    const play = match => simulateMatch(find(match.a), find(match.b), next.arena, next.seed, match.id);
    if (next.nextRound === 0) {
      next.bracket.quarters = next.bracket.quarters.map(play);
      next.bracket.semis = [0, 1].map(index => ({ id: "s" + (index + 1), a: next.bracket.quarters[index * 2].winnerId, b: next.bracket.quarters[index * 2 + 1].winnerId }));
    } else if (next.nextRound === 1) {
      next.bracket.semis = next.bracket.semis.map(play);
      next.bracket.final = [{ id: "final", a: next.bracket.semis[0].winnerId, b: next.bracket.semis[1].winnerId }];
      next.bracket.bronze = [{ id: "bronze", a: next.bracket.semis[0].loserId, b: next.bracket.semis[1].loserId }];
    } else if (next.nextRound === 2) {
      next.bracket.final = next.bracket.final.map(play);
      next.bracket.bronze = next.bracket.bronze.map(play);
      next.podium = [next.bracket.final[0].winnerId, next.bracket.final[0].loserId, next.bracket.bronze[0].winnerId];
      next.completed = true;
    } else {
      throw new Error("The tournament round is invalid.");
    }
    next.nextRound++;
    return next;
  }

  function finishTournament(state) {
    let current = state;
    for (let index = 0; index < 3 && !current.completed; index++) current = advanceRound(current);
    return JSON.parse(JSON.stringify(current));
  }

  const api = { createTournament, advanceRound, finishTournament, simulateMatch, resolveWinner, weightedAbility, arenaFocus };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ArenaTournament = api;

  function mount() {
    const container = document.getElementById("tournament-app");
    if (!container || container.dataset.mounted === "true") return;
    const data = root.ArenaExpansion;
    if (!data || !data.arenas || !data.arenas.length) {
      container.textContent = "The arena data could not be loaded. Refresh the page to try again.";
      return;
    }
    container.dataset.mounted = "true";
    const element = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const controls = element("form", "t-controls");
    const arenaLabel = element("label", "t-field", "Competition arena");
    const arenaSelect = element("select", "t-select");
    arenaSelect.id = "t-arena";
    data.arenas.forEach(arena => {
      const option = element("option", "", arena.name + " · " + WORLD_NAMES[arena.world]);
      option.value = arena.id;
      arenaSelect.append(option);
    });
    arenaLabel.append(arenaSelect);
    const seedLabel = element("label", "t-field", "Tournament code");
    const seedInput = element("input", "t-seed");
    seedInput.id = "t-seed";
    seedInput.type = "text";
    seedInput.required = true;
    seedInput.maxLength = 64;
    seedInput.value = "ARENA-360X";
    seedInput.autocomplete = "off";
    seedInput.spellcheck = false;
    seedInput.setAttribute("aria-describedby", "t-seed-help");
    seedLabel.append(seedInput);
    const startButton = element("button", "button t-start", "Build tournament");
    startButton.type = "submit";
    const newSeed = element("button", "t-secondary t-new-seed", "New code");
    newSeed.type = "button";
    controls.append(arenaLabel, seedLabel, startButton, newSeed);
    const help = element("p", "t-help", "The same arena and the same code repeat this edition's participants and results.");
    help.id = "t-seed-help";
    const pending = element("p", "t-pending");
    pending.hidden = true;
    const status = element("p", "t-status");
    status.id = "t-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    const summary = element("div", "t-summary");
    const arenaName = element("h3", "t-arena-title");
    const edition = element("p", "t-edition");
    summary.append(arenaName, edition);
    const actions = element("div", "t-actions");
    const nextButton = element("button", "button t-next", "Simulate quarterfinals");
    nextButton.type = "button";
    const finishButton = element("button", "t-secondary t-finish", "Simulate full tournament");
    finishButton.type = "button";
    actions.append(nextButton, finishButton);
    const bracket = element("div", "t-bracket");
    bracket.setAttribute("aria-label", "Tournament bracket");
    const podium = element("section", "t-results");
    podium.setAttribute("aria-label", "Simulation podium and medals");
    podium.tabIndex = -1;
    const participants = element("details", "t-details t-roster");
    participants.append(element("summary", "", "See the 8 participants"));
    const roster = element("ul", "t-roster-list");
    participants.append(roster);
    const rules = element("details", "t-details t-rules");
    rules.append(element("summary", "", "How the simulation works"));
    const rulesList = element("ul", "t-rules-list");
    [
      "Eight characters are chosen from the three worlds, in groups of 3, 3 and 2. The world with two representatives rotates by arena.",
      "The attributes are fictional numbers from 0 to 100. Each arena favors one skill: agility, strategy, control or cooperation. There is no bonus for world of origin.",
      "Weighted skill = 60% of the main attribute + 40% of the average of the other three attributes. Score = 80% of that skill + luck from 0 to 20, rounded to one decimal place.",
      "In a tie, the main attribute decides; then cooperation; finally, a draw reproducible by the code. The result says when a tiebreak was used.",
      "Winners advance to the final. The two semifinal losers compete for bronze. In team events, each character represents their team.",
      "Results are fictional, calculated in this browser and valid only for this simulation. They are not kept when you close or refresh the page."
    ].forEach(text => rulesList.append(element("li", "", text)));
    rules.append(rulesList);
    container.append(controls, help, pending, status, summary, actions, bracket, podium, participants, rules);
    let state = null;
    let dirty = false;

    function addCompetitor(card, character, score, won) {
      const row = element("div", "t-competitor" + (won ? " t-winner" : ""));
      const identity = element("span", "t-identity");
      identity.append(element("strong", "", character.name));
      identity.append(element("small", "t-world t-world-" + character.world, WORLD_NAMES[character.world] + (won ? " · won" : "")));
      row.append(identity);
      row.append(element("span", "t-score", score === undefined ? "—" : score.toFixed(1).replace(".", ",")));
      card.append(row);
    }

    function matchCard(match, placeholder) {
      const card = element("article", "t-match" + (match && match.winnerId ? " t-played" : ""));
      if (!match) {
        card.append(element("p", "t-awaiting", placeholder));
        return card;
      }
      const a = state.participants.find(character => character.id === match.a);
      const b = state.participants.find(character => character.id === match.b);
      card.setAttribute("aria-label", a.name + " vs " + b.name);
      addCompetitor(card, a, match.scoreA, match.winnerId === a.id);
      addCompetitor(card, b, match.scoreB, match.winnerId === b.id);
      if (match.tieBreak) card.append(element("p", "t-tiebreak", "Tiebreak: " + match.tieBreak));
      if (match.narrative) card.append(element("p", "t-narrative", match.narrative));
      return card;
    }

    function render() {
      arenaName.textContent = state.arena.name;
      edition.textContent = "Focus: " + ATTRIBUTE_NAMES[state.arena.focus] + " · Code: " + state.seed;
      nextButton.disabled = dirty || state.completed;
      finishButton.disabled = dirty || state.completed;
      nextButton.textContent = state.completed ? "Tournament complete" : ["Simulate quarterfinals", "Simulate semifinals", "Simulate final and bronze"][state.nextRound];
      bracket.replaceChildren();
      [{ label: "Quarterfinals", key: "quarters", count: 4 }, { label: "Semifinals", key: "semis", count: 2 }, { label: "Final", key: "final", count: 1 }].forEach(round => {
        const column = element("section", "t-round t-round-" + round.key);
        column.append(element("h4", "t-round-title", round.label));
        for (let index = 0; index < round.count; index++) column.append(matchCard(state.bracket[round.key][index], "Waiting for qualifiers"));
        if (round.key === "final") {
          column.append(element("h4", "t-round-title t-bronze-title", "Bronze match"));
          column.append(matchCard(state.bracket.bronze[0], "Waiting for the semifinals"));
        }
        bracket.append(column);
      });
      roster.replaceChildren();
      state.participants.forEach(character => {
        roster.append(element("li", "t-roster-item", character.name + " · " + WORLD_NAMES[character.world] + " · " + ATTRIBUTE_NAMES[state.arena.focus] + ": " + character.stats[state.arena.focus]));
      });
      podium.replaceChildren();
      podium.hidden = !state.completed;
      if (!state.completed) return;
      const podiumTitle = element("h3", "t-results-title", "Podium of the Three Worlds");
      podiumTitle.id = "t-results-title";
      podium.setAttribute("aria-labelledby", podiumTitle.id);
      podium.append(podiumTitle);
      const places = element("ol", "t-podium");
      state.podium.forEach((id, index) => {
        const character = state.participants.find(person => person.id === id);
        const place = element("li", "t-podium-place t-place-" + index);
        place.append(element("span", "t-medal", ["Gold", "Silver", "Bronze"][index]));
        place.append(element("strong", "", character.name));
        place.append(element("span", "t-world", WORLD_NAMES[character.world]));
        places.append(place);
      });
      podium.append(places);
      const table = element("table", "t-medals-table");
      table.append(element("caption", "", "Medals by world in this simulation"));
      const head = element("thead");
      const heading = element("tr");
      ["World", "Gold", "Silver", "Bronze"].forEach(text => {
        const cell = element("th", "", text);
        cell.scope = "col";
        heading.append(cell);
      });
      head.append(heading);
      table.append(head);
      const body = element("tbody");
      WORLD_IDS.forEach(world => {
        const row = element("tr");
        const label = element("th", "", WORLD_NAMES[world]);
        label.scope = "row";
        row.append(label);
        state.podium.forEach(id => row.append(element("td", "", state.participants.find(person => person.id === id).world === world ? "1" : "0")));
        body.append(row);
      });
      table.append(body);
      podium.append(table);
    }

    function rebuild(announce) {
      try {
        state = createTournament({ characters: data.characters, arenas: data.arenas, arenaId: arenaSelect.value, seed: seedInput.value });
        seedInput.value = state.seed;
        dirty = false;
        pending.hidden = true;
        render();
        status.textContent = announce ? "Bracket built with eight participants. Ready to simulate the quarterfinals." : "Choose an arena and start the simulation. You can advance one round at a time.";
      } catch (error) {
        status.textContent = error.message;
      }
    }

    controls.addEventListener("submit", event => { event.preventDefault(); rebuild(true); });
    function markDirty() {
      dirty = true;
      pending.hidden = false;
      pending.textContent = "Settings changed. Use Build tournament to apply them and start a new bracket.";
      nextButton.disabled = true;
      finishButton.disabled = true;
    }
    arenaSelect.addEventListener("change", markDirty);
    seedInput.addEventListener("input", markDirty);
    newSeed.addEventListener("click", () => {
      const value = root.crypto && root.crypto.getRandomValues ? root.crypto.getRandomValues(new Uint32Array(1))[0] : Math.floor(Math.random() * 0xFFFFFFFF);
      seedInput.value = "ARENA-" + value.toString(36).toUpperCase();
      rebuild(true);
    });
    nextButton.addEventListener("click", () => {
      if (!state || state.completed || dirty) return;
      const roundLabel = ROUND_NAMES[state.nextRound];
      state = advanceRound(state);
      render();
      status.textContent = state.completed ? "Tournament complete. Gold for " + state.participants.find(person => person.id === state.podium[0]).name + ". The podium and medals are available below." : roundLabel + " complete. The next phase is ready.";
      if (state.completed) podium.focus();
    });
    finishButton.addEventListener("click", () => {
      if (!state || state.completed || dirty) return;
      state = finishTournament(state);
      render();
      status.textContent = "Tournament complete. Gold for " + state.participants.find(person => person.id === state.podium[0]).name + ". The podium and medals are available below.";
      podium.focus();
    });
    document.addEventListener("arena:select", event => {
      const id = event.detail && event.detail.arenaId;
      if (data.arenas.some(arena => arena.id === id)) {
        arenaSelect.value = id;
        rebuild(true);
        nextButton.focus({ preventScroll: true });
      }
    });
    rebuild(false);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
    else mount();
  }
})(typeof window !== "undefined" ? window : globalThis);
