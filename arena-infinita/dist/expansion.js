"use strict";
(function () {
  const data = globalThis.ArenaExpansion;
  const worldNames = {terra:"Terra", arcana:"Arcana", cosmos:"Cosmos"};
  const characterGrid = document.getElementById("character-grid");
  const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

  function renderCharacters(world) {
    const athletes = data.characters.filter(character => character.world === world);
    characterGrid.dataset.delegation = world;
    characterGrid.innerHTML = athletes.map(character => {
      const id = globalThis.ArenaLore.profiles[character.id].portraitId;
      const art = globalThis.ArenaLore.artworks.find(item => item.id === id);
      return `<article class="athlete-card">
        <div class="athlete-image"><img src="${art.image}" srcset="${art.image.replace('.webp','-small.webp')} 800w, ${art.image} 1600w" sizes="(max-width: 900px) 48vw, 320px" alt="${escape(art.alt)}" width="1600" height="900" loading="lazy" decoding="async"></div>
        <div class="athlete-info"><h3><button type="button" data-profile="${character.id}" aria-label="Conhecer ${escape(character.name)}">${escape(character.name)}</button></h3>
          <p>${escape(character.role)}</p><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </div></article>`;
    }).join("");
    document.querySelectorAll("[data-character-world]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.characterWorld === world)));
    document.getElementById("character-count").textContent = `${athletes.length} representantes de ${worldNames[world]}`;
  }
  document.querySelectorAll("[data-character-world]").forEach(button => button.addEventListener("click", () => renderCharacters(button.dataset.characterWorld)));
  renderCharacters("terra");

  const artDialog = document.getElementById("art-dialog");
  let artTrigger = null;
  const collection = globalThis.ArenaLore.artworks;
  let artGroup = [], artIndex = 0;
  function showArt(step) {
    artIndex = (artIndex + step + artGroup.length) % artGroup.length;
    const art = artGroup[artIndex];
    document.getElementById("art-title").textContent = art.name;
    document.getElementById("art-world").textContent = art.world ? worldNames[art.world].toUpperCase() + " · ARENA INFINITA" : "TERRA · ARCANA · COSMOS";
    const img = document.getElementById("art-image");
    img.src = art.image;
    img.alt = art.alt;
    document.getElementById("art-caption").textContent = art.description;
    const download = document.getElementById("art-download");
    download.href = art.image;
    download.download = `arena-infinita-${art.id}.webp`;
    document.getElementById("art-position").textContent = `${artIndex+1} de ${artGroup.length}`;
    for (const id of ["art-previous","art-next"]) document.getElementById(id).disabled = artGroup.length < 2;
    artDialog.scrollTop = 0;
  }
  function openArt(id, trigger) {
    const art = collection.find(item => item.id === id);
    if (!art) return;
    artTrigger = trigger;
    if (trigger.closest("#gallery-grid")) {
      const ids = new Set([...document.querySelectorAll("#gallery-grid [data-art]")].map(node => node.dataset.art));
      artGroup = collection.filter(item => ids.has(item.id));
    } else if (art.id === "astra") {
      artGroup = collection;
    } else {
      artGroup = collection.filter(item => item.kind === art.kind);
    }
    artIndex = artGroup.indexOf(art);
    showArt(0);
    artDialog.showModal();
    document.body.classList.add("dialog-open");
  }
  document.getElementById("art-previous").addEventListener("click", () => showArt(-1));
  document.getElementById("art-next").addEventListener("click", () => showArt(1));
  artDialog.addEventListener("keydown", event => {
    if (!["ArrowLeft","ArrowRight"].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    showArt(event.key === "ArrowLeft" ? -1 : 1);
  });
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-art]");
    if (trigger) openArt(trigger.dataset.art, trigger);
    const compete = event.target.closest("[data-compete]");
    if (compete) {
      document.dispatchEvent(new CustomEvent("arena:select", {detail:{arenaId:compete.dataset.compete}}));
      document.getElementById("torneios").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
    }
  });
  document.querySelector(".art-close").addEventListener("click", () => artDialog.close());
  artDialog.addEventListener("close", () => {
    document.body.classList.toggle("dialog-open", !!document.querySelector("dialog[open]"));
    if (artTrigger && artTrigger.isConnected) artTrigger.focus({preventScroll:true});
  });
  artDialog.addEventListener("click", event => {
    if (event.target !== artDialog) return;
    const rect = artDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) artDialog.close();
  });

  const readingToggle = document.getElementById("reading-toggle");
  function setReadingMode(enabled, persist = false) {
    document.documentElement.classList.toggle("reading-mode", enabled);
    readingToggle.setAttribute("aria-pressed", String(enabled));
    readingToggle.setAttribute("aria-label", enabled ? "Desativar leitura ampliada" : "Ativar leitura ampliada");
    if (persist) { try { localStorage.setItem("arena-reading-v2", enabled ? "1" : "0"); } catch {} }
  }
  try { setReadingMode(localStorage.getItem("arena-reading-v2") === "1"); } catch {}
  readingToggle.addEventListener("click", () => setReadingMode(readingToggle.getAttribute("aria-pressed") !== "true", true));
})();
