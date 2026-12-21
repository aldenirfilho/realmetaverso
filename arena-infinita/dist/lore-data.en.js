"use strict";

// Crônicas da Convergência: expansão ficcional autoral da Arena Infinita.
// Os lugares e acontecimentos abaixo pertencem ao universo do projeto.
globalThis.ArenaLore = {
  worlds: [
    {
      id: "terra",
      name: "Terra",
      title: "The courage to take the first step",
      capital: "Acropolis of Hélion",
      intro: "Between basalt mountains and valleys of golden light, Terra built its cities around public tracks. Here, discipline means coming back, observing and trying again. Athletes wear red bands as a reminder of those who helped them start. In the Acropolis of Hélion, the way to the arena passes through workshops, gardens and training spaces open to all.",
      geography: "Terra brings together plateaus of dark stone, canyons crossed by walkways and a coast of slow tides. Hélion sits on a rise between these landscapes. Its ramps connect neighborhoods at different heights; the terrain inspires the running, balance and relay courses.",
      culture: "Before each event, participants thank someone on their team. Afterwards, they share a discovery from the course, even when they lose. The Spartan-inspired architecture uses few materials: basalt, bronze and cloth. The grandeur lies in the meeting spaces and in the attention given to training.",
      institution: {
        name: "School of the First Step",
        description: "A school of movement and cooperation. Beginners and veterans practice the same fundamentals at different paces. Every master also shows something they are still learning."
      },
      principle: "A small advance also deserves recognition.",
      landmark: {
        id: "helion", image: "../../../arena-infinita/dist/assets/helion.webp",
        name: "Acropolis of Hélion",
        alt: "A monumental city of basalt and bronze on mountains, with tracks, terraces and red banners in the light of dawn.",
        description: "Terra's capital opens its squares for training, living together and celebrating. The tracks follow the terrain and lead to the great stadium."
      },
      sanctuary: {
        id: "escola-impulso", image: "../../../arena-infinita/dist/assets/escola-impulso.webp",
        name: "School of the First Step",
        alt: "Training terraces of stone and bronze, with balance tracks, arches and golden light among mountains.",
        description: "The place where the journey begins: judge the distance, find your footing and try one move at a time."
      }
    },
    {
      id: "arcana",
      name: "Arcana",
      title: "Every question can open a path",
      capital: "City of Lúmina",
      intro: "Arcana flourishes among emerald canals, hanging gardens and arches that respond to sequences of light. Its magic is born from the relationship between symbols, attention and shared intention. No one knows every path. In the City of Lúmina, libraries keep correct maps beside abandoned attempts: each record helps explain why a passage opened, changed or stayed closed.",
      geography: "Islands of dark stone are scattered across a valley of glowing mist. Bridges and portals connect its neighborhoods, but each passage requires a known combination. Canals reflect the towers of Lúmina and help travelers recognize the fixed landmarks of a shifting landscape.",
      culture: "The inhabitants welcome a good question with the same respect they give an answer. Maps carry the names of everyone who helped correct them. In the squares, symbol games invite strangers to collaborate. Faith appears as trust in the encounter, together with observation and care.",
      institution: {
        name: "Library of Paths",
        description: "A living archive of routes, patterns and discoveries. Its readers note what they saw, what they suppose and what they still need to test. No hypothesis takes the place of certainty just for being beautiful."
      },
      principle: "Curiosity grows when it finds room to ask.",
      landmark: {
        id: "lumina", image: "../../../arena-infinita/dist/assets/lumina.webp",
        name: "City of Lúmina",
        alt: "A fantastic city among emerald canals and stone bridges, with towers, gardens and great lit bronze arches.",
        description: "Arcana's capital brings together bridges, gardens and portals. Each neighborhood holds a question its inhabitants keep investigating."
      },
      sanctuary: {
        id: "biblioteca-caminhos", image: "../../../arena-infinita/dist/assets/biblioteca-caminhos.webp",
        name: "Library of Paths",
        alt: "A monumental library of stone and bronze with galleries, books and glowing emerald-green patterns.",
        description: "Maps and records preserve discoveries and attempts. The library teaches how to tell an observed clue from a conclusion still being built."
      }
    },
    {
      id: "cosmos",
      name: "Cosmos",
      title: "Finding the rhythm among the stars",
      capital: "Port of Asterion",
      intro: "Cosmos is a network of habitats and orbital tracks around a blue planet. Its residents learned to plan movements over great distances and to value every message received. The Port of Asterion welcomes navigators, teams and travelers. Behind the panoramic windows, glowing trajectories remind everyone that arriving depends as much on your own control as on coordination with those waiting.",
      geography: "Stations connected by navigation routes form the neighborhoods of Cosmos. Asterion is where these journeys meet. Inner gardens and lookouts follow the planet's curved horizon; further on, sports rings and relay platforms trace courses in space.",
      culture: "A handoff only ends when the receiver confirms they are ready. This rule guides events, workshops and journeys. The inhabitants keep thank-you messages in small archives of light. In public ceremonies, they also celebrate the people who organized, guided and kept the gatherings possible.",
      institution: {
        name: "Observatory of the Tides",
        description: "A center for studying the planet's trajectories and cycles of light. Its navigators rehearse routes, compare forecasts and learn to adjust a course when the observation changes."
      },
      principle: "Control and cooperation sustain the same journey.",
      landmark: {
        id: "asterion", image: "../../../arena-infinita/dist/assets/asterion.webp",
        name: "Port of Asterion",
        alt: "A monumental orbital port in bronze, blue and cyan, with platforms, rings and a large blue planet on the horizon.",
        description: "The port gathers routes from the whole orbital network. Its docks receive teams from the three worlds for the Convergence season."
      },
      sanctuary: {
        id: "observatorio-mares", image: "../../../arena-infinita/dist/assets/observatorio-mares.webp",
        name: "Observatory of the Tides",
        alt: "A space observatory of bronze and glass facing a blue planet, with instruments and trajectories of cyan light.",
        description: "A place of study and contemplation. Here, pilots watch the horizon, rehearse maneuvers and listen to other navigators' stories."
      }
    }
  ],

  profiles: {
    "maia-brasa": {
      origin: "Maia grew up on the stairways of Hélion, going with her grandmother to deliver fabrics between the terraces. She learned to choose each foothold before running. At the School of the First Step, she discovered that her speed grew stronger when it came with a pause to observe.",
      technique: { name: "Ember Step", description: "Alternates short bursts and precise footholds to cross obstacles without losing direction." },
      challenge: "When excited, she starts the race in her head too early and misses part of the instructions. Her current training begins with three moments of observation before moving.",
      bond: { characterId: "icaro-senda", text: "Ícaro reveals routes Maia has not yet noticed. She helps him turn a good plan into movement. The friendship was born from training sessions where they swapped specialties." },
      ambition: "Create beginner courses in the outlying neighborhoods of Hélion, so more people discover the joy of movement close to home.",
      motto: "My next step begins with what I observe.",
      portraitId: "maia-retrato"
    },
    "icaro-senda": {
      origin: "The son of walkway restorers, Ícaro learned to study the ground before crossing it. He drew shortcuts on scraps of cloth and tested each one in training. He arrived at the Basalt Stadium with a notebook full of routes and the willingness to correct any of them.",
      technique: { name: "Line of Support", description: "Identifies a stable sequence of contact points and adapts the route to the next obstacle." },
      challenge: "He may keep comparing paths when he already has enough information to choose. He practices simple decisions, followed by adjustments during execution.",
      bond: { characterId: "cael-oris", text: "Cael shares his passion for maps. The two discovered that a useful route also has to explain where someone might get confused." },
      ambition: "Build an atlas of routes with alternatives for different styles of participation, starting with the arenas that connect Terra and Arcana.",
      motto: "A good path leaves room to learn.",
      portraitId: null
    },
    "daron-vale": {
      origin: "Dáron came from the valleys where long walkways connect communities. From an early age he joined teams that carried supplies in stages. He learned to offer a steady pace to whoever came next. In the arena, he found a way to celebrate this shared work without erasing the differences between runners.",
      technique: { name: "Stone Rhythm", description: "Keeps a predictable cadence and announces his approach to prepare a steady baton handoff." },
      challenge: "He tends to take on more legs than he needs to. He is learning to ask for support and to trust that someone else can hold the pace in a different way.",
      bond: { characterId: "lina-mare", text: "Lina notices when Dáron speeds up to make up for someone. She reminds him to talk with the team before carrying the event alone." },
      ambition: "Organize meetings between beginner and experienced teams, where the quality of communication gets as much attention as the finish line.",
      motto: "Arriving together begins long before the end.",
      portraitId: null
    },
    "lina-mare": {
      origin: "Lina grew up near Terra's coast, among bridges that changed appearance with the light and the tide. At local festivals, she coordinated small relays. Her attention to her teammates' gestures caught the eye of the School of the First Step, which invited her to develop new kinds of handoff.",
      technique: { name: "Tide Window", description: "Combines a clear signal and a small speed adjustment to align the one passing and the one receiving the baton." },
      challenge: "Sometimes she tries to predict all of her partners' gestures. She practices asking what they need and waiting for confirmation before deciding for them.",
      bond: { characterId: "sora-quiral", text: "Sora recognized in the baton handoff the same attention the stellar core requires. The two created a simple vocabulary of signals for training between worlds." },
      ambition: "Turn the shared signals into cooperation games for visitors who arrive at the arena without knowing Terra's language or customs.",
      motto: "The handoff happens between two kinds of attention.",
      portraitId: null
    },
    "iria-vesper": {
      origin: "Íria started at the Library of Paths reorganizing maps that seemed contradictory, and noticed that some recorded different times and conditions. Since then, Íria asks about the context of every symbol. In the Circle of Runes, the strength comes from observing relationships before choosing a combination.",
      technique: { name: "Reading the Interval", description: "Compares the position of the symbols and the spaces between them to discover the rule of a sequence." },
      challenge: "On finding an elegant hypothesis, Íria may cling to it. The habit kept is to look for a clue that could show the first interpretation was wrong.",
      bond: { characterId: "ravi-silex", text: "Ravi keeps the details of earlier attempts. Íria organizes the relationships between them. Together, they turn scattered notes into questions that can be tested." },
      ambition: "Open a room for questions in the library, where no one needs to know the language of runes to start investigating a mystery.",
      motto: "The right question also brings light.",
      portraitId: "iria-retrato"
    },
    "ravi-silex": {
      origin: "Ravi learned the first patterns by listening to the artisans of Lúmina tap rhythms on bronze pieces. At the library, he began recording the variations of these sounds. His notebook gathers drawings, sequences and small corrections that others would have forgotten after a failed attempt.",
      technique: { name: "Sílex Echo", description: "Recalls earlier combinations, identifies the element that changed and narrows the options for the next move." },
      challenge: "Remembering an old solution can lead him to apply it too soon. His challenge is to check what stays the same and what calls for a new answer.",
      bond: { characterId: "ezra-nox", text: "Ezra brought records of orbital trajectories. Ravi recognized familiar sequences, but learned from him that a visual resemblance does not guarantee the same rule." },
      ambition: "Create an accessible archive of annotated attempts, showing how each adjustment helps build knowledge shared among the three worlds.",
      motto: "Even a failed attempt leaves a clue.",
      portraitId: null
    },
    "cael-oris": {
      origin: "Cael grew up among the hanging neighborhoods of Arcana. He liked to accompany visitors and hear where they had gotten lost. His first maps were born from those conversations. On entering the Sanctuary of Portals, he decided to record both the glowing connections and the points where directions needed to be clearer.",
      technique: { name: "Return Trace", description: "Keeps a reference landmark on every crossing, making it possible to check the sequence and revise a choice." },
      challenge: "His wish to anticipate every route can make the map hard to read. He is learning to highlight the necessary path first and reveal the details little by little.",
      bond: { characterId: "yuna-lume", text: "Yuna notices changes that Cael's maps have not yet recorded. He turns her discoveries into directions other travelers can follow." },
      ambition: "Finish a welcome map of the Convergence, with short routes, visual landmarks and useful explanations for anyone visiting another world for the first time.",
      motto: "A route is only complete when someone can use it.",
      portraitId: null
    },
    "yuna-lume": {
      origin: "Yuna helped tend the gardens near the portals of Lúmina. There she noticed small changes in brightness before each opening. She began comparing these observations with the library's records. Curiosity led her to the tournaments, where she tests her perceptions against new sequences.",
      technique: { name: "Lume Thread", description: "Follows differences in color, position and repetition to find the clue that connects two passages." },
      challenge: "The most beautiful detail can catch her eye without being the most relevant. She practices describing the challenge's rule before following a new clue.",
      bond: { characterId: "maia-brasa", text: "Maia taught Yuna to look at the footing before the jump. Yuna showed Maia how a short pause can reveal something speed hides." },
      ambition: "Create discovery gardens around the arena, with small visual questions that can be explored together and without hurry.",
      motto: "Some paths appear when we pay attention.",
      portraitId: null
    },
    "nara-vega": {
      origin: "Nara grew up on the lookouts of Asterion, watching teams pass through the training rings. She started as an apprentice at the Observatory of the Tides, comparing planned and actual trajectories. She discovered that a small adjustment made in time kept more options open than a big correction at the last moment.",
      technique: { name: "Vega Curve", description: "Anticipates the next ring and adjusts direction gradually to keep a continuous trajectory." },
      challenge: "Faced with an unknown route, she tends to want to control every detail. Her training includes listening to the navigator and leaving room to adapt the plan.",
      bond: { characterId: "ezra-nox", text: "Ezra compares the possible paths; Nara senses the moment to correct the movement. The pair works to turn long observations into short, clear signals." },
      ambition: "Create a welcome circuit in Asterion, so visitors from the other worlds can try orbital navigation in understandable stages.",
      motto: "The next curve begins before the next ring.",
      portraitId: "nara-retrato"
    },
    "ezra-nox": {
      origin: "Ezra organized travel records at the Port of Asterion. He noticed that similar maps could hide very different rhythms. While studying navigation, he began combining drawing and timing. In the Rings of Órion, he competes with the attention of someone preparing a good question for the next stretch.",
      technique: { name: "Orbit Window", description: "Compares the sequence of rings and identifies the moment to start a change of direction without squeezing the next stretch." },
      challenge: "When explaining a plan, he may offer too many details at once. He is learning to separate the immediate decision from information that will only be useful later.",
      bond: { characterId: "iria-vesper", text: "Íria helps him form clearer hypotheses. Ezra shows her how recording the order of events changes the interpretation of a pattern." },
      ambition: "Build an annotated atlas of sports routes, in which each path includes the questions asked and the adjustments discovered by different teams.",
      motto: "Planning is making room for the next choice.",
      portraitId: null
    },
    "teo-aster": {
      origin: "Téo followed the distribution of materials between the stations of Cosmos. He liked finding out where a delivery had stopped and who needed information. He brought that attention to Aurora Station, where each leg of the relay depends on a person ready to receive the core of light.",
      technique: { name: "Constellation of Handoffs", description: "Organizes the order of the legs, confirms who is responsible and keeps every participant informed about the next transfer." },
      challenge: "He can turn the wish to help into too many instructions. He tries to agree on a few signals with the team and trust the decisions of whoever is running the leg.",
      bond: { characterId: "daron-vale", text: "Dáron understands the importance of keeping the pace for the next person. Téo helps him share responsibilities; Dáron reminds him to listen to each participant's experience." },
      ambition: "Organize a meeting relay in which teams from the three worlds practice together before competing and record what they learned from one another.",
      motto: "The network lights up when each person finds their place.",
      portraitId: null
    },
    "sora-quiral": {
      origin: "Sora learned to work with transfer mechanisms in the workshops of Asterion. She liked the moment when two parts lined up effortlessly. At Aurora Station, she found a human version of that meeting: watching her partner, adjusting the rhythm and recognizing the moment to hand over the core.",
      technique: { name: "Aurora Meeting", description: "Aligns position and rhythm, receives the partner's confirmation and completes the core transfer in one continuous movement." },
      challenge: "For fear of interrupting the flow, she sometimes waits too long to ask for a pause. She practices clear signals to warn when she needs to reorganize the handoff.",
      bond: { characterId: "lina-mare", text: "Lina shares her attention to the moment of exchange. The two bring the techniques of Terra and Cosmos together and remind the team that receiving is also an action." },
      ambition: "Create open cooperation workshops, using simple handoff games to bring in visitors who do not yet know the events of the Infinite Arena.",
      motto: "Receiving well also moves the journey forward.",
      portraitId: null
    }
  },

  chapters: [
    {
      id: "caminhos-separados", number: "01",
      title: "When the paths were still separate",
      subtitle: "Three worlds were learning the same thing in different ways.",
      paragraphs: [
        "In Hélion, Maia kept repeating a jump that seemed simple. The problem came at the landing: too much speed and too little room for the next step. Ícaro drew a line on the stone and asked her to look beyond the obstacle. No record was announced in that session. Even so, the two went home with a discovery they would not have made alone.",
        "In Lúmina, Íria found two maps that described the same bridge in different ways. Ravi searched the earlier records. A forgotten note revealed that the authors had observed the passage at different times. The library gained a new explanation and kept both drawings. Next to them, someone wrote a question for whoever came later.",
        "Far away, Nara and Ezra compared a planned trajectory with the curve actually flown. The adjustment needed was small, but it changed the whole next stretch. Terra, Arcana and Cosmos did not yet share an arena. Even so, in all three landscapes, someone was beginning to realize that observing, experimenting and listening could transform the path. The Convergence would be born from that willingness before it had a name."
      ]
    },
    {
      id: "primeira-passagem", number: "02",
      title: "The first passage",
      subtitle: "The portal opened when the clues could be shared.",
      paragraphs: [
        "Yuna noticed an unusual glow in the reflection of a canal in Lúmina. The pattern repeated, but a part was missing. Cael recorded the sequence and left room on the map for what they did not yet understand. Around the same time, similar marks appeared on an arch in Hélion and on the instruments of the Observatory of the Tides. Each world held a fragment of the pattern.",
        "The first exchange was a sequence of light. Then came intervals, shapes and confirmation signals. Íria suggested that no one complete the pattern by intuition alone. Ezra organized the records; Ravi compared the repetitions. Maia and Nara helped test the rhythm required. When the three parts found the same order, the inside of the arch showed a square that belonged to none of the known maps.",
        "Cael crossed first, together with Yuna. On the other side, he found representatives of the other worlds waiting beside a circular stone. There was no voice to announce that place's destiny. They chose to begin with introductions, water and time to ask questions. The first passage stayed open because each team confirmed it was ready to receive the next."
      ]
    },
    {
      id: "pacto-convergencia", number: "03",
      title: "The Pact of the Convergence",
      subtitle: "Before the events came the agreements that would make the meeting possible.",
      paragraphs: [
        "The square between worlds soon received tracks, symbol tables and ring models. Each group wanted to show what it could do. The first experiences brought enthusiasm and confusion: a starting gesture in Terra looked like a request to wait in Cosmos. Lina proposed stopping the training and listening to those who had understood the situation differently. Sora confirmed that she also needed a clearer signal.",
        "Over several meetings, the teams wrote short agreements. Explain the rule before the event. Allow questions. Recognize the contribution of those who prepare the way. Review a decision when new information appears. Dáron asked that cooperation have a place among the achievements celebrated. Téo suggested recording the agreements in each arena, so no visitor would have to guess the customs of another world.",
        "The document was named the Pact of the Convergence. The trust that sustained it included room for doubt, care and repair. In gratitude, each delegation offered something to the square: stone for the paths, bronze for the arches and light to guide the passages. The Infinite Arena began to take shape, together with the responsibility of welcoming those still to come."
      ]
    },
    {
      id: "primeira-copa", number: "04",
      title: "The day the arena opened",
      subtitle: "The first Cup begins with twelve stories and many possibilities.",
      paragraphs: [
        "At the opening of the Cup of the Three Worlds, the stands noticed something unusual: the representatives came in alongside the people who had helped them train. There were masters, cartographers, artisans and teammates. Maia recognized the red cloth of her first band. Íria saw readers from the library carrying small notebooks. Nara found, among the lights of the port, the observatory's greeting signals.",
        "The six arenas offered different challenges. Basalt called for agility; Horizon, a well-coordinated handoff. Runes and Portals invited participants to compare clues. Órion demanded control of the trajectory, while Aurora depended on coordination between the legs. No single skill would solve everything. Before the first round, the participants walked through the spaces and could ask, observe and learn the rules they would face.",
        "This chapter ends with the opening of the gates. The Cup's result will be built in each simulation: the combination of the arena, the participants and the tournament code produces a contest of its own. The chronicles preserve the meeting that made the events possible. In the stands or on the track, every visitor receives the same invitation: discover a story, try a challenge and recognize who helped the journey move forward."
      ]
    }
  ],

  artworks: [
    { id: "helion", name: "Acropolis of Hélion", world: "terra", image: "../../../arena-infinita/dist/assets/helion.webp", alt: "A city of basalt and bronze among mountains, with terraces and red banners at dawn.", description: "Terra's capital weaves together tracks, squares and workshops. Its paths lead to the Basalt Stadium and the public training spaces." },
    { id: "escola-impulso", name: "School of the First Step", world: "terra", image: "../../../arena-infinita/dist/assets/escola-impulso.webp", alt: "Training terraces with stone tracks, bronze arches and golden light among mountains.", description: "At the school of Hélion, every fundamental can be practiced at different paces. Attention to movement begins before the start." },
    { id: "lumina", name: "City of Lúmina", world: "arcana", image: "../../../arena-infinita/dist/assets/lumina.webp", alt: "A fantastic city with emerald canals, stone bridges, gardens and lit bronze portals.", description: "Arcana's capital welcomes travelers and questions. Its portals connect neighborhoods that preserve discoveries, maps and shared stories." },
    { id: "biblioteca-caminhos", name: "Library of Paths", world: "arcana", image: "../../../arena-infinita/dist/assets/biblioteca-caminhos.webp", alt: "A monumental library with stone galleries, bronze details and symbols of emerald light.", description: "An archive of routes and attempts, where Íria and Ravi study patterns. Each record leaves room for a future observation." },
    { id: "asterion", name: "Port of Asterion", world: "cosmos", image: "../../../arena-infinita/dist/assets/asterion.webp", alt: "A space port with bronze platforms, cyan light and a large blue planet on the horizon.", description: "The meeting point of the orbital network of Cosmos receives teams and visitors. From here the paths lead to Órion and Aurora." },
    { id: "observatorio-mares", name: "Observatory of the Tides", world: "cosmos", image: "../../../arena-infinita/dist/assets/observatorio-mares.webp", alt: "A bronze and glass observatory facing a blue planet, with instruments and glowing trajectories.", description: "Navigators compare forecasts and observations at this study center. The horizon invites you to plan the next curve and contemplate the journey." },
    { id: "maia-retrato", name: "Maia Brasa · The first burst", world: "terra", image: "../../../arena-infinita/dist/assets/maia-retrato.webp", alt: "Maia Brasa, an adult Black athlete with tied-back braids, a red band and a red sports outfit, in a setting of stone and bronze.", description: "The sprinter from Hélion combines courage and attention to footing. Her story begins on the city's stairways and continues with every training session at the Basalt Stadium." },
    { id: "iria-retrato", name: "Íria Vésper · The question that brings light", world: "arcana", image: "../../../arena-infinita/dist/assets/iria-retrato.webp", alt: "Íria Vésper, an adult woman with brown skin and short curly hair, in an emerald cloak among glowing symbols and bronze structures.", description: "The strategist from Arcana observes the space between the symbols. Each clue can change her hypothesis and open a more interesting question." },
    { id: "nara-retrato", name: "Nara Vega · Before the next curve", world: "cosmos", image: "../../../arena-infinita/dist/assets/nara-retrato.webp", alt: "Nara Vega, an adult woman with brown skin and short black hair, in a blue and cyan space suit before orbital structures.", description: "The pilot from Cosmos anticipates the course and adjusts the trajectory with precision. Her gaze follows the next ring without losing her connection to the team." }
  ]
};
