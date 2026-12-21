"use strict";

// Expansão autoral da Arena Infinita. Atributos ficcionais para a simulação.
globalThis.ArenaExpansion = {
  characters: [
    {
      id: "maia-brasa", name: "Maia Brasa", world: "terra",
      role: "Precision sprinter",
      bio: "Reads the track before speeding up. Turns jumps and changes of direction into short, firm, precise moves.",
      arena: "basalto",
      stats: { agility: 90, strategy: 66, control: 74, teamwork: 70 }
    },
    {
      id: "icaro-senda", name: "Ícaro Senda", world: "terra",
      role: "Route explorer",
      bio: "Finds passages between obstacles and adjusts every step. Prefers a well-executed route to a jump without direction.",
      arena: "basalto",
      stats: { agility: 86, strategy: 72, control: 82, teamwork: 60 }
    },
    {
      id: "daron-vale", name: "Dáron Vale", world: "terra",
      role: "Relay guardian",
      bio: "Holds the pace on the long stretches and prepares the next handoff. For him, the finish begins with care for his teammate.",
      arena: "horizonte",
      stats: { agility: 74, strategy: 68, control: 70, teamwork: 88 }
    },
    {
      id: "lina-mare", name: "Lina Maré", world: "terra",
      role: "Handoff coordinator",
      bio: "Senses the right moment to receive and pass the baton. Links different legs with communication and shared rhythm.",
      arena: "horizonte",
      stats: { agility: 78, strategy: 76, control: 62, teamwork: 84 }
    },
    {
      id: "iria-vesper", name: "Íria Vésper", world: "arcana",
      role: "Rune strategist",
      bio: "Observes relationships between symbols before choosing a sequence. A subtle clue often changes the whole move.",
      arena: "runas",
      stats: { agility: 60, strategy: 90, control: 82, teamwork: 68 }
    },
    {
      id: "ravi-silex", name: "Ravi Sílex", world: "arcana",
      role: "Pattern interpreter",
      bio: "Remembers the combinations already tried and recognizes what changed. Uses memory to find new answers to the riddles.",
      arena: "runas",
      stats: { agility: 64, strategy: 88, control: 72, teamwork: 76 }
    },
    {
      id: "cael-oris", name: "Cael Oris", world: "arcana",
      role: "Portal cartographer",
      bio: "Draws possible paths and compares each one with the clues. Moves forward when the sequence makes sense, even if it means going back.",
      arena: "portais",
      stats: { agility: 70, strategy: 84, control: 80, teamwork: 66 }
    },
    {
      id: "yuna-lume", name: "Yuna Lume", world: "arcana",
      role: "Crossing observer",
      bio: "Notices details of light, position and repetition in the passages. Her curiosity reveals connections that seemed hidden.",
      arena: "portais",
      stats: { agility: 80, strategy: 86, control: 74, teamwork: 60 }
    },
    {
      id: "nara-vega", name: "Nara Vega", world: "cosmos",
      role: "Precision pilot",
      bio: "Anticipates curves between the rings and corrects the trajectory with minimal moves. The best asset here is keeping control.",
      arena: "orion",
      stats: { agility: 78, strategy: 72, control: 90, teamwork: 60 }
    },
    {
      id: "ezra-nox", name: "Ezra Nox", world: "cosmos",
      role: "Orbital navigator",
      bio: "Studies the sequence of rings and finds room to maneuver. Combines planning and stability in the narrowest orbits.",
      arena: "orion",
      stats: { agility: 68, strategy: 80, control: 88, teamwork: 64 }
    },
    {
      id: "teo-aster", name: "Téo Áster", world: "cosmos",
      role: "Stellar coordinator",
      bio: "Organizes the order of the stations and follows each transfer. Seeks a network in which everyone has a part in the achievement.",
      arena: "aurora",
      stats: { agility: 66, strategy: 80, control: 68, teamwork: 86 }
    },
    {
      id: "sora-quiral", name: "Sora Quiral", world: "cosmos",
      role: "Core conductor",
      bio: "Synchronizes receiving and passing the glowing core. Her attention to her partners keeps the relay moving.",
      arena: "aurora",
      stats: { agility: 60, strategy: 78, control: 78, teamwork: 84 }
    }
  ],
  arenas: [
    {
      id: "basalto", name: "Basalt Stadium", world: "terra",
      sport: "circuito-impulso", image: "../../../arena-infinita/dist/assets/basalto.webp",
      alt: "Maia Brasa and Ícaro Senda in a stadium of dark stone and bronze, with a track and obstacles lit by the dawn.",
      description: "Stone tracks, jumping platforms and changes of direction. A monumental arena for combining drive, balance and precision.",
      focus: "agility"
    },
    {
      id: "horizonte", name: "Horizon Walkway", world: "terra",
      sport: "revezamento-horizonte", image: "../../../arena-infinita/dist/assets/horizonte.webp",
      alt: "Dáron Vale and Lina Maré coordinate the handoff of a bronze baton on an elevated track between stone structures.",
      description: "Walkways connect running stretches and exchange zones. The achievement depends on the rhythm each participant offers the next.",
      focus: "teamwork"
    },
    {
      id: "runas", name: "Circle of Runes", world: "arcana",
      sport: "duelo-runas", image: "../../../arena-infinita/dist/assets/runas.webp",
      alt: "Íria Vésper and Ravi Sílex watch glowing symbols in a circular arena of basalt, bronze and emerald light.",
      description: "Symbols light up on the floor of a circular amphitheater. Each round invites you to observe patterns and test a different combination.",
      focus: "strategy"
    },
    {
      id: "portais", name: "Sanctuary of Portals", world: "arcana",
      sport: "travessia-portais", image: "../../../arena-infinita/dist/assets/portais.webp",
      alt: "Cael Oris and Yuna Lume walk through a sanctuary of bridges and great bronze portals lit in green and gold.",
      description: "Suspended bridges link glowing passages. The clues reveal the sequence that can connect the start of the journey to the other side.",
      focus: "strategy"
    },
    {
      id: "orion", name: "Rings of Órion", world: "cosmos",
      sport: "slalom-orbital", image: "../../../arena-infinita/dist/assets/orion.webp",
      alt: "Nara Vega and Ezra Nox, in space suits, before a sequence of orbital rings with a planet in the background.",
      description: "Bronze and titanium arches draw a track in front of a planet. Anticipating each curve keeps the trajectory continuous.",
      focus: "control"
    },
    {
      id: "aurora", name: "Aurora Station", world: "cosmos",
      sport: "estafeta-estelar", image: "../../../arena-infinita/dist/assets/aurora.webp",
      alt: "Téo Áster and Sora Quiral transfer a glowing core at an orbital station, surrounded by platforms and blue light.",
      description: "Orbital platforms await the passage of a core of light. A coordinated sequence lights up the whole network of stations.",
      focus: "teamwork"
    }
  ]
};
