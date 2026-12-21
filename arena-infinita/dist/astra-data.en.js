"use strict";
(function () {
  const lore = globalThis.ArenaLore;
  const { characters, arenas } = globalThis.ArenaExpansion;
  const additions = [
    ["icaro", "The cloth map", "Ícaro Senda studies a map spread on the stone parapet, above the tracks in the mountains of Hélion.", "Ícaro folds the cloth until two curves line up. From above, the shortest trail looks obvious. Down below, he still has to find out where the ground gives way."],
    ["ravi", "The missing sound", "Ravi Sílex, silver-haired, listens to a bronze disc in a workshop, with a notebook open.", "With each turn, a note disappears. Ravi marks the interval in the notebook and recognizes the exact moment the next rune will light up."],
    ["ezra", "Orbits in the palm of the hand", "Ezra Nox adjusts a bronze armillary sphere with a small blue planet in front of the Rings of Órion.", "In the navigation workshop, Ezra tilts the miniature planet. A small difference in angle explains why the team was losing time on the final lap."],
    ["daron", "Waiting on the bridge", "Dáron Vale holds the bronze baton at the entrance of a bridge between waterfalls.", "The roar of the falls drowns out his teammates' voices. Dáron waits for the agreed signal to start the baton handoff."],
    ["cael", "The cartography of water", "Cael Oris checks an instrument of rings and green light among the bridges and waterfalls of Lúmina.", "The water reflects a passage that has already closed. Cael corrects the map by the movement of the rings and makes room for the next crossing."],
    ["teo", "Three signals at dawn", "Téo Áster wears an ivory suit and a bracelet with three blue lights on the parapet of Aurora Station at sunrise.", "One light marks the start, another confirms the handoff. Téo waits for the third, which only appears when the last teammate is in position."],
    ["lina", "Tide signal", "Lina Maré raises her arm with a red band beside the waves and stone arches of the coast.", "The mist covers the track for a second. The red band on Lina's wrist is still visible on the other side of the arch. Time to speed up."],
    ["yuna", "Between the leaf and the portal", "Yuna Lume watches a glowing thread linking a drop on a leaf to the portal of a night garden.", "When the wind stops, a drop trembles. Yuna follows the light to the portal and warns the group before the crossing changes direction."],
    ["sora", "The core and the aurora", "Sora Quiral aligns a core of light between two bronze domes under a green aurora.", "In the coldest orbit, Sora brings her hands closer until the light steadies. For an instant, the core's pulse follows the aurora's."]
  ];
  const covers = [
    { id:"astra", name:"Astra Circuit", world:null, kind:"capas", fresh:true, image:"../../../arena-infinita/dist/assets/astra.webp",
      alt:"Íria Vésper, Maia Brasa and Nara Vega under a bronze arch and a star with a golden trail.",
      description:"The three delegations meet before the first event. From the stands, Íria, Maia and Nara watch Astra's trail streak across the stadium sky." },
    { id:"hero", name:"The meeting of the three worlds", world:null, kind:"capas", image:"../../../arena-infinita/dist/assets/hero.webp",
      alt:"A basalt and bronze arena suspended between mountains, emerald portals and a planet on the horizon.",
      description:"On the first cover of the Infinite Arena, the mountains of Terra, the portals of Arcana and the rings of Cosmos share the same horizon." }
  ];
  for (const athlete of characters) {
    lore.profiles[athlete.id].portraitId = athlete.id.split("-")[0] + "-retrato";
  }
  const portraits = additions.map(([key, title, alt, description]) => {
    const athlete = characters.find(c => c.id.startsWith(key + "-"));
    const id = lore.profiles[athlete.id].portraitId;
    return {id, name:`${athlete.name} · ${title}`, world:athlete.world, image:`../../../arena-infinita/dist/assets/${id}.webp`,
      kind:"atletas", fresh:true, alt, description};
  });
  const legacy = lore.artworks.map(art => ({...art, kind:art.id.endsWith("-retrato") ? "atletas" : "lugares"}));
  lore.artworks = [covers[0], ...portraits, ...legacy.filter(art => art.kind === "atletas"),
    ...arenas.map(arena => ({...arena, kind:"arenas"})), ...legacy.filter(art => art.kind === "lugares"), covers[1]];
})();
