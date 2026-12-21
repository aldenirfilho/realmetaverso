"use strict";
(function (scope) {
  const POINTS = [25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
  const STORAGE = "arena-astra-season-v1";
  const attributes = {agility: "agility", strategy: "strategy", control: "control", teamwork: "cooperation"};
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
      throw new Error("The Astra Circuit requires 12 athletes and six distinct arenas.");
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
  const athleteLink = id => `<button class="sc-link" type="button" data-profile="${esc(id)}" aria-label="See the sheet of ${esc(roster.get(id).name)}">${esc(roster.get(id).name)}</button>`;
  const cta = document.querySelector('.hero-actions a[href="#circuito"]');
  const ctaLabel = cta && Array.from(cta.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
  root.innerHTML = `
    <div class="sc-layout">
      <div id="season-portrait" class="sc-portrait"></div>
      <div class="sc-controls">
        <div class="sc-meta"><span id="season-edition"></span><span id="season-count"></span></div>
        <div class="sc-track" aria-hidden="true">${arenas.map(() => "<i></i>").join("")}</div>
        <label for="season-athlete">Athlete you are following</label>
        <select id="season-athlete">${Object.keys(worlds).map(world =>
          `<optgroup label="${worlds[world]}">${characters.filter(c => c.world === world).map(c =>
            `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</optgroup>`).join("")}</select>
        <div id="season-stage" class="sc-stage"></div>
        <div class="sc-actions" id="season-actions">
          <button class="button" type="button" data-season="next">Simulate event</button>
          <button class="button outline" type="button" data-season="all">Simulate season</button>
        </div>
        <p id="season-report" role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></p>
        <div id="season-reset"><button type="button" class="sc-link" data-season="new">New season</button></div>
        <div id="season-confirm" role="group" aria-label="Confirm new season" hidden>
          <p>The next edition will replace this season's results in this browser.</p>
          <button type="button" class="button small" data-season="cancel">Keep season</button>
          <button type="button" class="sc-link" data-season="confirm">Start new edition</button>
        </div>
      </div>
    </div>
    <div class="sc-results" id="season-results" hidden>
      <div id="season-standings"></div>
      <div id="season-podiums"></div>
    </div>
    <details class="sc-rules"><summary>How the events and tiebreaks work</summary>
      <p>All 12 athletes take part in the six events. In the relays, each athlete represents a team. You can change who you follow at any time without changing the results.</p>
      <p>Each athlete's performance combines 50% of the arena's main attribute, 25% of the average of the other three attributes and 25% luck. The draw depends on the edition, the event and the athlete. The score is rounded to one decimal place.</p>
      <p>In each event, the highest score wins. In a tie, the higher main attribute counts, then the alphabetical order of the athlete's identifier. From first to last place, the points are 25, 18, 15, 12, 10, 8, 6, 5, 4, 3, 2 and 1.</p>
      <p>The standings add up the points from the events held. In a tie, more wins count first, then more podiums and finally the best position in the most recent event.</p>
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
    byId("portrait").innerHTML = `<img src="../../../arena-infinita/dist/assets/${esc(portrait)}.webp" srcset="../../../arena-infinita/dist/assets/${esc(portrait)}-small.webp 800w, ../../../arena-infinita/dist/assets/${esc(portrait)}.webp 1600w" sizes="(max-width: 800px) 100vw, 600px" alt="Retrato de ${esc(player.name)}" width="1600" height="900" loading="lazy" decoding="async">
      <div class="sc-id"><span>${worlds[player.world]} · ${esc(player.role)}</span><h3>${esc(player.name)}</h3><button class="sc-link" type="button" data-profile="${esc(player.id)}">See sheet</button></div>`;
    byId("edition").textContent = "Edition " + String(state.edition).padStart(2, "0");
    byId("count").textContent = state.stage + " of " + arenas.length + " events";
    root.querySelectorAll(".sc-track i").forEach((tick,i) => tick.classList.toggle("sc-done", i < state.stage));
    byId("stage").innerHTML = done ?
      `<span>First place on the Astra Circuit</span><h3>${esc(roster.get(standings[0].id).name)}</h3><p>${standings[0].points} points · ${standings[0].wins} ${standings[0].wins === 1 ? "win" : "wins"}</p>` :
      `<span>Next event · ${worlds[next.world]}</span><h3>${esc(next.name)}</h3><p>Attribute in focus · ${attributes[next.focus]} ${player.stats[next.focus]}/100</p>`;
    byId("actions").hidden = done;
    byId("report").textContent = last ?
      (done ? "Season complete. " + roster.get(standings[0].id).name + " won the circuit. " :
       roster.get(last.entries[0].id).name + " won event #" + state.stage + " of the circuit. ") +
      player.name + " finished #" + own.last + " in the event and is #" + own.place + " overall, with " + own.points + (own.points === 1 ? " point." : " points.") :
      "Follow event by event or simulate all six at once.";
    byId("results").hidden = !last;
    byId("standings").innerHTML = last ? `<h3>${done ? "Final standings" : "Overall standings"}</h3>
      <table><caption class="sr-only">Cumulative Astra Circuit standings</caption>
      <thead><tr><th scope="col">Pos.</th><th scope="col">Athlete</th><th scope="col">Podiums</th><th scope="col">Points</th></tr></thead>
      <tbody>${standings.map(row => `<tr${row.id === state.athlete ? ' class="sc-followed"' : ""}><td>${row.place}.</td><th scope="row">${athleteLink(row.id)}${row.id === state.athlete ? '<span class="sr-only"> being followed</span>' : ""}</th><td>${row.podiums}</td><td>${row.points}</td></tr>`).join("")}</tbody></table>` : "";
    byId("podiums").innerHTML = last ? `<h3>Podiums by event</h3>${races.slice().reverse().map((race,i) => {
      const ownRace = race.entries.find(entry => entry.id === state.athlete);
      return `<details class="sc-event"${i === 0 ? " open" : ""}><summary>${state.stage - i}ª · ${esc(race.arena.name)}</summary>
        <ol>${race.entries.slice(0,3).map(entry => `<li><span>${entry.place}º</span>${athleteLink(entry.id)}<span>${entry.score.toFixed(1).replace(".",",")} / 100</span></li>`).join("")}</ol>
        <p>${esc(player.name)} · ${ownRace.place} place · +${ownRace.points} ${ownRace.points === 1 ? "point" : "points"}</p></details>`;
    }).join("")}` : "";
    if (ctaLabel) ctaLabel.textContent = done ? "See standings" : state.stage ? "Continue season" : "Start season";
    confirmReset(false);
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
      byId("storage").textContent = "The edition, the athlete and the results are saved in this browser.";
    } catch {
      byId("storage").textContent = "Could not save in the browser. The season is available while this page is open.";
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
