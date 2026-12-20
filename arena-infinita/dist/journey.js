"use strict";

(function (global) {
  const VERSION = 1;
  const STORAGE_KEY = "arena-journey-v1";
  const missions = [
    {
      id: "passo-basalto", arenaId: "basalto", world: "terra", mentor: "Maia Brasa",
      title: "O ritmo de Basalto", virtue: "Observação",
      story: "Maia prepara sua primeira passagem pela pista. Antes de ganhar velocidade, ela convida você a observar a ordem dos obstáculos.",
      question: "O circuito repete sempre esta ordem: salto, curva, equilíbrio. Depois de salto, curva, equilíbrio, salto, qual movimento vem agora?",
      choices: [
        { id: "a", text: "Outro salto", feedback: "O salto já iniciou um novo ciclo. Observe o que vem imediatamente depois dele na ordem apresentada." },
        { id: "b", text: "Uma curva", feedback: "A sequência recomeça a cada três movimentos. Depois do novo salto, vem a curva. Observar o ritmo ajuda Maia a preparar o próximo apoio." },
        { id: "c", text: "Equilíbrio", feedback: "O equilíbrio encerra cada ciclo, mas ainda falta um movimento entre o salto e ele." }
      ], correctId: "b", hint: "Separe a pista em grupos de três: salto → curva → equilíbrio. O último salto abre outro grupo."
    },
    {
      id: "troca-horizonte", arenaId: "horizonte", world: "terra", mentor: "Lina Maré",
      title: "Uma passagem em comum", virtue: "Cooperação",
      story: "Lina e Dáron treinam a troca de um bastão. Os dois precisam estar na zona de passagem no mesmo instante.",
      question: "Lina permanece na zona dos segundos 8 a 12. Dáron permanece dos segundos 10 a 14. Em qual destes instantes os dois estão na zona?",
      choices: [
        { id: "a", text: "No segundo 9", feedback: "Nesse instante Lina já está na zona, mas Dáron só chega no segundo 10." },
        { id: "b", text: "No segundo 13", feedback: "Dáron ainda está na zona, mas Lina sai no segundo 12." },
        { id: "c", text: "No segundo 11", feedback: "O segundo 11 pertence aos dois intervalos. A troca funciona quando o tempo de um encontra o tempo do outro." }
      ], correctId: "c", hint: "Procure um número que esteja, ao mesmo tempo, entre 8 e 12 e entre 10 e 14. Não há cronômetro para responder."
    },
    {
      id: "memoria-runas", arenaId: "runas", world: "arcana", mentor: "Íria Vésper",
      title: "A runa que falta", virtue: "Memória",
      story: "Íria revela uma regra simples do Círculo: cada trio precisa conter exatamente um Sol, uma Lua e uma Estrela.",
      question: "Neste trio, a primeira runa é a Lua e a segunda é a Estrela. Qual runa completa a regra?",
      choices: [
        { id: "a", text: "Sol", feedback: "Lua e Estrela já estão presentes. O Sol completa o trio sem repetir nenhum símbolo. A regra vale mais que o brilho da primeira impressão." },
        { id: "b", text: "Lua", feedback: "A Lua já ocupa a primeira posição. Repeti-la deixaria um dos três símbolos de fora." },
        { id: "c", text: "Estrela", feedback: "A Estrela já ocupa a segunda posição. O trio precisa de três símbolos diferentes." }
      ], correctId: "a", hint: "Compare os três símbolos exigidos com os dois que já apareceram. Qual ainda está ausente?"
    },
    {
      id: "caminho-portais", arenaId: "portais", world: "arcana", mentor: "Cael Oris",
      title: "O caminho possível", virtue: "Lógica",
      story: "Cael abre seu mapa. O portal de Cobre leva ao Jardim. O Jardim leva à Torre. O portal de Prata leva ao Lago, que não possui saída.",
      question: "Partindo da entrada, qual percurso leva até a Torre? Use apenas as conexões descritas no mapa.",
      choices: [
        { id: "a", text: "Prata → Lago → Torre", feedback: "O Lago não possui saída neste mapa. Não há uma conexão dele até a Torre." },
        { id: "b", text: "Cobre → Jardim → Torre", feedback: "As duas conexões existem: Cobre leva ao Jardim, e o Jardim leva à Torre. Cada etapa confirma a próxima antes de atravessar." },
        { id: "c", text: "Cobre → Lago → Torre", feedback: "O portal de Cobre leva ao Jardim, e não ao Lago. Refaça o caminho a partir dessa primeira conexão." }
      ], correctId: "b", hint: "Comece pelo destino: a Torre só é alcançada a partir do Jardim. Qual portal chega ao Jardim?"
    },
    {
      id: "trajeto-orion", arenaId: "orion", world: "cosmos", mentor: "Nara Vega",
      title: "Uma correção precisa", virtue: "Controle",
      story: "Nara testa o painel de navegação. Nesta simulação, cada comando de esquerda diminui a posição em 1 e cada comando de direita aumenta a posição em 1.",
      question: "A nave está na posição 2. O centro do próximo anel está na posição 0. Qual sequência de dois comandos alinha a nave?",
      choices: [
        { id: "a", text: "Direita → direita", feedback: "Dois comandos de direita aumentariam a posição de 2 para 4. O anel está no sentido oposto." },
        { id: "b", text: "Esquerda → direita", feedback: "A esquerda levaria a nave a 1, e a direita a devolveria a 2. O deslocamento final seria zero." },
        { id: "c", text: "Esquerda → esquerda", feedback: "A primeira correção leva a nave de 2 para 1; a segunda, de 1 para 0. Duas ações pequenas alinham a trajetória." }
      ], correctId: "c", hint: "Para sair de 2 e chegar a 0, reduza a posição duas vezes. Aqui o painel segue apenas a regra informada, sem física adicional."
    },
    {
      id: "elo-aurora", arenaId: "aurora", world: "cosmos", mentor: "Sora Quiral",
      title: "O último elo", virtue: "Gratidão",
      story: "Sora coordena a rede de luz. A estação Azul está carregada. A estação Âmbar só pode receber da Azul; a estação Branca só pode receber da Âmbar.",
      question: "Qual sequência leva a energia da estação Azul até a Branca, respeitando as conexões da rede?",
      choices: [
        { id: "a", text: "Azul → Âmbar → Branca", feedback: "Cada estação recebe e depois oferece a energia à seguinte. A Branca se acende graças aos dois elos anteriores: a conquista guarda a contribuição de todos." },
        { id: "b", text: "Azul → Branca → Âmbar", feedback: "A Branca só pode receber da Âmbar. Não existe uma ligação direta entre Azul e Branca nesta rede." },
        { id: "c", text: "Âmbar → Azul → Branca", feedback: "A energia começa na Azul. Além disso, a Branca não recebe diretamente dela. Siga os dois elos descritos." }
      ], correctId: "a", hint: "A estação que tem energia é o ponto de partida. Pergunte quem pode receber dela e, depois, quem pode receber da próxima."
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
    const renderedFeedback = feedback || (completed ? { type: "success", title: "Etapa concluída", text: correctChoice.feedback } : null);

    root.innerHTML = `
      <div class="j-overview">
        <div><p class="j-progress-label" id="j-progress-label">${state.completed.length} de ${missions.length} etapas concluídas</p><p class="j-overview-note">Um passo de cada vez. Você pode tentar novamente e voltar às etapas já abertas.</p></div>
        <div class="j-progress" role="progressbar" aria-labelledby="j-progress-label" aria-valuemin="0" aria-valuemax="${missions.length}" aria-valuenow="${state.completed.length}"><span style="width:${state.completed.length / missions.length * 100}%"></span></div>
      </div>
      <nav class="j-stages" aria-label="Etapas da Trilha do Pacto">${missions.map((item, index) => {
        const done = state.completed.includes(item.id);
        const locked = index > state.completed.length;
        return `<button type="button" class="j-step${done ? " j-step-done" : ""}" data-j-action="stage" data-j-index="${index}"${index === state.current ? ' aria-current="step"' : ""}${locked ? " disabled" : ""} aria-label="Etapa ${index + 1}: ${escape(item.virtue)}. ${done ? "Concluída" : locked ? "Conclua a etapa anterior para abrir" : "Disponível"}"><span class="j-step-number" aria-hidden="true">${done ? "✓" : String(index + 1).padStart(2, "0")}</span><span>${escape(item.virtue)}</span></button>`;
      }).join("")}</nav>
      ${allComplete ? `<section class="j-completion" aria-labelledby="j-badge-title"><div class="j-badge" aria-hidden="true">✦</div><div><p class="j-kicker">TRILHA CONCLUÍDA</p><h3 id="j-badge-title" tabindex="-1">Guardião do Pacto</h3><p>Você atravessou as seis arenas e reuniu observação, cooperação, memória, lógica, controle e gratidão. Esta insígnia celebra sua jornada dentro do universo da Arena Infinita.</p><div class="j-completion-links"><a class="button small" href="#torneios">Disputar a Copa</a><a class="button small outline" href="#atlas">Voltar ao atlas</a></div></div></section>` : ""}
      <article class="j-mission" aria-labelledby="j-mission-title">
        <div class="j-illustration"><img src="assets/${mission.arenaId}.webp" srcset="assets/${mission.arenaId}-small.webp 800w, assets/${mission.arenaId}.webp 1600w" sizes="(max-width: 900px) calc(100vw - 40px), 550px" width="1600" height="900" alt="${escape(arena?.alt || `Arena de ${worldNames[mission.world]}`)}" loading="lazy" decoding="async"><div class="j-scene-caption"><span class="${mission.world}-ink">${worldNames[mission.world]}</span><h4>${escape(arena?.name || mission.arenaId)}</h4><p>Seu guia: <button type="button" data-profile="${global.ArenaExpansion?.characters.find(item => item.name === mission.mentor)?.id || ""}">${escape(mission.mentor)}</button></p></div></div>
        <div class="j-content"><p class="j-kicker">ETAPA ${String(state.current + 1).padStart(2, "0")} · ${escape(mission.virtue.toUpperCase())}</p><h3 id="j-mission-title" tabindex="-1">${escape(mission.title)}</h3><p class="j-story">${escape(mission.story)}</p>
          <form class="j-form" id="j-answer-form"><fieldset${completed ? " disabled" : ""}><legend>${escape(mission.question)}</legend><div class="j-choices">${mission.choices.map((choice, index) => `<label class="j-choice"><input type="radio" name="j-answer" value="${choice.id}"${(completed ? mission.correctId : selectedChoice) === choice.id ? " checked" : ""}><span class="j-choice-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span>${escape(choice.text)}</span></label>`).join("")}</div></fieldset>
          ${completed ? "" : `<div class="j-answer-actions"><button class="button small" type="submit">Confirmar escolha</button><button class="j-text-button" type="button" data-j-action="hint" aria-expanded="${hintVisible}" aria-controls="j-hint-text">${hintVisible ? "Ocultar dica" : "Preciso de uma dica"}</button></div>`}</form>
          <p class="j-hint" id="j-hint-text" tabindex="-1"${hintVisible && !completed ? "" : " hidden"}><strong>Dica.</strong> ${escape(mission.hint)}</p>
          <div id="j-feedback" class="j-feedback${renderedFeedback ? ` j-feedback-${renderedFeedback.type}` : ""}" role="status" aria-live="polite" aria-atomic="true" tabindex="-1">${renderedFeedback ? `<strong>${escape(renderedFeedback.title)}</strong><p>${escape(renderedFeedback.text)}</p>` : ""}</div>
          ${completed && state.current < missions.length - 1 ? `<button type="button" class="button small j-next" data-j-action="next">Próxima etapa</button>` : ""}
        </div>
      </article>
      <div class="j-footer"><p class="j-storage">${storageAvailable ? "Progresso salvo neste navegador. Não é sincronizado entre dispositivos." : "Seu navegador não permitiu salvar. Você pode continuar por aqui; o progresso será perdido ao recarregar."}</p>${confirmingReset ? `<div class="j-reset-confirm" role="group" aria-label="Confirmar reinício da jornada"><p>Apagar o progresso das seis etapas?</p><button type="button" class="j-text-button" data-j-action="reset-cancel">Continuar a jornada</button><button type="button" class="j-text-button j-reset-yes" data-j-action="reset-confirm">Sim, recomeçar</button></div>` : `<button class="j-text-button" type="button" data-j-action="reset">Recomeçar a trilha</button>`}</div>`;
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
      feedback = { type: "info", title: "Escolha uma alternativa", text: "Marque a resposta que faz sentido para você e confirme. Você pode consultar a dica quando quiser." };
      render("#j-feedback");
      return;
    }
    const result = answer(state, missions[state.current].id, selectedChoice);
    if (result.status === "invalid" || result.status === "already-complete") return;
    state = result.state;
    feedback = { type: result.correct ? "success" : "retry", title: result.correct ? "Etapa concluída" : "Vamos observar mais uma vez", text: result.feedback };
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
