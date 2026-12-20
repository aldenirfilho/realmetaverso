"use strict";
(function (scope) {
  const POINTS = [25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
  const STORAGE = "arena-astra-season-v1";
  const attributes = {agility: "agilidade", strategy: "estratégia", control: "controle", teamwork: "cooperação"};
  const worlds = {terra: "Terra", arcana: "Arcana", cosmos: "Cosmos"};

  // Every participant gets an independent draw. Following someone never changes the race.
  function draw(key) {
    let value = 2166136261;
    for (const char of key) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
    value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
    value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
    return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
  }

  function createCircuit({characters, arenas}) {
    if (characters.length !== POINTS.length || arenas.length !== 6 ||
        new Set(characters.map(c => c.id)).size !== characters.length ||
        new Set(arenas.map(a => a.id)).size !== arenas.length) {
      throw new Error("O Circuito Astra exige 12 atletas e seis arenas distintas.");
    }
    const roster = new Map(characters.map(c => [c.id, c]));
    const start = () => ({version: 1, edition: 1, athlete: characters[0].id, stage: 0});
    function normalize(input) {
      if (typeof input === "string") {
        try { input = JSON.parse(input); } catch { return start(); }
      }
      if (!input || input.version !== 1 || !Number.isSafeInteger(input.edition) ||
          input.edition < 1 || input.edition > 999999 || !Number.isInteger(input.stage) ||
          input.stage < 0 || input.stage > arenas.length) return start();
      return {version: 1, edition: input.edition, stage: input.stage,
        athlete: roster.has(input.athlete) ? input.athlete : characters[0].id};
    }
    function transition(saved, action, id) {
      const state = normalize(saved);
      if (action === "follow" && roster.has(id)) state.athlete = id;
      if (action === "next") state.stage = Math.min(arenas.length, state.stage + 1);
      if (action === "all") state.stage = arenas.length;
      if (action === "new") {
        state.stage = 0;
        state.edition = state.edition % 999999 + 1;
      }
      return state;
    }
    function race(edition, arena) {
      return characters.map(c => {
        const main = c.stats[arena.focus];
        const secondary = Object.keys(attributes).filter(k => k !== arena.focus)
          .reduce((sum, k) => sum + c.stats[k], 0) / 3;
        const luck = draw(edition + "|" + arena.id + "|" + c.id);
        const score = Math.round((0.5 * main + 0.25 * secondary + 25 * luck) * 10) / 10;
        return {id: c.id, main, score};
      }).sort((a,b) => b.score - a.score || b.main - a.main || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .map((entry, i) => ({...entry, place: i + 1, points: POINTS[i]}));
    }
    function results(saved) {
      const state = normalize(saved);
      const races = arenas.slice(0, state.stage).map(arena => ({arena, entries: race(state.edition, arena)}));
      const stats = new Map(characters.map(c => [c.id, {id: c.id, points: 0, wins: 0, podiums: 0, last: null}]));
      for (const event of races) {
        for (const entry of event.entries) {
          const row = stats.get(entry.id);
          row.points += entry.points;
          if (entry.place === 1) row.wins++;
          if (entry.place <= 3) row.podiums++;
          row.last = entry.place;
        }
      }
      const standings = state.stage ? [...stats.values()].sort((a,b) => b.points - a.points ||
        b.wins - a.wins || b.podiums - a.podiums || a.last - b.last).map((row,i) => ({...row, place:i + 1})) : [];
      return {races, standings};
    }
    return {start, normalize, transition, results};
  }

  const api = {createCircuit, STORAGE};
  scope.ArenaSeason = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.getElementById("season-app");
  if (!root || !scope.ArenaExpansion) return;
  const {characters, arenas} = scope.ArenaExpansion;
  const engine = createCircuit(scope.ArenaExpansion);
  const roster = new Map(characters.map(c => [c.id, c]));
  let state = engine.start();
  try { state = engine.normalize(localStorage.getItem(STORAGE)); } catch {}
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const byId = id => document.getElementById("season-" + id);
  const athleteLink = id => `<button class="sc-link" type="button" data-profile="${esc(id)}" aria-label="Ver ficha de ${esc(roster.get(id).name)}">${esc(roster.get(id).name)}</button>`;
  const cta = document.querySelector('.hero-actions a[href="#circuito"]');
  const ctaLabel = cta && Array.from(cta.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
  root.innerHTML = `
    <div class="sc-layout">
      <div id="season-portrait" class="sc-portrait"></div>
      <div class="sc-controls">
        <div class="sc-meta"><span id="season-edition"></span><span id="season-count"></span></div>
        <div class="sc-track" aria-hidden="true">${arenas.map(() => "<i></i>").join("")}</div>
        <label for="season-athlete">Atleta que você acompanha</label>
        <select id="season-athlete">${Object.keys(worlds).map(world =>
          `<optgroup label="${worlds[world]}">${characters.filter(c => c.world === world).map(c =>
            `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</optgroup>`).join("")}</select>
        <div id="season-stage" class="sc-stage"></div>
        <div class="sc-actions" id="season-actions">
          <button class="button" type="button" data-season="next">Simular prova</button>
          <button class="button outline" type="button" data-season="all">Simular temporada</button>
        </div>
        <p id="season-report" role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></p>
        <div id="season-reset"><button type="button" class="sc-link" data-season="new">Nova temporada</button></div>
        <div id="season-confirm" role="group" aria-label="Confirmar nova temporada" hidden>
          <p>A próxima edição substituirá os resultados desta temporada neste navegador.</p>
          <button type="button" class="button small" data-season="cancel">Manter temporada</button>
          <button type="button" class="sc-link" data-season="confirm">Iniciar nova edição</button>
        </div>
      </div>
    </div>
    <div class="sc-results" id="season-results" hidden>
      <div id="season-standings"></div>
      <div id="season-podiums"></div>
    </div>
    <details class="sc-rules"><summary>Como funcionam as provas e os desempates</summary>
      <p>Os 12 atletas participam das seis provas. Nos revezamentos, cada atleta representa uma equipe. Você pode mudar quem acompanha a qualquer momento, sem alterar os resultados.</p>
      <p>O desempenho de cada atleta combina 50% do atributo principal da arena, 25% da média dos outros três atributos e 25% de sorte. O sorteio depende da edição, da prova e do atleta. A nota é arredondada para uma casa decimal.</p>
      <p>Na prova, vence a maior nota. Em empate, vale o maior atributo principal e depois a ordem alfabética do identificador do atleta. Do primeiro ao último lugar, a pontuação é de 25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2 e 1 ponto.</p>
      <p>A classificação soma os pontos das provas disputadas. Em empate, contam mais vitórias, depois mais pódios e, por fim, a melhor posição na prova mais recente.</p>
    </details>
    <p id="season-storage"></p>`;
  function confirmReset(show) {
    byId("confirm").hidden = !show;
    byId("reset").hidden = show;
  }
  function render() {
    const {races, standings} = engine.results(state);
    const done = state.stage === arenas.length;
    const player = roster.get(state.athlete);
    const own = standings.find(row => row.id === player.id);
    const last = races.at(-1);
    const next = arenas[state.stage];
    const portrait = scope.ArenaLore?.profiles?.[player.id]?.portraitId || player.arena;
    byId("athlete").value = state.athlete;
    byId("portrait").innerHTML = `<img src="assets/${esc(portrait)}.webp" srcset="assets/${esc(portrait)}-small.webp 800w, assets/${esc(portrait)}.webp 1600w" sizes="(max-width: 800px) 100vw, 600px" alt="Retrato de ${esc(player.name)}" width="1600" height="900" loading="lazy" decoding="async">
      <div class="sc-id"><span>${worlds[player.world]} · ${esc(player.role)}</span><h3>${esc(player.name)}</h3><button class="sc-link" type="button" data-profile="${esc(player.id)}">Ver ficha</button></div>`;
    byId("edition").textContent = "Edição " + String(state.edition).padStart(2, "0");
    byId("count").textContent = state.stage + " de " + arenas.length + " provas";
    root.querySelectorAll(".sc-track i").forEach((tick,i) => tick.classList.toggle("sc-done", i < state.stage));
    byId("stage").innerHTML = done ?
      `<span>Primeiro lugar no Circuito Astra</span><h3>${esc(roster.get(standings[0].id).name)}</h3><p>${standings[0].points} pontos · ${standings[0].wins} ${standings[0].wins === 1 ? "vitória" : "vitórias"}</p>` :
      `<span>Próxima prova · ${worlds[next.world]}</span><h3>${esc(next.name)}</h3><p>Atributo em foco · ${attributes[next.focus]} ${player.stats[next.focus]}/100</p>`;
    byId("actions").hidden = done;
    byId("report").textContent = last ?
      (done ? "Temporada concluída. " + roster.get(standings[0].id).name + " venceu o circuito. " :
       roster.get(last.entries[0].id).name + " venceu a " + state.stage + "ª prova do circuito. ") +
      player.name + " ficou em " + own.last + "º na prova e ocupa o " + own.place + "º lugar geral, com " + own.points + (own.points === 1 ? " ponto." : " pontos.") :
      "Acompanhe prova por prova ou simule as seis de uma vez.";
    byId("results").hidden = !last;
    byId("standings").innerHTML = last ? `<h3>${done ? "Classificação final" : "Classificação geral"}</h3>
      <table><caption class="sr-only">Classificação acumulada do Circuito Astra</caption>
      <thead><tr><th scope="col">Pos.</th><th scope="col">Atleta</th><th scope="col">Pódios</th><th scope="col">Pontos</th></tr></thead>
      <tbody>${standings.map(row => `<tr${row.id === state.athlete ? ' class="sc-followed"' : ""}><td>${row.place}º</td><th scope="row">${athleteLink(row.id)}${row.id === state.athlete ? '<span class="sr-only"> em acompanhamento</span>' : ""}</th><td>${row.podiums}</td><td>${row.points}</td></tr>`).join("")}</tbody></table>` : "";
    byId("podiums").innerHTML = last ? `<h3>Pódios por prova</h3>${races.slice().reverse().map((race,i) => {
      const ownRace = race.entries.find(entry => entry.id === state.athlete);
      return `<details class="sc-event"${i === 0 ? " open" : ""}><summary>${state.stage - i}ª · ${esc(race.arena.name)}</summary>
        <ol>${race.entries.slice(0,3).map(entry => `<li><span>${entry.place}º</span>${athleteLink(entry.id)}<span>${entry.score.toFixed(1).replace(".",",")} / 100</span></li>`).join("")}</ol>
        <p>${esc(player.name)} · ${ownRace.place}º lugar · +${ownRace.points} ${ownRace.points === 1 ? "ponto" : "pontos"}</p></details>`;
    }).join("")}` : "";
    if (ctaLabel) ctaLabel.textContent = done ? "Ver classificação" : state.stage ? "Continuar temporada" : "Iniciar temporada";
    confirmReset(false);
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
      byId("storage").textContent = "A edição, o atleta e os resultados ficam salvos neste navegador.";
    } catch {
      byId("storage").textContent = "Não foi possível salvar no navegador. A temporada fica disponível enquanto esta página estiver aberta.";
    }
  }
  function follow(id) {
    if (!roster.has(id)) return;
    state = engine.transition(state, "follow", id);
    render();
  }
  byId("athlete").addEventListener("change", event => follow(event.target.value));
  document.addEventListener("astra:follow", event => follow(event.detail?.id));
  root.addEventListener("click", event => {
    const action = event.target.closest("[data-season]")?.dataset.season;
    if (!action) return;
    if (action === "new" && state.stage > 0) {
      confirmReset(true);
      root.querySelector('[data-season="cancel"]').focus();
      return;
    }
    if (action === "cancel") {
      confirmReset(false);
      root.querySelector('[data-season="new"]').focus();
      return;
    }
    if (action === "confirm" && byId("confirm").hidden) return;
    state = engine.transition(state, action === "confirm" ? "new" : action);
    render();
    if (state.stage === arenas.length) byId("report").focus();
    if (!state.stage) byId("athlete").focus();
  });
  render();
})(globalThis);
