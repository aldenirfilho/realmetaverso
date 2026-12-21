"use strict";

(function (global) {
  const VERSION = 1;
  const STORAGE_KEY = "arena-journey-v1";
  const missions = [
    {
      id: "passo-basalto", arenaId: "basalto", world: "terra", mentor: "Maia Brasa",
      title: "The rhythm of Basalt", virtue: "Observation",
      story: "Maia prepares for the first run on the track. Before picking up speed, Maia invites you to notice the order of the obstacles.",
      question: "The circuit always repeats this order: jump, curve, balance. After jump, curve, balance, jump, which move comes now?",
      choices: [
        { id: "a", text: "Another jump", feedback: "The jump has already started a new cycle. Look at what comes right after it in the order shown." },
        { id: "b", text: "A curve", feedback: "The sequence restarts every three moves. After the new jump comes the curve. Watching the rhythm helps Maia prepare her next step." },
        { id: "c", text: "Balance", feedback: "Balance closes each cycle, but there is still one move between the jump and it." }
      ], correctId: "b", hint: "Split the track into groups of three: jump → curve → balance. The last jump opens another group."
    },
    {
      id: "troca-horizonte", arenaId: "horizonte", world: "terra", mentor: "Lina Maré",
      title: "A shared passage", virtue: "Cooperation",
      story: "Lina and Dáron practice a baton handoff. Both need to be in the exchange zone at the same moment.",
      question: "Lina stays in the zone from second 8 to 12. Dáron stays from second 10 to 14. At which of these moments are both in the zone?",
      choices: [
        { id: "a", text: "At second 9", feedback: "At that moment Lina is already in the zone, but Dáron only arrives at second 10." },
        { id: "b", text: "At second 13", feedback: "Dáron is still in the zone, but Lina leaves at second 12." },
        { id: "c", text: "At second 11", feedback: "Second 11 belongs to both intervals. The handoff works when one person's time meets the other's." }
      ], correctId: "c", hint: "Look for a number that is both between 8 and 12 and between 10 and 14. There is no timer to answer."
    },
    {
      id: "memoria-runas", arenaId: "runas", world: "arcana", mentor: "Íria Vésper",
      title: "The missing rune", virtue: "Memory",
      story: "Íria reveals a simple rule of the Circle: each trio must contain exactly one Sun, one Moon and one Star.",
      question: "In this trio, the first rune is the Moon and the second is the Star. Which rune completes the rule?",
      choices: [
        { id: "a", text: "Sun", feedback: "Moon and Star are already there. The Sun completes the trio without repeating any symbol. The rule matters more than the shine of a first impression." },
        { id: "b", text: "Moon", feedback: "The Moon already holds the first position. Repeating it would leave one of the three symbols out." },
        { id: "c", text: "Star", feedback: "The Star already holds the second position. The trio needs three different symbols." }
      ], correctId: "a", hint: "Compare the three required symbols with the two that have already appeared. Which one is still missing?"
    },
    {
      id: "caminho-portais", arenaId: "portais", world: "arcana", mentor: "Cael Oris",
      title: "The possible path", virtue: "Logic",
      story: "Cael opens his map. The Copper portal leads to the Garden. The Garden leads to the Tower. The Silver portal leads to the Lake, which has no exit.",
      question: "Starting from the entrance, which route leads to the Tower? Use only the connections described on the map.",
      choices: [
        { id: "a", text: "Silver → Lake → Tower", feedback: "The Lake has no exit on this map. There is no connection from it to the Tower." },
        { id: "b", text: "Copper → Garden → Tower", feedback: "Both connections exist: Copper leads to the Garden, and the Garden leads to the Tower. Each step confirms the next before crossing." },
        { id: "c", text: "Copper → Lake → Tower", feedback: "The Copper portal leads to the Garden, not to the Lake. Retrace the path from that first connection." }
      ], correctId: "b", hint: "Start from the destination: the Tower can only be reached from the Garden. Which portal reaches the Garden?"
    },
    {
      id: "trajeto-orion", arenaId: "orion", world: "cosmos", mentor: "Nara Vega",
      title: "A precise correction", virtue: "Control",
      story: "Nara tests the navigation panel. In this simulation, each left command lowers the position by 1 and each right command raises it by 1.",
      question: "The ship is at position 2. The center of the next ring is at position 0. Which sequence of two commands lines up the ship?",
      choices: [
        { id: "a", text: "Right → right", feedback: "Two right commands would raise the position from 2 to 4. The ring is in the opposite direction." },
        { id: "b", text: "Left → right", feedback: "Left would take the ship to 1, and right would bring it back to 2. The final shift would be zero." },
        { id: "c", text: "Left → left", feedback: "The first correction takes the ship from 2 to 1; the second, from 1 to 0. Two small actions line up the trajectory." }
      ], correctId: "c", hint: "To go from 2 to 0, lower the position twice. Here the panel follows only the stated rule, with no extra physics."
    },
    {
      id: "elo-aurora", arenaId: "aurora", world: "cosmos", mentor: "Sora Quiral",
      title: "The last link", virtue: "Gratitude",
      story: "Sora coordinates the light network. The Blue station is charged. The Amber station can only receive from Blue; the White station can only receive from Amber.",
      question: "Which sequence carries the energy from the Blue station to the White one, following the network's connections?",
      choices: [
        { id: "a", text: "Blue → Amber → White", feedback: "Each station receives the energy and then offers it to the next. White lights up thanks to the two previous links: the achievement holds everyone's contribution." },
        { id: "b", text: "Blue → White → Amber", feedback: "White can only receive from Amber. There is no direct link between Blue and White in this network." },
        { id: "c", text: "Amber → Blue → White", feedback: "The energy starts at Blue. Besides, White does not receive directly from it. Follow the two links described." }
      ], correctId: "a", hint: "The station with energy is the starting point. Ask who can receive from it and, then, who can receive from the next one."
    }
  ];

  function newState() {
    return { version: VERSION, completed: [], current: 0 };
  }

  function normalizeState(value) {
    if (typeof value === "string") {
      try { value = JSON.parse(value); } catch { return newState(); }
    }
    if (!value || typeof value !== "object" || Array.isArray(value) || value.version !== VERSION || !Array.isArray(value.completed)) return newState();
    const completed = [];
    for (let index = 0; index < missions.length; index += 1) {
      if (value.completed[index] !== missions[index].id) break;
      completed.push(missions[index].id);
    }
    const latest = Math.min(completed.length, missions.length - 1);
    const current = Number.isInteger(value.current) ? Math.max(0, Math.min(value.current, latest)) : latest;
    return { version: VERSION, completed, current };
  }

  function answer(value, missionId, choiceId) {
    const state = normalizeState(value);
    const mission = missions[state.current];
    const choice = mission.choices.find(item => item.id === choiceId);
    if (mission.id !== missionId || !choice) return { state, correct: false, status: "invalid" };
    if (state.completed.includes(missionId)) return { state, correct: choiceId === mission.correctId, status: "already-complete" };
    const correct = choiceId === mission.correctId;
    if (correct) state.completed.push(mission.id);
    return { state, correct, status: correct ? "correct" : "incorrect", feedback: choice.feedback };
  }

  function selectMission(value, index) {
    const state = normalizeState(value);
    if (Number.isInteger(index) && index >= 0 && index < missions.length && index <= state.completed.length) state.current = index;
    return state;
  }

  function nextMission(value) {
    const state = normalizeState(value);
    return selectMission(state, state.current + 1);
  }

  const engine = { missions, newState, normalizeState, answer, selectMission, nextMission, STORAGE_KEY };
  global.ArenaJourneyEngine = engine;
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
  if (typeof document === "undefined") return;
  const root = document.getElementById("journey-app");
  if (!root) return;

  const worldNames = { terra: "Terra", arcana: "Arcana", cosmos: "Cosmos" };
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  let state = newState();
  let storageAvailable = true;
  let selectedChoice = "";
  let hintVisible = false;
  let feedback = null;
  let confirmingReset = false;

  try { state = normalizeState(localStorage.getItem(STORAGE_KEY)); } catch { storageAvailable = false; }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); storageAvailable = true; }
    catch { storageAvailable = false; }
  }
  persist();

  function render(focusTarget) {
    const mission = missions[state.current];
    const arena = global.ArenaExpansion?.arenas.find(item => item.id === mission.arenaId);
    const completed = state.completed.includes(mission.id);
    const allComplete = state.completed.length === missions.length;
    const correctChoice = mission.choices.find(item => item.id === mission.correctId);
    const renderedFeedback = feedback || (completed ? { type: "success", title: "Step complete", text: correctChoice.feedback } : null);

    root.innerHTML = `
      <div class="j-overview">
        <div><p class="j-progress-label" id="j-progress-label">${state.completed.length} of ${missions.length} steps completed</p><p class="j-overview-note">One step at a time. You can try again and return to steps already opened.</p></div>
        <div class="j-progress" role="progressbar" aria-labelledby="j-progress-label" aria-valuemin="0" aria-valuemax="${missions.length}" aria-valuenow="${state.completed.length}"><span style="width:${state.completed.length / missions.length * 100}%"></span></div>
      </div>
      <nav class="j-stages" aria-label="Steps of the Path of the Pact">${missions.map((item, index) => {
        const done = state.completed.includes(item.id);
        const locked = index > state.completed.length;
        return `<button type="button" class="j-step${done ? " j-step-done" : ""}" data-j-action="stage" data-j-index="${index}"${index === state.current ? ' aria-current="step"' : ""}${locked ? " disabled" : ""} aria-label="Step ${index + 1}: ${escape(item.virtue)}. ${done ? "Completed" : locked ? "Finish the previous step to open" : "Available"}"><span class="j-step-number" aria-hidden="true">${done ? "✓" : String(index + 1).padStart(2, "0")}</span><span>${escape(item.virtue)}</span></button>`;
      }).join("")}</nav>
      ${allComplete ? `<section class="j-completion" aria-labelledby="j-badge-title"><div class="j-badge" aria-hidden="true">✦</div><div><p class="j-kicker">PATH COMPLETED</p><h3 id="j-badge-title" tabindex="-1">Guardian of the Pact</h3><p>You crossed the six arenas and gathered observation, cooperation, memory, logic, control and gratitude. This badge celebrates your journey within the Infinite Arena universe.</p><div class="j-completion-links"><a class="button small" href="#torneios">Compete in the Cup</a><a class="button small outline" href="#atlas">Back to the atlas</a></div></div></section>` : ""}
      <article class="j-mission" aria-labelledby="j-mission-title">
        <div class="j-illustration"><img src="../../../arena-infinita/dist/assets/${mission.arenaId}.webp" srcset="../../../arena-infinita/dist/assets/${mission.arenaId}-small.webp 800w, ../../../arena-infinita/dist/assets/${mission.arenaId}.webp 1600w" sizes="(max-width: 900px) calc(100vw - 40px), 550px" width="1600" height="900" alt="${escape(arena?.alt || `Arena of ${worldNames[mission.world]}`)}" loading="lazy" decoding="async"><div class="j-scene-caption"><span class="${mission.world}-ink">${worldNames[mission.world]}</span><h4>${escape(arena?.name || mission.arenaId)}</h4><p>Your guide: <button type="button" data-profile="${global.ArenaExpansion?.characters.find(item => item.name === mission.mentor)?.id || ""}">${escape(mission.mentor)}</button></p></div></div>
        <div class="j-content"><p class="j-kicker">STEP ${String(state.current + 1).padStart(2, "0")} · ${escape(mission.virtue.toUpperCase())}</p><h3 id="j-mission-title" tabindex="-1">${escape(mission.title)}</h3><p class="j-story">${escape(mission.story)}</p>
          <form class="j-form" id="j-answer-form"><fieldset${completed ? " disabled" : ""}><legend>${escape(mission.question)}</legend><div class="j-choices">${mission.choices.map((choice, index) => `<label class="j-choice"><input type="radio" name="j-answer" value="${choice.id}"${(completed ? mission.correctId : selectedChoice) === choice.id ? " checked" : ""}><span class="j-choice-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span>${escape(choice.text)}</span></label>`).join("")}</div></fieldset>
          ${completed ? "" : `<div class="j-answer-actions"><button class="button small" type="submit">Confirm choice</button><button class="j-text-button" type="button" data-j-action="hint" aria-expanded="${hintVisible}" aria-controls="j-hint-text">${hintVisible ? "Hide hint" : "I need a hint"}</button></div>`}</form>
          <p class="j-hint" id="j-hint-text" tabindex="-1"${hintVisible && !completed ? "" : " hidden"}><strong>Hint.</strong> ${escape(mission.hint)}</p>
          <div id="j-feedback" class="j-feedback${renderedFeedback ? ` j-feedback-${renderedFeedback.type}` : ""}" role="status" aria-live="polite" aria-atomic="true" tabindex="-1">${renderedFeedback ? `<strong>${escape(renderedFeedback.title)}</strong><p>${escape(renderedFeedback.text)}</p>` : ""}</div>
          ${completed && state.current < missions.length - 1 ? `<button type="button" class="button small j-next" data-j-action="next">Next step</button>` : ""}
        </div>
      </article>
      <div class="j-footer"><p class="j-storage">${storageAvailable ? "Progress saved in this browser. It is not synced across devices." : "Your browser did not allow saving. You can continue here; progress will be lost on reload."}</p>${confirmingReset ? `<div class="j-reset-confirm" role="group" aria-label="Confirm restarting the journey"><p>Erase progress on all six steps?</p><button type="button" class="j-text-button" data-j-action="reset-cancel">Continue the journey</button><button type="button" class="j-text-button j-reset-yes" data-j-action="reset-confirm">Yes, start over</button></div>` : `<button class="j-text-button" type="button" data-j-action="reset">Restart the path</button>`}</div>`;
    if (focusTarget) root.querySelector(focusTarget)?.focus({ preventScroll: focusTarget !== "#j-mission-title" && focusTarget !== "#j-badge-title" });
  }

  function goTo(index) {
    state = selectMission(state, index);
    selectedChoice = "";
    feedback = null;
    hintVisible = false;
    confirmingReset = false;
    persist();
    render("#j-mission-title");
  }

  root.addEventListener("change", event => {
    if (event.target.matches('input[name="j-answer"]')) selectedChoice = event.target.value;
  });

  root.addEventListener("submit", event => {
    if (event.target.id !== "j-answer-form") return;
    event.preventDefault();
    if (!selectedChoice) {
      feedback = { type: "info", title: "Choose an answer", text: "Mark the answer that makes sense to you and confirm. You can check the hint whenever you like." };
      render("#j-feedback");
      return;
    }
    const result = answer(state, missions[state.current].id, selectedChoice);
    if (result.status === "invalid" || result.status === "already-complete") return;
    state = result.state;
    feedback = { type: result.correct ? "success" : "retry", title: result.correct ? "Step complete" : "Let's look once more", text: result.feedback };
    persist();
    render(result.correct && state.completed.length === missions.length ? "#j-badge-title" : "#j-feedback");
  });

  root.addEventListener("click", event => {
    const button = event.target.closest("[data-j-action]");
    if (!button || !root.contains(button)) return;
    switch (button.dataset.jAction) {
      case "stage": goTo(Number(button.dataset.jIndex)); break;
      case "next": goTo(state.current + 1); break;
      case "hint": hintVisible = !hintVisible; render(hintVisible ? "#j-hint-text" : '[data-j-action="hint"]'); break;
      case "reset": confirmingReset = true; render('[data-j-action="reset-cancel"]'); break;
      case "reset-cancel": confirmingReset = false; render('[data-j-action="reset"]'); break;
      case "reset-confirm": state = newState(); goTo(0); break;
    }
  });
  render();
})(globalThis);
