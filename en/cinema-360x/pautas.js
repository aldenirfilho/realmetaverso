// CINEMA 360X · English local script workshop. Text only; render with textContent.
(() => {
  'use strict';

  // Each project supplies a question, a filmable experiment and a review step.
  const fichas = [
    [
      'paradoxos',
      "Inexorable Paradoxes",
      "en/paradoxos/",
      "Choices that seem obvious until a second explanation emerges.",
      "What if your first impression is wrong?",
      "Film a nearly empty glass. Widen the frame to reveal a full pitcher.",
      "The glass has not changed. Only now can we see what was left out. Let us revisit the first scene with that information.",
      "What detail would change your answer?",
      "Present two plausible hypotheses and explain what evidence could distinguish between them.",
    ],
    [
      'nexus',
      'NEXUS 360X',
      "en/nexus-360x/",
      "Artificial intelligence, vocational training and the future of work.",
      "Which part of the job would you delegate to AI?",
      "Divide the task among three cards: write, check, decide. Move only one to the machine's side.",
      "A machine can suggest a caption. Who recognizes irony, checks the names and takes responsibility for errors?",
      "Which decision needs someone accountable for it?",
      "Identify synthetic material and verify the origin of every claim. Avoid predicting employment trends based on one demonstration.",
    ],
    [
      'preservacao',
      "Conservation 360X",
      "en/preservacao-360x/",
      "The Caatinga and the Acaraú River through the eyes of people who observe and care for them.",
      "Is the silence of the river a clue?",
      "Draw a part of the Acaraú. Layer two recordings of your own, one made with the microphone muted.",
      "In one track, we hear only silence. Before saying that life has disappeared, let us check whether the equipment worked.",
      "How would you repeat this observation tomorrow?",
      "Distinguish the fictional Guardians' mission from a real environmental measurement. Verify date, location and method.",
    ],
    [
      'dignitas',
      'DIGNITAS 360X',
      "en/dignitas-360x/",
      "Who works behind the scenes and how benefits are distributed.",
      "Who made what we see on the screen?",
      "Turn the camera toward the crew. Show tools, hands and a handwritten credit list.",
      "The image lasts seconds. To make it, someone sets the lights, manages sound and chooses the cut. Who receives credit?",
      "Which profession was missing from the credits?",
      "Check roles with the people involved and identify cost estimates. Protect individual pay information.",
    ],
    [
      'libertas',
      'LIBERTAS 360X',
      "en/libertas-360x/",
      "Public budgets and choices that affect future generations.",
      "Who pays the bill the following year?",
      "Divide tokens between two paper envelopes, one for today and one for next year.",
      "In our example, we postponed part of the payment. Let us open the second envelope and calculate what is due, including interest.",
      "What would change if the term were longer?",
      "Check the assumptions in the simulator. Separate fictional examples, public debt and official budget data.",
    ],
    [
      'dinheiro',
      "Follow the Money 360X",
      "en/siga-o-dinheiro/",
      "Reading records, expenses and destinations of funds.",
      "What does a receipt actually prove?",
      "Create three fictional receipts without names. Cover the final destination line and show where the trail ends.",
      "This paper records a payment. To know what was delivered, we need another record, such as a receipt-of-delivery form.",
      "What document would you look for now?",
      "Distinguish a hypothesis, an investigation and a verified conclusion. Use anonymous examples and never imply guilt by association.",
    ],
    [
      'pocus',
      "Bedside POCUS",
      "en/pocus/",
      "Bedside ultrasound and critical interpretation of images.",
      "What can a single cross-section show?",
      "Cut two windows in a piece of card. Show the same object from different angles as a visual analogy.",
      "Each window shows part of the object. In ultrasound, the question guides which images are worth seeking.",
      "Which other angle would help you understand the image?",
      "Use simulation and medical review. Do not include patient data, individual diagnoses or treatment instructions.",
    ],
    [
      'honra',
      "Honor Above Power",
      "en/honra-acima-do-poder/",
      "Prestige, responsibility and respect in public decisions.",
      "Who takes responsibility for a mistake when everyone is watching?",
      "Stage two versions of a public correction. In the first, a caption disappears. In the second, the correction is prominently displayed.",
      "Imagine we made the error. Would the first person who saw the false information have an equal chance of seeing the correction?",
      "How would you get the correction to the same audience?",
      "Treat invented dilemmas as fiction. Do not attribute attitudes, statements or intentions to real people.",
    ],
    [
      'sobral',
      "Plan D · Sobral",
      'plano-d/sobral/',
      "Memories of the Acaraú, local culture and civic participation.",
      "How could we tell this story in Sobral?",
      "Mark a spot on a sketch of the city. Record the street noise and draw a guest's memory.",
      "Two people can remember the same square differently. Let us compare an account with a dated photograph.",
      "Which place in your neighborhood tells a similar story?",
      "Get permission to use testimony and archival material. Identify the date of the image and clearly label personal memories.",
    ],
    [
      'livros',
      "Seven Books of the Guardians",
      'sete-livros/',
      "Fiction, rules for living together and peaceful solutions.",
      "What rule would a Guardian choose?",
      "Stage a fictional assembly. Two guilds compete for a single paper bridge.",
      "In our fable, one guild built the bridge. The other needs to cross to carry water. Who should go first?",
      "Which rule would still seem fair if you changed sides?",
      "Label the scene as a studio creation. Distinguish the narrated hypothetical situation from the Seven Books canon.",
    ],
    [
      'tradicoes',
      "Table of Traditions",
      "en/tradicoes/",
      "Faith, listening and cooperation between people of different traditions.",
      "How can we listen to those who give the same word another meaning?",
      "Place two chairs side by side. Record voluntary interpretations of a word chosen together.",
      "Let us listen to two people explain what the word means to them. Each voice conveys personal experience.",
      "What act of care could these two people perform together?",
      "Respect differences between traditions. Separate personal testimonies, religious interpretations and scientific evidence.",
    ],
    [
      'patrimonio',
      "Living Heritage 360X",
      "en/patrimonio-vivo/",
      "Preserving places, stories and construction techniques.",
      "What is worth preserving when a place changes?",
      "Lay tracing paper over an authorized photograph of a facade. Mark what remains and what has changed.",
      "Imagine a renovation. According to the drawing, the facade looks the same. To discover what changed inside, we need another source.",
      "What would you document before building work began?",
      "Distinguish a visual proposal from work actually completed. Verify dates, archive credits and access authorization.",
    ],
  ];
  const projetos = fichas.map(([id, nome, caminho, resumo]) => ({ id, nome, caminho, resumo }));
  const porId = new Map(fichas.map((f) => [f[0], f]));

  // The first matching rule determines three editorial suggestions.
  // Both Portuguese and English search inputs are recognized.
  const recortes = [
    [
      /\b(ano novo|revei?llon|virada (do|de) ano|feliz 2027|metas (para |de )?2027|new year|new year.s eve|happy new year|new year.s resolutions)\b/,
      'sobral honra preservacao',
      "What do you want to find here next New Year?",
      "Frame a square shortly before the turn of the year. Hold a blank card in front of the camera.",
    ],
    [
      /\b(natal|natalina\w*|natalino\w*|papai noel|christmas|santa claus)\b/,
      'tradicoes sobral honra',
      "What Christmas memory belongs at an empty table?",
      "Place three family objects on a table. Ask someone to choose one and share its story.",
    ],
    [
      /\b(cuba|cnn brasil|jornalismo|noticias|noticiario|journalism|news)\b/,
      'paradoxos honra nexus',
      "How can we tell whether a news image is from today?",
      "Show an archival photo of your own. Reveal the date and place after hearing the audience's guess.",
    ],
    [
      /\b(harry potter|mundo bruxo|wizarding world)\b/,
      'livros honra paradoxos',
      "Who deserves to learn magic?",
      "In an original setting, show a fictional letter of admission to a Guardians school, leaving the signature blank.",
    ],
    [
      /\b(saiko|resenhas?|critica|review|reviews?|criticism)\b/,
      'paradoxos honra nexus',
      "Does an opinion change when we know the context?",
      "Record two short reviews of the same original scene, each using a different criterion.",
    ],
    [
      /\b(banheiristas|futebol de rua|street soccer|street football)\b/,
      'sobral dignitas honra',
      "What turns a casual soccer match into a show?",
      "Mark a goal with two pairs of sandals. Narrate a neighborhood penalty kick as if it were a final.",
    ],
    [
      /\b(roupa nova|felipe amorim|mc marks|pagode|serenata|violao|karaoke|musicas?|music|song[s]?|serenade|guitar)\b(?!.*\b(gospel|louvor|oracao|prayer|worship)\b)/,
      'dignitas sobral nexus',
      "How many people contribute to a chorus?",
      "Record a pencil beat, a clap and your own original melody. Mute one track at a time.",
    ],
    [
      /\b(caze ?tv|cazimiro|casimiro|sports broadcast)\b/,
      'nexus dignitas honra',
      "Who decides what goes into the replay?",
      "Build a paper broadcast booth. Alternate between two imaginary cameras.",
    ],
    [
      /\b(flamengo|santos fc|palmeiras|corinthians|torcida|classico|fans?|derby)\b|^santos$/,
      'paradoxos honra sobral',
      "Can two fans see the same play in the same way?",
      "Film a ball on the chalk line from opposite sides. Let the fans vote before showing the second angle.",
    ],
    [
      /\b(copa do mundo|copa 2026|mundial|brasileirao|campeonato brasileiro|serie a|futebol|esporte|nba|world cup|soccer|football|sports?)\b/,
      'dignitas paradoxos sobral',
      "Who makes the game possible before the whistle blows?",
      "Follow a ball from the field markings to the broadcast desk.",
    ],
    [
      /\b(eleic\w+|voto|urna|politica|candidato\w*|debate eleitoral|elections?|votes?|politics|candidates?|campaign)\b/,
      'honra libertas paradoxos',
      "How can we verify a campaign promise?",
      "Write a fictional proposal. Underline the goal, the cost and the missing date.",
    ],
    [
      /\b(ao vivo|live|transmissao|streaming|broadcast)\b/,
      'paradoxos nexus honra',
      "What was left outside the frame?",
      "Do a countdown. Reveal the backstage area hidden by the main camera.",
    ],
    [
      /\b(roblox|minecraft|construcao virtual|virtual construction)\b/,
      'livros patrimonio sobral',
      "How should we divide a city made of blocks?",
      "In an original block model, two people need to use the last available plot of land.",
    ],
    [
      /\b(gta ?(vi|6)|grand theft auto|gta)\b/,
      'patrimonio dignitas sobral',
      "Who builds a city that exists only on screen?",
      "Draw an imaginary avenue in layers of paper and add the sounds of a street corner.",
    ],
    [
      /\b(poppy playtime|terror|suspense|medo|horror|fear)\b/,
      'paradoxos livros nexus',
      "Can a closed door be frightening?",
      "Show the same door with a light original soundtrack and then with slow footsteps recorded by the studio.",
    ],
    [
      /\b(jazzghost|games?|jogos?|gameplay|videogame|playstation|nintendo|xbox|switch|video games?)\b/,
      'nexus dignitas livros',
      "What makes a game enjoyable to watch?",
      "Film a match on a board of your own design. Compare a segment with and without commentary.",
    ],
    [
      /\b(jujutsu kaisen|anime|manga|desenhos?|animacao|quadrinhos|hq|cartoons?|animation|comics?)\b/,
      'livros honra dignitas',
      "Can a hero win without fighting?",
      "Draw an original character facing a choice. Cover the final panel.",
    ],
    [
      /\b(emilly vick|mr ?beast|ishowspeed|influenciador\w*|criador\w*|youtuber\w*|shorts|viral|influencers?|creators?)\b/,
      'dignitas honra nexus',
      "Who else works on a one-minute video?",
      "Create a framing challenge using your own objects. Show the discarded attempts.",
    ],
    [
      /\b(gospel|oracao|religiao|espiritualidade|jesus|biblia|deus|fe|igreja|louvor|prayer|religion|spirituality|bible|god|faith|church|worship)\b/,
      'tradicoes honra sobral',
      "What story can one voice hold?",
      "Invite someone to describe a memory they associate with a sound, without reproducing lyrics.",
    ],
    [
      /\b(funk|mc|rap|hip hop|forro|sertanejo|samba)\b/,
      'sobral dignitas nexus',
      "How does a neighborhood develop a rhythm?",
      "Create an original beat using everyday street sounds and clapping.",
    ],
    [
      /\b(katseye|illit|shakira|michael jackson|k ?pop|coreografia|danca|choreography|dance)\b/,
      'dignitas nexus paradoxos',
      "How much work goes into eight steps?",
      "Create an original sequence of movements. Show rehearsal markings alongside the final shot.",
    ],
    [
      /\b(clipe|show|artista|cantor\w*|podcast|asmr|som|music video|artists?|singers?|sound)\b/,
      'dignitas nexus sobral',
      "What happens when we remove one layer of sound?",
      "Record voice, beats and ambient sounds in separate original tracks. Mute them one at a time.",
    ],
    [
      /\b(dublad\w*|dublagem|legenda\w*|dubbed|dubbing|subtitles?|captions?)\b/,
      'nexus dignitas paradoxos',
      "Does a different voice change the meaning of a scene?",
      "Dub an original scene twice, first with urgency and then with irony.",
    ],
    [
      /\b(filmes?|movies?|serie[s]?|cinema|documentario|trailer|novela|videos?|films?|series|documentary|soap opera)\b/,
      'paradoxos livros dignitas',
      "Can one film have two endings?",
      "Arrange three shots of your own in different orders. Does the final image change the story?",
    ],
    [
      /\b(divida|juros|selic|tesouro|inflacao|orcamento publico|economia|fiscal|debt|interest|inflation|public budget|economy)\b/,
      'libertas dinheiro dignitas',
      "What changes when we postpone a payment?",
      "Compare two calendars and mark the due dates of an imaginary debt.",
    ],
    [
      /\b(crime|corrupcao|impostos?|pix|fraude|golpe|dinheiro|lavagem|arrecadacao|tributos?|corruption|tax(?:es)?|fraud|scam|money|laundering)\b/,
      'dinheiro libertas honra',
      "How far can we follow the money?",
      "Connect a fictional record to an expense and stop the line at the first missing piece of information.",
    ],
    [
      /\b(ia|inteligencia artificial|chatgpt|gemini|algoritmo|tecnologia|robos?|futuro|ai|artificial intelligence|algorithms?|technology|robots?|future)\b/,
      'nexus dignitas honra',
      "Who checks the machine's answer?",
      "Place an automated suggestion beside the document that could verify it.",
    ],
    [
      /\b(uti|medicina|saude|pressao|doenca|pocus|ultrassom|medic\w*|choque|sepse|hospital|tdah|cientific\w*|icu|medicine|health|disease|ultrasound|sepsis|adhd|scientific)\b/,
      'pocus paradoxos nexus',
      "What question can an image answer?",
      "Show an educational drawing through a narrow window. Use only simulated material.",
    ],
    [
      /\b(rio|caatinga|clima|enchente|agua|animais|amazonia|florestas?|natureza|ambiente|ambiental|preservacao|rivers?|climate|flood|water|forest|forests|nature|environment|conservation)\b/,
      'preservacao sobral paradoxos',
      "How do we distinguish a signal from a false alarm?",
      "Compare two simulated records of the same landscape and highlight the time of each.",
    ],
    [
      /\b(trabalho|emprego|salario|profiss\w*|preco|fabric\w*|iphone|galaxy|celular|produto|work|jobs?|salary|profession|price|manufacturing|phone|products?)\b/,
      'dignitas nexus dinheiro',
      "Whose hands made this product reach you?",
      "Take apart a paper package and identify each stage from design to delivery.",
    ],
    [
      /\b(brasil|ceara|sobral|cidade|praca|historia|memoria|bairro|arquitetura|brazil|city|square|history|memory|neighborhood|architecture)\b/,
      'sobral patrimonio preservacao',
      "How does a street tell the story of a country?",
      "Zoom into the map until you reach a square and ask a question of someone passing by.",
    ],
    [
      /\b(honra|poder|mesquinh\w*|familia|etica|amor|respeito|psicologia|filosofia|honou?r|power|family|ethics|love|respect|psychology|philosophy)\b/,
      'honra paradoxos tradicoes',
      "What would we do if no one were watching?",
      "Stage an everyday choice. Repeat the scene with an audience.",
    ],
    [
      /\b(magia|fantasia|guardioes|livro|realmetaverso|magic|fantasy|guardians|books?)\b/,
      'livros honra paradoxos',
      "Who should decide the rules of this world?",
      "Open a handmade book and bring out the characters of a new fable.",
    ],
  ];
  function analisar(entrada) {
    const termo =
      Array.from(
        String(entrada ?? '')
          .replace(/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      )
        .slice(0, 100)
        .join('') || 'An everyday choice';
    const chave = termo
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    const [, lista, pergunta, imagem] = recortes.find(([padrao]) => padrao.test(chave)) || [
      null,
      'paradoxos honra nexus',
      "What detail does a quick search leave out?",
      "Write the query on a card. Turn it over to reveal two possible interpretations.",
    ];
    return { termo, ids: lista.split(' '), pergunta, imagem };
  }

  function sugerir(termo) {
    return analisar(termo).ids;
  }

  // Times are editing targets. Dialogue is guidance for each block.
  const tempos = {
    short: [0, 5, 16, 35, 45],
    video: [0, 12, 42, 90, 130, 166, 180],
    doc: [0, 25, 85, 165, 250, 365, 465, 555, 600],
  };
  const relogio = (s) => [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');

  // Tailored scenes for three project paths for specific opening themes.
  // One search yields different films depending on the selected path.
  const especiais = new Map([
    [
      "How many people contribute to a chorus?",
      {
        dignitas: [
          "Who should appear in the music credits?",
          "Rebuild the track. With each sound, add the authorized name of its creator and the role they played.",
          "Here is the voice on its own. Now comes the person who devised the beat. Listen to what happens when someone balances the volumes. One person may do several of these jobs.",
          "Which kind of work did you notice only when the sound disappeared?",
        ],
        sobral: [
          "What would a song built from the sounds of Sobral sound like?",
          "Layer three recordings of the city over an original melody. Mark each location on a handmade map.",
          "A metal door marks the tempo. A bicycle brings in the second beat. What sound would you choose for the pause before the chorus?",
          "Which sound from your street would belong in that song?",
        ],
        nexus: [
          "Does the machine recognize when a voice falters?",
          "Make two captions for an original recording, one automated and one reviewed. Mark the time of a pause.",
          "When the voice stops, text may remain on screen. Let us adjust the caption by ear and see what happens to the interpretation.",
          "Which detail of the recording would you check before publishing?",
        ],
      },
    ],
    [
      "What do you want to find here next New Year?",
      {
        sobral: [
          "How can you film a New Year's promise?",
          "Write the date and viewpoint on the card. Propose returning to the same square at the same hour in twelve months.",
          "Imagine the promise is to create more shade in the square. Where should we stand to take the photograph? What signs would reveal a change on our return?",
          "Which place in your neighborhood would you film again in a year?",
        ],
        honra: [
          "Who will know whether January's promise was kept?",
          "Write a promise on a sheet. Fold it into three parts and add the action, the date and the person who will provide feedback.",
          "I promised to help someone. On the card, I mark the first visit and arrange how I will listen to them afterward. They are the one who can say whether the visit mattered.",
          "What promise could you turn into a commitment this week?",
        ],
        preservacao: [
          "How can we preserve the memory of a river for a year?",
          "From a safe point on the bank, draw the waterline on a card. Record the date, time and conditions.",
          "This is an observation from the first day of the year. To compare the banks, we will repeat the record and note what changed in the weather.",
          "Which sign of the river would you monitor each month?",
        ],
      },
    ],
  ]);

  function gerar(entrada, id, formato, variacao = 0) {
    const { termo, ids, pergunta, imagem } = analisar(entrada);
    const ficha = porId.get(id) || porId.get(ids[0]);
    const [projeto, nome, , , , , , , revisao] = ficha;
    const [questao, plano, exemplo, retorno] = especiais.get(pergunta)?.[projeto] || ficha.slice(4, 8);
    const v = (((Math.trunc(Number(variacao)) || 0) % 3) + 3) % 3 || 0;
    const opcoes = [pergunta, questao, retorno];
    const titulos = opcoes.map((_, i) => termo + ' · ' + opcoes[(i + v) % 3]);
    const gancho = opcoes[v];
    const abertura = [
      imagem,
      "Start with the last frame of the experiment. Freeze the scene and return to the beginning.",
      "Display the question in full screen. Give the audience a moment to choose an answer.",
    ][v];
    const ponte = [
      "Now let us test another idea.",
      "Let us go back to the search that started this.",
      "Hold onto your answer as we revisit the scene.",
    ][v];
    const trechos = {
      inicio: [abertura, gancho],
      tema: [
        v === 0
          ? 'Write “' + termo + '” over the first shot. Highlight the detail that deserves attention.'
          : imagem,
        'The search was “' + termo + '”. ' + ponte + ' ' + opcoes[(v + 1) % 3],
      ],
      teste: [plano, exemplo],
      origem: [
        'Show the ' + nome + ' section of Realmetaverso. Highlight the passage used in the adaptation.',
        'The idea for this experiment comes from ' +
          nome +
          '. What should we check before applying it to today’s case?',
      ],
      campo: [
        "Invite two people to watch the opening separately. Record only responses they authorize.",
        "What did you see first? At what point did your interpretation change? Let us compare the answers without revealing the outcome.",
      ],
      debate: [
        "Repeat the demonstration, varying only one detail. Display the two shots side by side.",
        "If we change only that detail, does the conclusion still hold? Let us see where the two versions diverge.",
      ],
      fontes: [
        "Show the source, date and scope. Identify on screen what was staged or simulated.",
        'Let us revisit the search “' + termo + '”. What could we verify, and what still depends on another source?',
      ],
      fim: [
        'Return to the first image and invite the audience on screen to explore ' + nome + '.',
        opcoes[(v + 2) % 3],
      ],
    };
    const tipo = formato === 'short' || formato === 'doc' ? formato : 'video';
    const ordem =
      tipo === 'short'
        ? ['inicio', 'tema', 'teste', 'fim']
        : tipo === 'doc'
          ? ['inicio', 'tema', 'origem', 'campo', 'teste', 'debate', 'fontes', 'fim']
          : ['inicio', 'tema', 'teste', 'debate', 'fontes', 'fim'];
    const t = tempos[tipo];
    const cenas = ordem.map((bloco, i) => ({
      tempo: relogio(t[i]) + '–' + relogio(t[i + 1]),
      imagem: trechos[bloco][0],
      fala: trechos[bloco][1],
    }));
    return { titulos, gancho, cenas, revisao };
  }

  globalThis.CinePautas = { projetos, sugerir, gerar };
})();
