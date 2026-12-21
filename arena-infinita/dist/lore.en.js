"use strict";
(function () {
  const lore = globalThis.ArenaLore;
  const expansion = globalThis.ArenaExpansion;
  if (!lore || !expansion) return;
  const worldNames = {terra:"Terra", arcana:"Arcana", cosmos:"Cosmos"};
  const statNames = {agility:"Agility", strategy:"Strategy", control:"Control", teamwork:"Cooperation"};
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const artById = id => lore.artworks.find(art => art.id === id);
  const image = (art, sizes = "(max-width: 760px) calc(100vw - 40px), 620px") => `<img src="${esc(art.image)}" srcset="${esc(art.image.replace('.webp','-small.webp'))} ${art.id === 'hero' ? 960 : 800}w, ${esc(art.image)} 1600w" sizes="${sizes}" alt="${esc(art.alt)}" width="1600" height="900" loading="lazy" decoding="async">`;

  function renderAtlas(worldId) {
    const world = lore.worlds.find(item => item.id === worldId);
    if (!world) return;
    const arenas = expansion.arenas.filter(arena => arena.world === worldId);
    document.getElementById("atlas-content").innerHTML = `<article class="atlas-world" data-world-theme="${esc(world.id)}" aria-labelledby="atlas-world-title">
      <div class="atlas-panorama">${image(world.landmark,"(max-width: 760px) calc(100vw - 40px), 1280px")}<div class="atlas-panorama-shade"></div><div class="atlas-panorama-copy"><p class="eyebrow">${esc(world.name)} · ${esc(world.title)}</p><h3 id="atlas-world-title">${esc(world.capital)}</h3></div><button type="button" data-art="${esc(world.landmark.id)}" class="atlas-expand">Enlarge landscape <span aria-hidden="true">⤢</span></button></div>
      <div class="atlas-story"><div class="atlas-intro"><p>${esc(world.intro)}</p><div class="atlas-principle"><span>THE PRINCIPLE OF THIS WORLD</span><p>${esc(world.principle)}</p></div></div><div class="atlas-facts"><section><h4>Territory & paths</h4><p>${esc(world.geography)}</p></section><section><h4>Culture & customs</h4><p>${esc(world.culture)}</p></section></div></div>
      <div class="atlas-school"><button class="lore-image-button" type="button" data-art="${esc(world.sanctuary.id)}" aria-label="Enlarge ${esc(world.sanctuary.name)}">${image(world.sanctuary)}</button><div class="atlas-school-copy"><p class="eyebrow">WHERE THE JOURNEY BEGINS</p><h4>${esc(world.institution.name)}</h4><p>${esc(world.institution.description)}</p><div class="atlas-arena-links"><span>Set up a contest in the arenas of ${esc(world.name)}</span>${arenas.map(arena => `<button class="text-link" type="button" data-compete="${esc(arena.id)}">${esc(arena.name)}</button>`).join("")}</div></div></div>
    </article>`;
    document.querySelectorAll("[data-atlas-world]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.atlasWorld === worldId)));
    document.getElementById("atlas-status").textContent = `Exploring ${world.name}`;
  }
  document.querySelectorAll("[data-atlas-world]").forEach(button => button.addEventListener("click", () => renderAtlas(button.dataset.atlasWorld)));
  document.querySelectorAll("[data-open-world]").forEach(link => link.addEventListener("click", () => renderAtlas(link.dataset.openWorld)));
  renderAtlas("terra");

  const galleryGrid = document.getElementById("gallery-grid");
  const galleryType = document.getElementById("gallery-type");
  const galleryReset = document.getElementById("gallery-reset");
  const galleryMore = document.getElementById("gallery-more");
  let selectedWorld = "todos";
  const pageSize = 6;
  function renderGallery(worldId) {
    selectedWorld = worldId;
    const type = galleryType.value;
    const url = new URL(location.href);
    const original = url.search;
    if (type === "todas") url.searchParams.delete("colecao");
    else url.searchParams.set("colecao", type);
    if (original !== url.search && /^https?:$/.test(url.protocol)) history.replaceState(null, "", url);
    const items = lore.artworks.filter(art =>
      (worldId === "todos" || art.world === worldId) &&
      (type === "todas" || (type === "novas" && art.fresh) || type === art.kind)
    );
    galleryGrid.innerHTML = items.map((art, index) => `<figure class="gallery-art" ${index >= pageSize && type !== "novas" ? "hidden" : ""}>
      <button class="lore-image-button" type="button" data-art="${esc(art.id)}" aria-label="Enlarge ${esc(art.name)}">
        ${image(art,"(max-width: 760px) calc(100vw - 40px), 420px")}
        <span class="gallery-expand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></span>
      </button><figcaption><span class="${esc(art.world || 'astra')}-ink">${worldNames[art.world] || "Three worlds"}</span><h3>${esc(art.name)}</h3></figcaption>
    </figure>`).join("");
    document.querySelectorAll("[data-gallery-world]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.galleryWorld === worldId)));
    galleryReset.hidden = worldId === "todos" && type === "todas";
    galleryMore.hidden = items.length <= pageSize;
    updateGalleryCount();
  }
  function updateGalleryCount() {
    const count = galleryGrid.childElementCount;
    const visible = galleryGrid.querySelectorAll("figure:not([hidden])").length;
    document.getElementById("gallery-status").textContent = count ?
      `${visible < count ? visible + " of " : ""}${count} ${count === 1 ? "illustration" : "illustrations"}${selectedWorld === "todos" ? "" : " of " + worldNames[selectedWorld]}` :
      "The covers bring the three worlds together. Choose All to see them.";
    galleryMore.hidden = visible === count;
  }
  galleryMore.addEventListener("click", () => {
    const next = [...galleryGrid.querySelectorAll("figure[hidden]")].slice(0, pageSize);
    for (const item of next) item.hidden = false;
    updateGalleryCount();
    next[0]?.querySelector("button").focus({preventScroll:true});
  });
  galleryType.addEventListener("change", () => renderGallery(selectedWorld));
  galleryReset.addEventListener("click", () => {
    galleryType.value = "todas";
    renderGallery("todos");
    document.querySelector('[data-gallery-world="todos"]').focus({preventScroll:true});
  });
  document.querySelectorAll("[data-gallery-world]").forEach(button => button.addEventListener("click", () => renderGallery(button.dataset.galleryWorld)));
  const requestedCollection = new URLSearchParams(location.search).get("colecao");
  if ([...galleryType.options].some(option => option.value === requestedCollection)) {
    galleryType.value = requestedCollection;
  }
  renderGallery("todos");

  document.getElementById("chronicles-list").innerHTML = lore.chapters.map(chapter => `<details class="chronicle" id="${esc(chapter.id)}"><summary><span class="chronicle-number" aria-hidden="true">${esc(String(chapter.number).padStart(2,"0"))}</span><span><span class="chronicle-title">${esc(chapter.title)}</span><span class="chronicle-subtitle">${esc(chapter.subtitle)}</span></span><span class="chronicle-sign" aria-hidden="true">+</span></summary><div class="chronicle-body">${chapter.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join("")}</div></details>`).join("");

  const profileDialog = document.getElementById("profile-dialog");
  let profileTrigger = null;
  function openProfile(id, trigger) {
    const character = expansion.characters.find(item => item.id === id);
    const profile = lore.profiles[id];
    if (!character || !profile) return;
    const arena = expansion.arenas.find(item => item.id === character.arena);
    const artwork = profile.portraitId ? artById(profile.portraitId) : arena;
    const partner = expansion.characters.find(item => item.id === profile.bond.characterId);
    if (!profileDialog.open) profileTrigger = trigger;
    document.getElementById("profile-world").textContent = `${worldNames[character.world]} · ${arena.name}`;
    const title = document.getElementById("profile-title");
    title.textContent = character.name;
    title.tabIndex = -1;
    document.getElementById("profile-role").textContent = character.role;
    document.getElementById("profile-content").innerHTML = `<figure class="profile-figure"><button class="lore-image-button" type="button" data-art="${esc(artwork.id)}" aria-label="Enlarge ${esc(artwork.name)}">${image(artwork,"(max-width: 760px) calc(100vw - 32px), 900px")}</button><figcaption>${profile.portraitId ? `Portrait of ${esc(character.name)}` : `Shared scene in ${esc(arena.name)}`}</figcaption></figure><div class="profile-body"><button class="button follow-cta" type="button" data-follow="${esc(character.id)}">Follow on the Circuit</button><blockquote class="profile-quote">“${esc(profile.motto)}”</blockquote><section class="profile-origin"><h3>Where they come from</h3><p>${esc(profile.origin)}</p></section><div class="profile-facts"><section><h3>Technique · ${esc(profile.technique.name)}</h3><p>${esc(profile.technique.description)}</p></section><section><h3>The personal challenge</h3><p>${esc(profile.challenge)}</p></section><section><h3>A bond that transforms</h3><p>${esc(profile.bond.text)}</p>${partner ? `<button type="button" class="text-link" data-profile="${esc(partner.id)}">Meet ${esc(partner.name)}</button>` : ""}</section><section><h3>The dream that drives them</h3><p>${esc(profile.ambition)}</p></section></div><section class="profile-attributes"><h3>How they compete</h3><dl>${Object.entries(character.stats).map(([key,value]) => `<div><dt>${statNames[key]}</dt><dd>${value}<span> / 100</span></dd></div>`).join("")}</dl><p>Fictional simulation attributes. 300 points in total per competitor.</p></section><button class="button outline" type="button" data-profile-arena="${esc(character.world)}">Explore the events of ${worldNames[character.world]}</button></div>`;
    if (!profileDialog.open) profileDialog.showModal();
    profileDialog.scrollTop = 0;
    document.body.classList.add("dialog-open");
    title.focus({preventScroll:true});
  }
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-profile]");
    if (trigger) openProfile(trigger.dataset.profile, trigger);
    const follow = event.target.closest("[data-follow]");
    if (follow) {
      profileDialog.close();
      document.dispatchEvent(new CustomEvent("astra:follow", {detail:{id:follow.dataset.follow}}));
      profileTrigger = document.getElementById("season-athlete");
      document.getElementById("circuito").scrollIntoView({block:"start"});
    }
    const arenaLink = event.target.closest("[data-profile-arena]");
    if (arenaLink) {
      const filterButton = document.querySelector(`[data-filter="${arenaLink.dataset.profileArena}"]`);
      profileTrigger = filterButton;
      profileDialog.close();
      document.getElementById("reset-filters")?.click();
      filterButton?.click();
      document.getElementById("arenas").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    }
  });
  document.querySelector(".profile-close").addEventListener("click", () => profileDialog.close());
  profileDialog.addEventListener("close", () => {
    document.body.classList.toggle("dialog-open", !!document.querySelector("dialog[open]"));
    if (profileTrigger?.isConnected) profileTrigger.focus({preventScroll:true});
  });
  profileDialog.addEventListener("click", event => {
    if (event.target !== profileDialog) return;
    const rect = profileDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) profileDialog.close();
  });
})();
