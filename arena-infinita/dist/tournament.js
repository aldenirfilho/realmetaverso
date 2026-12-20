(function (root) {
  "use strict";

  const WORLD_IDS = ["terra", "arcana", "cosmos"];
  const WORLD_NAMES = { terra: "Terra", arcana: "Arcana", cosmos: "Cosmos" };
  const ATTRIBUTES = ["agility", "strategy", "control", "teamwork"];
  const ATTRIBUTE_NAMES = { agility: "agilidade", strategy: "estratégia", control: "controle", teamwork: "cooperação" };
  const ROUND_NAMES = ["Quartas de final", "Semifinais", "Final e bronze"];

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
      throw new Error("A lista de personagens contém uma identificação inválida.");
    }
    const stats = {};
    ATTRIBUTES.forEach(attribute => {
      const value = character.stats && character.stats[attribute];
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
        throw new Error("Os atributos dos personagens devem estar entre 0 e 100.");
      }
      stats[attribute] = value;
    });
    return { id: character.id, name: String(character.name), world: character.world, role: String(character.role || "Competidor"), stats };
  }

  function createTournament(options) {
    const { characters, arenas, arenaId } = options || {};
    const seed = String(options && options.seed || "").trim();
    if (!seed || seed.length > 64) throw new Error("Use uma semente de 1 a 64 caracteres.");
    if (!Array.isArray(characters) || !Array.isArray(arenas)) throw new Error("Os dados do torneio não estão disponíveis.");
    const arenaIndex = arenas.findIndex(arena => arena.id === arenaId);
    if (arenaIndex < 0) throw new Error("Escolha uma arena válida.");
    const arena = arenas[arenaIndex];
    if (!WORLD_IDS.includes(arena.world)) throw new Error("A arena precisa pertencer a um dos três mundos.");
    const roster = characters.map(copyCharacter);
    if (new Set(roster.map(character => character.id)).size !== roster.length) throw new Error("Há personagens repetidos na lista.");
    const random = randomFrom(seed + "|" + arena.id + "|participants");
    const reducedWorld = WORLD_IDS[(arenaIndex + 2) % WORLD_IDS.length];
    const selected = WORLD_IDS.flatMap(world => {
      const quota = world === reducedWorld ? 2 : 3;
      const candidates = roster.filter(character => character.world === world);
      if (candidates.length < quota) throw new Error("Faltam representantes de " + WORLD_NAMES[world] + " para montar a chave.");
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
    if (a.stats[focus] !== b.stats[focus]) return { winnerId: a.stats[focus] > b.stats[focus] ? a.id : b.id, tieBreak: "Maior atributo de " + ATTRIBUTE_NAMES[focus] + "." };
    if (a.stats.teamwork !== b.stats.teamwork) return { winnerId: a.stats.teamwork > b.stats.teamwork ? a.id : b.id, tieBreak: "Maior atributo de cooperação." };
    return { winnerId: randomFrom(seed + "|tiebreak")() < 0.5 ? a.id : b.id, tieBreak: "Sorteio reproduzível pelo código." };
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
      agility: "combinou ritmo e precisão para completar o percurso",
      strategy: "leu os sinais da arena e encontrou a melhor sequência",
      control: "manteve a trajetória e encontrou espaço entre os anéis",
      teamwork: "coordenou as etapas e sustentou o ritmo da equipe"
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
      throw new Error("A rodada do torneio é inválida.");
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
      container.textContent = "Os dados da arena não puderam ser carregados. Atualize a página para tentar novamente.";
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
    const arenaLabel = element("label", "t-field", "Arena da competição");
    const arenaSelect = element("select", "t-select");
    arenaSelect.id = "t-arena";
    data.arenas.forEach(arena => {
      const option = element("option", "", arena.name + " · " + WORLD_NAMES[arena.world]);
      option.value = arena.id;
      arenaSelect.append(option);
    });
    arenaLabel.append(arenaSelect);
    const seedLabel = element("label", "t-field", "Código do torneio");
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
    const startButton = element("button", "button t-start", "Montar torneio");
    startButton.type = "submit";
    const newSeed = element("button", "t-secondary t-new-seed", "Novo código");
    newSeed.type = "button";
    controls.append(arenaLabel, seedLabel, startButton, newSeed);
    const help = element("p", "t-help", "A mesma arena e o mesmo código repetem os participantes e os resultados desta edição.");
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
    const nextButton = element("button", "button t-next", "Simular quartas");
    nextButton.type = "button";
    const finishButton = element("button", "t-secondary t-finish", "Simular torneio completo");
    finishButton.type = "button";
    actions.append(nextButton, finishButton);
    const bracket = element("div", "t-bracket");
    bracket.setAttribute("aria-label", "Chave do torneio");
    const podium = element("section", "t-results");
    podium.setAttribute("aria-label", "Pódio e medalhas da simulação");
    podium.tabIndex = -1;
    const participants = element("details", "t-details t-roster");
    participants.append(element("summary", "", "Ver os 8 participantes"));
    const roster = element("ul", "t-roster-list");
    participants.append(roster);
    const rules = element("details", "t-details t-rules");
    rules.append(element("summary", "", "Como a simulação funciona"));
    const rulesList = element("ul", "t-rules-list");
    [
      "Oito personagens são escolhidos entre os três mundos, em grupos de 3, 3 e 2. O mundo com dois representantes alterna conforme a arena.",
      "Os atributos são números fictícios, de 0 a 100. Cada arena favorece uma habilidade: agilidade, estratégia, controle ou cooperação. Não há bônus por mundo de origem.",
      "Habilidade ponderada = 60% do atributo principal + 40% da média dos outros três atributos. Pontuação = 80% dessa habilidade + sorte de 0 a 20, arredondada para uma casa decimal.",
      "Em empate, decide o atributo principal; depois, a cooperação; por fim, um sorteio reproduzível pelo código. O resultado informa quando houve desempate.",
      "Vencedores avançam até a final. Os dois eliminados na semifinal disputam o bronze. Nas provas coletivas, cada personagem representa sua equipe.",
      "Os resultados são fictícios, calculados neste navegador e válidos somente para esta simulação. Não são guardados ao fechar ou atualizar a página."
    ].forEach(text => rulesList.append(element("li", "", text)));
    rules.append(rulesList);
    container.append(controls, help, pending, status, summary, actions, bracket, podium, participants, rules);
    let state = null;
    let dirty = false;

    function addCompetitor(card, character, score, won) {
      const row = element("div", "t-competitor" + (won ? " t-winner" : ""));
      const identity = element("span", "t-identity");
      identity.append(element("strong", "", character.name));
      identity.append(element("small", "t-world t-world-" + character.world, WORLD_NAMES[character.world] + (won ? " · venceu" : "")));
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
      card.setAttribute("aria-label", a.name + " contra " + b.name);
      addCompetitor(card, a, match.scoreA, match.winnerId === a.id);
      addCompetitor(card, b, match.scoreB, match.winnerId === b.id);
      if (match.tieBreak) card.append(element("p", "t-tiebreak", "Desempate: " + match.tieBreak));
      if (match.narrative) card.append(element("p", "t-narrative", match.narrative));
      return card;
    }

    function render() {
      arenaName.textContent = state.arena.name;
      edition.textContent = "Foco: " + ATTRIBUTE_NAMES[state.arena.focus] + " · Código: " + state.seed;
      nextButton.disabled = dirty || state.completed;
      finishButton.disabled = dirty || state.completed;
      nextButton.textContent = state.completed ? "Torneio concluído" : ["Simular quartas", "Simular semifinais", "Simular final e bronze"][state.nextRound];
      bracket.replaceChildren();
      [{ label: "Quartas de final", key: "quarters", count: 4 }, { label: "Semifinais", key: "semis", count: 2 }, { label: "Final", key: "final", count: 1 }].forEach(round => {
        const column = element("section", "t-round t-round-" + round.key);
        column.append(element("h4", "t-round-title", round.label));
        for (let index = 0; index < round.count; index++) column.append(matchCard(state.bracket[round.key][index], "Aguardando os classificados"));
        if (round.key === "final") {
          column.append(element("h4", "t-round-title t-bronze-title", "Disputa do bronze"));
          column.append(matchCard(state.bracket.bronze[0], "Aguardando as semifinais"));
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
      const podiumTitle = element("h3", "t-results-title", "Pódio dos Três Mundos");
      podiumTitle.id = "t-results-title";
      podium.setAttribute("aria-labelledby", podiumTitle.id);
      podium.append(podiumTitle);
      const places = element("ol", "t-podium");
      state.podium.forEach((id, index) => {
        const character = state.participants.find(person => person.id === id);
        const place = element("li", "t-podium-place t-place-" + index);
        place.append(element("span", "t-medal", ["Ouro", "Prata", "Bronze"][index]));
        place.append(element("strong", "", character.name));
        place.append(element("span", "t-world", WORLD_NAMES[character.world]));
        places.append(place);
      });
      podium.append(places);
      const table = element("table", "t-medals-table");
      table.append(element("caption", "", "Medalhas por mundo nesta simulação"));
      const head = element("thead");
      const heading = element("tr");
      ["Mundo", "Ouro", "Prata", "Bronze"].forEach(text => {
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
        status.textContent = announce ? "Chave montada com oito participantes. Pronto para simular as quartas de final." : "Escolha uma arena e inicie a simulação. Você pode avançar uma rodada por vez.";
      } catch (error) {
        status.textContent = error.message;
      }
    }

    controls.addEventListener("submit", event => { event.preventDefault(); rebuild(true); });
    function markDirty() {
      dirty = true;
      pending.hidden = false;
      pending.textContent = "Configuração alterada. Use Montar torneio para aplicar e iniciar uma nova chave.";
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
      status.textContent = state.completed ? "Torneio concluído. Ouro para " + state.participants.find(person => person.id === state.podium[0]).name + ". O pódio e as medalhas estão disponíveis abaixo." : roundLabel + " concluídas. A próxima fase está pronta.";
      if (state.completed) podium.focus();
    });
    finishButton.addEventListener("click", () => {
      if (!state || state.completed || dirty) return;
      state = finishTournament(state);
      render();
      status.textContent = "Torneio concluído. Ouro para " + state.participants.find(person => person.id === state.podium[0]).name + ". O pódio e as medalhas estão disponíveis abaixo.";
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
