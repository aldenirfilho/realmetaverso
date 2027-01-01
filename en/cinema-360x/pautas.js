// CINEMA 360X · Oficina local. Só retorna texto. Ao exibir, use textContent.
(() => {
  'use strict';

  // Cada projeto fornece uma pergunta, um experimento filmável e uma etapa de revisão.
  const fichas = [
    [
      'paradoxos',
      'Inexorable Paradoxes',
      'paradoxos/',
      'Choices that seem obvious until a second explanation emerges.',
      'What if your first impression is wrong?',
      'Film a nearly empty glass. Widen the frame to reveal a full pitcher.',
      'The glass has not changed. Only now can we see what was left out. Let us revisit the first scene with that information.',
      'What detail would change your answer?',
      'Present two plausible hypotheses and explain what evidence would distinguish them.',
    ],
    [
      'nexus',
      'NEXUS 360X',
      'nexus-360x/',
      'Artificial intelligence, professional training and the future of work.',
      'Which part of your work would you hand over to AI?',
      'Separate the task into three cards: write, verify, decide. Move only one to the machine’s side.',
      'A machine can suggest a caption. Who recognizes irony, checks names and takes responsibility for errors?',
      'Which decision requires someone to be held accountable for it?',
      'Identify synthetic excerpts and verify the source of every claim. Avoid predicting jobs on the basis of a demonstration.',
    ],
    [
      'preservacao',
      'Preservation 360X',
      'preservacao-360x/',
      'The Caatinga and the Acaraú River through the eyes of those who observe and care for them.',
      'Is the silence of the river a clue?',
      'Draw a section of the Acaraú. Overlay two recordings of your own, one made with the microphone switched off.',
      'We hear only silence on one track. Before saying life has disappeared, let us check whether the equipment worked.',
      'How would you repeat this observation tomorrow?',
      'Distinguish the fictional mission of the Guardians from an actual environmental measurement. Check the date, location and method.',
    ],
    [
      'dignitas',
      'DIGNITAS 360X',
      'dignitas-360x/',
      'Who works behind the scenes and how benefits are distributed.',
      'Who made what appears on the screen?',
      'Turn the camera backstage. Show tools, hands and a handwritten list of credits.',
      'The image lasts seconds. Someone sets the lights, handles the sound and chooses the cut. Who receives the credit?',
      'Which profession was missing from the credits?',
      'Confirm roles with the people involved and identify cost estimates. Protect individual remuneration.',
    ],
    [
      'libertas',
      'LIBERTAS 360X',
      'libertas-360x/',
      'Public budgets and decisions affecting future generations.',
      'Who pays the bill the following year?',
      'Divide tokens between two paper envelopes, one for today and one for next year.',
      'In our example, we deferred part of the payment. Let us open the second envelope and calculate what comes due with interest.',
      'What would change if the repayment period were longer?',
      'Check assumptions in the simulator. Separate the fictional example, public debt and official budget data.',
    ],
    [
      'dinheiro',
      'Follow the Money 360X',
      'siga-o-dinheiro/',
      'Examining records, expenditures and the destinations of funds.',
      'What does a receipt really prove?',
      'Create three fictional receipts without names. Cover the final destination line and show where the trail ends.',
      'This paper records a payment. To find out what was delivered, we need another record, such as proof of receipt.',
      'Which document would you look for now?',
      'Distinguish hypotheses, investigations and proven conclusions. Use anonymous examples and never imply guilt by association.',
    ],
    [
      'pocus',
      'Bedside POCUS',
      'pocus/',
      'Point-of-care ultrasound and critical interpretation of images.',
      'What can a single slice show?',
      'Cut two windows in a piece of card. Show the same object from different angles as a visual analogy.',
      'Each window shows one part of the object. In ultrasound, the question guides which images are worth seeking.',
      'What other angle would help you understand the image?',
      'Use simulation and medical review. Do not include patient data, individual diagnoses or treatment instructions.',
    ],
    [
      'honra',
      'Honor Above Power',
      'honra-acima-do-poder/',
      'Prestige, responsibility and respect in public decisions.',
      'Who owns a mistake when everyone is watching?',
      'Stage two versions of a public correction. In the first, the caption disappears. In the second, the correction is prominently displayed.',
      'Imagine it was our mistake. Would the first person who saw the incorrect information have the same chance of seeing the correction?',
      'How would you make the correction reach the same audience?',
      'Treat invented dilemmas as fiction. Do not attribute actions, speech or intentions to real people.',
    ],
    [
      'sobral',
      'Plan D · Sobral',
      'plano-d/sobral/',
      'Memories of the Acaraú, local culture and civic participation.',
      'How would you tell this story in Sobral?',
      'Mark a point on a sketch map of the city. Record street sounds and illustrate a guest’s memory.',
      'Two people may remember the same square in different ways. Let us compare their account with a dated photograph.',
      'Which place in your neighborhood tells a similar story?',
      'Seek permission for testimony and archival materials. Identify the image date and make clear what constitutes personal memory.',
    ],
    [
      'livros',
      'Seven Books of the Guardians',
      'sete-livros/',
      'Fiction, rules for living together and peaceful solutions.',
      'Which rule would a Guardian choose?',
      'Stage a fictional assembly. Two guilds compete over a single paper bridge.',
      'In our fable, one guild built the bridge. The other needs to cross it to deliver water. Who should go first?',
      'Which rule would still seem fair if you switched sides?',
      'Label the scene as a studio creation. Distinguish the hypothetical story from the canon of the Seven Books.',
    ],
    [
      'tradicoes',
      'Table of Traditions',
      'tradicoes/',
      'Faith, listening and cooperation among people from different traditions.',
      'How can we listen to someone who gives the same word a different meaning?',
      'Place two chairs side by side. Record voluntary interpretations of a jointly chosen word.',
      'Let us hear two people explain what the word means to them. Each voice recounts a personal experience.',
      'What act of care could the two people perform together?',
      'Respect differences between traditions. Separate personal testimony, religious interpretations and scientific evidence.',
    ],
    [
      'patrimonio',
      'Living Heritage 360X',
      'patrimonio-vivo/',
      'Conservation of places, stories and construction techniques.',
      'What is worth preserving when a place changes?',
      'Overlay tracing paper on an authorized photograph of the facade. Mark what remains and what has changed.',
      'Imagine a renovation. The facade looks the same in the drawing. To discover what changed inside, we need another source.',
      'What would you document before the construction?',
      'Distinguish the visual proposal from the completed work. Verify dates, archive credits and access authorization.',
    ],
  ];
  const projetos = fichas.map(([id, nome, caminho, resumo]) => ({ id, nome, caminho, resumo }));
  const porId = new Map(fichas.map((f) => [f[0], f]));

  // A primeira regra compatível determina as três sugestões em ordem editorial.
  // O título e a cena de abertura são específicos da busca, inclusive em grafias sem acento.
  const recortes = [
    [
      /\b(ano novo|new year|revei?llon|virada (do|de) ano|feliz 2027|metas (para |de )?2027)\b/,
      'sobral honra preservacao',
      'What do you hope to find here by next New Year?',
      'Frame a public square shortly before midnight. Hold a blank card in front of the camera.',
    ],
    [
      /\b(natal|natalina\w*|natalino\w*|papai noel|christmas|santa claus)\b/,
      'tradicoes sobral honra',
      'What Christmas memory fits at an empty table?',
      'Place three family objects on a table. Ask someone to choose one and tell its story.',
    ],
    [
      /\b(cuba|cnn brasil|jornalismo|noticias|noticiario|journalism|news)\b/,
      'paradoxos honra nexus',
      'How can we tell whether a news image is from today?',
      'Show an archival photo of your own. Reveal the date and location after hearing the audience’s guess.',
    ],
    [
      /\b(harry potter|mundo bruxo|wizarding world)\b/,
      'livros honra paradoxos',
      'Who deserves to learn magic?',
      'In an original setting, show a fictional admissions letter to a school for Guardians and leave the signature blank.',
    ],
    [
      /\b(saiko|resenhas?|critica|review|criticism)\b/,
      'paradoxos honra nexus',
      'Does an opinion change when we learn the context?',
      'Record two short reviews of the same original scene, each using a different criterion.',
    ],
    [
      /\b(banheiristas|futebol de rua|street football|street soccer)\b/,
      'sobral dignitas honra',
      'What turns a casual football match into a spectacle?',
      'Mark a goal using two pairs of flip-flops. Narrate a neighborhood penalty kick as if it were a final.',
    ],
    [
      /\b(roupa nova|felipe amorim|mc marks|pagode|serenata|violao|karaoke|musicas?|music|song[s]?)\b(?!.*\b(gospel|louvor|oracao|prayer|worship)\b)/,
      'dignitas sobral nexus',
      'How many people contribute to a chorus?',
      'Record a beat with pencils, a handclap and an original melody. Remove one track at a time.',
    ],
    [
      /\b(caze ?tv|cazimiro|casimiro)\b/,
      'nexus dignitas honra',
      'Who decides what appears in the replay?',
      'Make a paper broadcast booth. Switch between two fictional cameras.',
    ],
    [
      /\b(flamengo|santos fc|palmeiras|corinthians|torcida|classico|fan[s]?)\b|^santos$/,
      'paradoxos honra sobral',
      'Can two fans see the same play in the same way?',
      'Film a ball on a chalk line from opposite sides. Let the crowd vote before showing the second angle.',
    ],
    [
      /\b(copa do mundo|copa 2026|mundial|brasileirao|campeonato brasileiro|serie a|futebol|esporte|sport[s]?|soccer|football|world cup|nba)\b/,
      'dignitas paradoxos sobral',
      'Who makes the game happen before the whistle?',
      'Follow a ball from the field markings to the broadcast desk.',
    ],
    [
      /\b(eleic\w+|voto|urna|politica|candidato\w*|debate eleitoral|election[s]?|politics|vote|campaign)\b/,
      'honra libertas paradoxos',
      'How can you verify a campaign promise?',
      'Write a fictional proposal. Underline the target, the cost and the missing date.',
    ],
    [
      /\b(ao vivo|live|transmissao|streaming)\b/,
      'paradoxos nexus honra',
      'What was left outside the frame?',
      'Start a countdown. Reveal the backstage area that the main camera hides.',
    ],
    [
      /\b(roblox|minecraft|construcao virtual|virtual construction)\b/,
      'livros patrimonio sobral',
      'How can a city made of blocks be shared?',
      'In an original model built with blocks, two people need to occupy the last unclaimed plot.',
    ],
    [
      /\b(gta ?(vi|6)|grand theft auto|gta)\b/,
      'patrimonio dignitas sobral',
      'Who builds a city that exists only on the screen?',
      'Draw a fictional avenue in layers of paper and add the sound of a street corner.',
    ],
    [
      /\b(poppy playtime|terror|suspense|medo|horror|fear)\b/,
      'paradoxos livros nexus',
      'Can a closed door be frightening?',
      'Show the same door first with a light soundtrack and then with slow footsteps recorded by the studio.',
    ],
    [
      /\b(jazzghost|games?|jogos?|gameplay|videogame|playstation|nintendo|xbox|switch)\b/,
      'nexus dignitas livros',
      'What makes a game enjoyable to watch?',
      'Record a match on a board of your own. Compare an excerpt with and without commentary.',
    ],
    [
      /\b(jujutsu kaisen|anime|manga|desenhos?|animacao|quadrinhos|hq|animation|cartoon[s]?|comic[s]?)\b/,
      'livros honra dignitas',
      'Can a hero win without fighting?',
      'Draw an original character facing a choice. Cover the final comic panel.',
    ],
    [
      /\b(emilly vick|mr ?beast|ishowspeed|influenciador\w*|criador\w*|youtuber\w*|shorts|viral|creator[s]?|influencer[s]?)\b/,
      'dignitas honra nexus',
      'Who else works on a one-minute video?',
      'Recreate a framing challenge with your own objects. Show the discarded attempts.',
    ],
    [
      /\b(gospel|oracao|religiao|espiritualidade|jesus|biblia|deus|fe|igreja|louvor|prayer|religion|bible|faith|god|worship|church)\b/,
      'tradicoes honra sobral',
      'What story can one voice tell?',
      'Invite someone to recount the memory they associate with a sound, without reproducing lyrics.',
    ],
    [
      /\b(funk|mc|rap|hip hop|forro|sertanejo|samba)\b/,
      'sobral dignitas nexus',
      'How does a neighborhood develop a rhythm?',
      'Create an original beat with everyday street sounds and handclaps.',
    ],
    [
      /\b(katseye|illit|shakira|michael jackson|k ?pop|coreografia|danca|choreography|dance)\b/,
      'dignitas nexus paradoxos',
      'How much work goes into eight steps?',
      'Create an original sequence of movements. Show a rehearsal mark beside the final take.',
    ],
    [
      /\b(clipe|show|artista|cantor\w*|podcast|asmr|som|sound|singer[s]?|artist[s]?)\b/,
      'dignitas nexus sobral',
      'What happens when we remove a layer of sound?',
      'Record voice, beat and ambient noise on separate tracks. Mute one at a time.',
    ],
    [
      /\b(dublad\w*|dublagem|legenda\w*|dubbing|subtitle[s]?)\b/,
      'nexus dignitas paradoxos',
      'Does a different voice change the meaning of a scene?',
      'Dub an original scene twice, first with urgency and then with irony.',
    ],
    [
      /\b(filmes?|movies?|serie[s]?|cinema|documentario|trailer|novela|videos?|film[s]?|documentary)\b/,
      'paradoxos livros dignitas',
      'Can the same film have two endings?',
      'Combine three shots of your own in different orders. Does the last image change the story?',
    ],
    [
      /\b(divida|juros|selic|tesouro|inflacao|orcamento publico|economia|fiscal|debt|interest rate[s]?|inflation|public budget|economy)\b/,
      'libertas dinheiro dignitas',
      'What changes when we defer a bill?',
      'Compare two calendars and mark the due dates of an imaginary debt.',
    ],
    [
      /\b(crime|corrupcao|impostos?|pix|fraude|golpe|dinheiro|lavagem|arrecadacao|tributos?|corruption|tax(es)?|fraud|money)\b/,
      'dinheiro libertas honra',
      'How far can we follow the money?',
      'Connect a fictional record to an expense and stop the line at the first missing data point.',
    ],
    [
      /\b(ia|inteligencia artificial|chatgpt|gemini|algoritmo|tecnologia|robos?|futuro|artificial intelligence|ai|technology|robot[s]?|future)\b/,
      'nexus dignitas honra',
      'Who checks the machine’s answer?',
      'Place an automated suggestion next to the document that could verify it.',
    ],
    [
      /\b(uti|medicina|saude|pressao|doenca|pocus|ultrassom|medic\w*|choque|sepse|hospital|tdah|cientific\w*|medicine|health|ultrasound|intensive care|icu|sepsis|adhd)\b/,
      'pocus paradoxos nexus',
      'What question can an image answer?',
      'Show an educational drawing through a narrow window. Use only simulated material.',
    ],
    [
      /\b(rio|caatinga|clima|enchente|agua|animais|amazonia|florestas?|natureza|ambiente|ambiental|preservacao|climate|flood|water|animal[s]?|forest[s]?|nature|environment|preservation)\b/,
      'preservacao sobral paradoxos',
      'How can we distinguish a signal from a false alarm?',
      'Compare two simulated records of the same landscape and highlight the time of each.',
    ],
    [
      /\b(trabalho|emprego|salario|profiss\w*|preco|fabric\w*|iphone|galaxy|celular|produto|employment|wage[s]?|salary|job[s]?|work|price|product)\b/,
      'dignitas nexus dinheiro',
      'Whose hands helped the product reach you?',
      'Take apart a paper package and identify each step from design to delivery.',
    ],
    [
      /\b(brasil|ceara|sobral|cidade|praca|historia|memoria|bairro|arquitetura|brazil|city|history|memory|neighborhood|architecture)\b/,
      'sobral patrimonio preservacao',
      'How does a street tell the story of a country?',
      'Zoom the map in until you reach a square and ask a passerby a question.',
    ],
    [
      /\b(honra|poder|mesquinh\w*|familia|etica|amor|respeito|psicologia|filosofia|honor|honour|power|ethics|love|family|respect|psychology|philosophy)\b/,
      'honra paradoxos tradicoes',
      'What would we do if nobody were watching?',
      'Stage an everyday choice. Repeat the scene in front of an audience.',
    ],
    [
      /\b(magia|fantasia|guardioes|livro|realmetaverso|magic|fantasy|guardian[s]?|book[s]?)\b/,
      'livros honra paradoxos',
      'Who should decide the rules of this world?',
      'Open a handmade book and bring out the characters of an original fable.',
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
      'What detail does a quick search leave out?',
      'Write the query on a card. Turn it over to show two possible interpretations.',
    ];
    return { termo, ids: lista.split(' '), pergunta, imagem };
  }

  function sugerir(termo) {
    return analisar(termo).ids;
  }

  // Os tempos são metas de montagem. As falas servem de guia para cada bloco.
  const tempos = {
    short: [0, 5, 16, 35, 45],
    video: [0, 12, 42, 90, 130, 166, 180],
    doc: [0, 25, 85, 165, 250, 365, 465, 555, 600],
  };
  const relogio = (s) => [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');

  // Cenas próprias para os três caminhos de cada uma das pautas de abertura.
  // A mesma pesquisa rende filmes diferentes conforme a trilha escolhida.
  const especiais = new Map([
    [
      'How many people contribute to a chorus?',
      {
        dignitas: [
          'Who deserves to appear in the music credits?',
          'Rebuild the track. For every sound, add the authorized name of its creator and the role they played.',
          'Here is the voice alone. Now comes the person who designed the beat. Listen to what happens when someone balances the volumes. One person can carry out several of these roles.',
          'Which contribution did you notice only when the sound disappeared?',
        ],
        sobral: [
          'What would a song made from the sounds of Sobral sound like?',
          'Overlay three recordings of the city on an original melody. Mark each location on a handmade map.',
          'A metal door keeps time. A bicycle adds the second beat. What sound would you choose for the pause before the chorus?',
          'Which sound from your street would appear in this song?',
        ],
        nexus: [
          'Can a machine recognize the moment a voice falters?',
          'Create two captions for an original recording, one automatic and one reviewed. Mark the time of a pause.',
          'When the voice stops, the written words may remain on the screen. Let us adjust the captions by ear and see what changes in the interpretation.',
          'What detail of the recording would you check before publishing?',
        ],
      },
    ],
    [
      'What do you hope to find here by next New Year?',
      {
        sobral: [
          'How can you film a New Year promise?',
          'Record the date and viewpoint on the card. Propose returning to the same square, at the same time of day, in twelve months.',
          'Imagine the promise is to create more shade in the square. Where will we stand to take photographs? What signs would show a change when we return?',
          'What place in your neighborhood would you film again in a year?',
        ],
        honra: [
          'Who will know whether the January promise was kept?',
          'Write a promise on a sheet of paper. Fold it into three parts and add the action, date and person who will provide feedback.',
          'I promised to help someone. On the card, I mark the first visit and plan how to listen to the person afterward. They can say whether the visit made a difference.',
          'What promise can you turn into a commitment this week?',
        ],
        preservacao: [
          'How can we preserve a river’s memory for a year?',
          'From a safe point on the riverbank, draw the waterline on the card. Note the date, time and conditions that day.',
          'This is an observation from the first day of the year. To compare the riverbanks, we will repeat the recording and also note what changed in the weather.',
          'What sign of change in the river would you monitor every month?',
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
      'Start with the final frame of the experiment. Freeze the scene and return to the beginning.',
      'Display the question full screen. Give the audience a moment to choose an answer.',
    ][v];
    const ponte = [
      'Now let us test another idea.',
      'Let us return to the query where we started.',
      'Keep your answer in mind while we review the scene.',
    ][v];
    const trechos = {
      inicio: [abertura, gancho],
      tema: [
        v === 0
          ? 'Write “' + termo + '” over the opening shot. Mark the detail that deserves attention.'
          : imagem,
        'The query was “' + termo + '”. ' + ponte + ' ' + opcoes[(v + 1) % 3],
      ],
      teste: [plano, exemplo],
      origem: [
        'Show the ' + nome + ' section of Realmetaverso. Highlight the excerpt used in the adaptation.',
        'The idea for this experiment comes from ' +
          nome +
          '. What should we check before applying it to today’s case?',
      ],
      campo: [
        'Invite two people to view the opening separately. Record only authorized responses.',
        'What did you see first? At what moment did your interpretation change? Let us compare the answers without revealing the outcome.',
      ],
      debate: [
        'Repeat the demonstration, changing just one detail. Show the two takes side by side.',
        'If we change only that detail, does the conclusion still hold? Let us observe where the two versions diverge.',
      ],
      fontes: [
        'Show the source, date and scope. Identify on screen what was staged or simulated.',
        'Let us return to the query “' + termo + '”. What could we verify, and what still depends on another source?',
      ],
      fim: [
        'Return to the first image and leave on screen the invitation to explore' + nome + '.',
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

