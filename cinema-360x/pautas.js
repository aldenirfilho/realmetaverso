// CINEMA 360X · Oficina local. Só retorna texto. Ao exibir, use textContent.
(() => {
  'use strict';

  // Cada projeto fornece uma pergunta, um experimento filmável e uma etapa de revisão.
  const fichas = [
    [
      'paradoxos',
      'Paradoxos Inexoráveis',
      'paradoxos/',
      'Escolhas que parecem óbvias até surgir uma segunda explicação.',
      'E se a primeira impressão estiver errada?',
      'Filme um copo quase vazio. Abra o quadro e revele uma jarra cheia.',
      'O copo não mudou. Só agora vemos o que ficou de fora. Vamos rever a primeira cena com essa informação.',
      'Que detalhe mudaria sua resposta?',
      'Apresente duas hipóteses plausíveis e diga qual evidência permitiria distingui-las.',
    ],
    [
      'nexus',
      'NEXUS 360X',
      'nexus-360x/',
      'Inteligência artificial, formação profissional e futuro do trabalho.',
      'Que parte do trabalho você entregaria à IA?',
      'Separe a tarefa em três cartões. Escrever, conferir, decidir. Mova apenas um para o lado da máquina.',
      'Uma máquina pode sugerir uma legenda. Quem reconhece a ironia, confere os nomes e assume o erro?',
      'Qual decisão precisa de alguém que responda por ela?',
      'Identifique trechos sintéticos e confira a origem de cada afirmação. Evite prever empregos com base em uma demonstração.',
    ],
    [
      'preservacao',
      'Preservação 360X',
      'preservacao-360x/',
      'A Caatinga e o rio Acaraú vistos por quem observa e cuida.',
      'O silêncio do rio é uma pista?',
      'Desenhe um trecho do Acaraú. Sobreponha duas gravações próprias, uma com o microfone desligado.',
      'Numa faixa, só ouvimos silêncio. Antes de dizer que a vida desapareceu, vamos conferir se o equipamento funcionou.',
      'Como você repetiria essa observação amanhã?',
      'Diferencie a missão fictícia dos Guardiões de uma medição ambiental real. Confira data, local e método.',
    ],
    [
      'dignitas',
      'DIGNITAS 360X',
      'dignitas-360x/',
      'Quem trabalha nos bastidores e como os benefícios são repartidos.',
      'Quem fez o que aparece na tela?',
      'Vire a câmera para os bastidores. Mostre ferramentas, mãos e uma lista de créditos feita à mão.',
      'A imagem dura segundos. Para fazê-la, alguém prepara a luz, cuida do som e escolhe o corte. Quem recebe o crédito?',
      'Que profissão faltou nos créditos?',
      'Confira funções com as pessoas envolvidas e identifique estimativas de custos. Preserve remunerações individuais.',
    ],
    [
      'libertas',
      'LIBERTAS 360X',
      'libertas-360x/',
      'Orçamento público e escolhas que afetam gerações futuras.',
      'Quem paga a conta no ano seguinte?',
      'Divida fichas entre dois envelopes de papel, um para hoje e outro para o ano que vem.',
      'No nosso exemplo, adiamos parte do pagamento. Vamos abrir o segundo envelope e calcular o que vence junto com os juros.',
      'O que mudaria se o prazo fosse maior?',
      'Confira as premissas no simulador. Separe exemplo fictício, dívida pública e dados orçamentários oficiais.',
    ],
    [
      'dinheiro',
      'Siga o Dinheiro 360X',
      'siga-o-dinheiro/',
      'Leitura de registros, despesas e destinos de recursos.',
      'O que um comprovante realmente prova?',
      'Monte três recibos fictícios sem nomes. Cubra a linha do destino final e mostre onde a trilha termina.',
      'Este papel registra um pagamento. Para saber o que foi entregue, precisamos encontrar outro registro, como o termo de recebimento.',
      'Qual documento você procuraria agora?',
      'Distingua hipótese, investigação e conclusão comprovada. Use exemplos anônimos e nunca sugira culpa por associação.',
    ],
    [
      'pocus',
      'POCUS à Beira-Leito',
      'pocus/',
      'Ultrassom à beira do leito e leitura crítica de imagens.',
      'O que cabe em um único corte?',
      'Recorte duas janelas em uma cartolina. Mostre o mesmo objeto por ângulos diferentes, como analogia visual.',
      'Cada janela mostra uma parte do objeto. No ultrassom, a pergunta orienta quais imagens vale a pena procurar.',
      'Que outro ângulo ajudaria a entender a imagem?',
      'Use simulação e revisão médica. Não inclua dados de pacientes, diagnósticos individuais ou instruções de tratamento.',
    ],
    [
      'honra',
      'A Honra Acima do Poder',
      'honra-acima-do-poder/',
      'Prestígio, responsabilidade e respeito nas decisões públicas.',
      'Quem assume o erro quando todos estão olhando?',
      'Encene duas versões de uma correção pública. Na primeira, a legenda some. Na segunda, a correção ganha destaque.',
      'Imagine que o erro foi nosso. A primeira pessoa que viu a informação errada teria a mesma chance de ver a correção?',
      'Como você faria a correção chegar ao mesmo público?',
      'Trate dilemas criados como ficção. Não atribua atitudes, falas ou intenções a pessoas reais.',
    ],
    [
      'sobral',
      'Plano D · Sobral',
      'plano-d/sobral/',
      'Memória do Acaraú, cultura local e participação da cidade.',
      'Como contar essa história em Sobral?',
      'Marque um ponto em um croqui da cidade. Grave o som da rua e desenhe a lembrança de uma pessoa convidada.',
      'Duas pessoas podem lembrar da mesma praça de maneiras diferentes. Vamos comparar o relato com uma fotografia datada.',
      'Que lugar do seu bairro conta uma história parecida?',
      'Solicite autorização para depoimentos e acervo. Identifique a data da imagem e deixe claro o que é memória pessoal.',
    ],
    [
      'livros',
      'Sete Livros dos Guardiões',
      'sete-livros/',
      'Ficção, regras de convivência e soluções pacíficas.',
      'Que regra um Guardião escolheria?',
      'Encene uma assembleia fictícia. Duas guildas disputam uma única ponte de papel.',
      'Na nossa fábula, uma guilda construiu a ponte. A outra precisa atravessar para levar água. Quem deveria passar primeiro?',
      'Qual regra ainda pareceria justa se você trocasse de lado?',
      'Marque a cena como criação do estúdio. Distinga a hipótese narrada do cânone dos Sete Livros.',
    ],
    [
      'tradicoes',
      'Mesa das Tradições',
      'tradicoes/',
      'Fé, escuta e cooperação entre pessoas de tradições diferentes.',
      'Como ouvir quem dá outro sentido à mesma palavra?',
      'Coloque duas cadeiras lado a lado. Grave interpretações voluntárias de uma palavra escolhida em comum.',
      'Vamos ouvir duas pessoas explicarem o que a palavra significa para elas. Cada voz conta uma experiência pessoal.',
      'Que gesto de cuidado as duas pessoas poderiam fazer juntas?',
      'Respeite as diferenças entre tradições. Separe testemunhos pessoais, interpretações religiosas e evidência científica.',
    ],
    [
      'patrimonio',
      'Patrimônio Vivo 360X',
      'patrimonio-vivo/',
      'Conservação de lugares, histórias e técnicas construtivas.',
      'O que vale preservar quando um lugar muda?',
      'Sobreponha papel vegetal a uma foto autorizada da fachada. Marque o que permanece e o que mudou.',
      'Imagine uma reforma. Pelo desenho, a fachada parece igual. Para descobrir o que mudou por dentro, precisamos de outra fonte.',
      'O que você documentaria antes da obra?',
      'Diferencie proposta visual e obra executada. Confira datas, créditos de arquivo e autorização de acesso.',
    ],
  ];
  const projetos = fichas.map(([id, nome, caminho, resumo]) => ({ id, nome, caminho, resumo }));
  const porId = new Map(fichas.map((f) => [f[0], f]));

  // A primeira regra compatível determina as três sugestões em ordem editorial.
  // O título e a cena de abertura são específicos da busca, inclusive em grafias sem acento.
  const recortes = [
    [
      /\b(ano novo|revei?llon|virada (do|de) ano|feliz 2027|metas (para |de )?2027)\b/,
      'sobral honra preservacao',
      'O que você quer encontrar aqui na próxima virada?',
      'Enquadre uma praça pouco antes da virada. Segure um cartão em branco diante da câmera.',
    ],
    [
      /\b(natal|natalina\w*|natalino\w*|papai noel)\b/,
      'tradicoes sobral honra',
      'Que lembrança de Natal cabe em uma mesa vazia?',
      'Ponha três objetos de família sobre uma mesa. Peça a uma pessoa que escolha um e conte sua história.',
    ],
    [
      /\b(cuba|cnn brasil|jornalismo|noticias|noticiario)\b/,
      'paradoxos honra nexus',
      'Como saber se a imagem de uma notícia é de hoje?',
      'Mostre uma foto própria de arquivo. Revele a data e o local depois de ouvir o palpite do público.',
    ],
    [
      /\b(harry potter|mundo bruxo)\b/,
      'livros honra paradoxos',
      'Quem merece aprender magia?',
      'Em um cenário autoral, mostre uma carta de admissão fictícia para uma escola dos Guardiões e deixe a assinatura em branco.',
    ],
    [
      /\b(saiko|resenhas?|critica|review)\b/,
      'paradoxos honra nexus',
      'Uma opinião muda quando conhecemos o contexto?',
      'Grave duas resenhas curtas de uma mesma cena autoral, cada uma com um critério diferente.',
    ],
    [
      /\b(banheiristas|futebol de rua)\b/,
      'sobral dignitas honra',
      'O que transforma uma pelada em espetáculo?',
      'Marque um gol com dois pares de chinelos. Narre uma cobrança de pênalti do bairro como se fosse uma final.',
    ],
    [
      /\b(roupa nova|felipe amorim|mc marks|pagode|serenata|violao|karaoke|musicas?|music|song[s]?)\b(?!.*\b(gospel|louvor|oracao)\b)/,
      'dignitas sobral nexus',
      'Quantas pessoas cabem em um refrão?',
      'Grave uma batida com lápis, uma palma e uma melodia própria. Apague uma faixa por vez.',
    ],
    [
      /\b(caze ?tv|cazimiro|casimiro)\b/,
      'nexus dignitas honra',
      'Quem decide o que entra no replay?',
      'Faça uma cabine de transmissão de papel. Alterne entre duas câmeras fictícias.',
    ],
    [
      /\b(flamengo|santos fc|palmeiras|corinthians|torcida|classico)\b|^santos$/,
      'paradoxos honra sobral',
      'Dois torcedores conseguem ver o mesmo lance?',
      'Filme uma bola na linha de giz de dois lados opostos. Deixe a torcida votar antes do segundo ângulo.',
    ],
    [
      /\b(copa do mundo|copa 2026|mundial|brasileirao|campeonato brasileiro|serie a|futebol|esporte|nba)\b/,
      'dignitas paradoxos sobral',
      'Quem faz o jogo acontecer antes do apito?',
      'Acompanhe uma bola da marcação do campo até a bancada de transmissão.',
    ],
    [
      /\b(eleic\w+|voto|urna|politica|candidato\w*|debate eleitoral)\b/,
      'honra libertas paradoxos',
      'Como conferir uma promessa de campanha?',
      'Escreva uma proposta fictícia. Sublinhe a meta, o custo e a data que faltou.',
    ],
    [
      /\b(ao vivo|live|transmissao|streaming)\b/,
      'paradoxos nexus honra',
      'O que ficou fora do enquadramento?',
      'Faça uma contagem regressiva. Revele o bastidor que a câmera principal esconde.',
    ],
    [
      /\b(roblox|minecraft|construcao virtual)\b/,
      'livros patrimonio sobral',
      'Como dividir uma cidade feita de blocos?',
      'Em uma maquete original de blocos, duas pessoas precisam ocupar o último terreno livre.',
    ],
    [
      /\b(gta ?(vi|6)|grand theft auto|gta)\b/,
      'patrimonio dignitas sobral',
      'Quem constrói uma cidade que só existe na tela?',
      'Desenhe uma avenida fictícia em camadas de papel e acrescente o som de uma esquina.',
    ],
    [
      /\b(poppy playtime|terror|suspense|medo)\b/,
      'paradoxos livros nexus',
      'Uma porta fechada pode dar medo?',
      'Mostre a mesma porta com uma trilha leve e depois com passos lentos gravados pelo estúdio.',
    ],
    [
      /\b(jazzghost|games?|jogos?|gameplay|videogame|playstation|nintendo|xbox|switch)\b/,
      'nexus dignitas livros',
      'O que torna uma partida boa de assistir?',
      'Grave uma partida em tabuleiro próprio. Compare um trecho com e sem comentário.',
    ],
    [
      /\b(jujutsu kaisen|anime|manga|desenhos?|animacao|quadrinhos|hq)\b/,
      'livros honra dignitas',
      'Um herói pode vencer sem lutar?',
      'Desenhe um personagem original diante de uma escolha. Cubra o último quadrinho.',
    ],
    [
      /\b(emilly vick|mr ?beast|ishowspeed|influenciador\w*|criador\w*|youtuber\w*|shorts|viral)\b/,
      'dignitas honra nexus',
      'Quem mais trabalha em um vídeo de um minuto?',
      'Recrie um desafio de enquadramento com objetos próprios. Mostre as tentativas descartadas.',
    ],
    [
      /\b(gospel|oracao|religiao|espiritualidade|jesus|biblia|deus|fe|igreja|louvor)\b/,
      'tradicoes honra sobral',
      'Que história cabe em uma voz?',
      'Convide alguém a contar, sem reproduzir letras, a memória que associa a um som.',
    ],
    [
      /\b(funk|mc|rap|hip hop|forro|sertanejo|samba)\b/,
      'sobral dignitas nexus',
      'Como um bairro ganha um ritmo?',
      'Construa uma batida original com sons cotidianos da rua e palmas.',
    ],
    [
      /\b(katseye|illit|shakira|michael jackson|k ?pop|coreografia|danca)\b/,
      'dignitas nexus paradoxos',
      'Quanto trabalho cabe em oito passos?',
      'Crie uma sequência original de movimentos. Mostre uma marcação de ensaio ao lado da tomada final.',
    ],
    [
      /\b(clipe|show|artista|cantor\w*|podcast|asmr|som)\b/,
      'dignitas nexus sobral',
      'O que acontece quando tiramos uma camada do som?',
      'Grave voz, batida e ruído ambiente em faixas próprias. Silencie uma de cada vez.',
    ],
    [
      /\b(dublad\w*|dublagem|legenda\w*)\b/,
      'nexus dignitas paradoxos',
      'Uma voz diferente muda o sentido da cena?',
      'Duble duas vezes uma cena original, primeiro com urgência e depois com ironia.',
    ],
    [
      /\b(filmes?|movies?|serie[s]?|cinema|documentario|trailer|novela|videos?)\b/,
      'paradoxos livros dignitas',
      'O mesmo filme pode ter dois finais?',
      'Junte três planos próprios em ordens diferentes. A última imagem muda a história?',
    ],
    [
      /\b(divida|juros|selic|tesouro|inflacao|orcamento publico|economia|fiscal)\b/,
      'libertas dinheiro dignitas',
      'O que muda quando adiamos uma conta?',
      'Compare dois calendários e marque os vencimentos de uma dívida imaginária.',
    ],
    [
      /\b(crime|corrupcao|impostos?|pix|fraude|golpe|dinheiro|lavagem|arrecadacao|tributos?)\b/,
      'dinheiro libertas honra',
      'Até onde dá para seguir o dinheiro?',
      'Ligue um registro fictício a uma despesa e interrompa a linha no primeiro dado ausente.',
    ],
    [
      /\b(ia|inteligencia artificial|chatgpt|gemini|algoritmo|tecnologia|robos?|futuro)\b/,
      'nexus dignitas honra',
      'Quem confere a resposta da máquina?',
      'Coloque uma sugestão automática ao lado do documento que permitiria conferi-la.',
    ],
    [
      /\b(uti|medicina|saude|pressao|doenca|pocus|ultrassom|medic\w*|choque|sepse|hospital|tdah|cientific\w*)\b/,
      'pocus paradoxos nexus',
      'Que pergunta uma imagem pode responder?',
      'Mostre um desenho didático por trás de uma janela estreita. Use apenas material simulado.',
    ],
    [
      /\b(rio|caatinga|clima|enchente|agua|animais|amazonia|florestas?|natureza|ambiente|ambiental|preservacao)\b/,
      'preservacao sobral paradoxos',
      'Como distinguir um sinal de um alarme falso?',
      'Compare dois registros simulados da mesma paisagem e destaque o horário de cada um.',
    ],
    [
      /\b(trabalho|emprego|salario|profiss\w*|preco|fabric\w*|iphone|galaxy|celular|produto)\b/,
      'dignitas nexus dinheiro',
      'Quais mãos fizeram o produto chegar até você?',
      'Desmonte uma embalagem de papel e identifique cada etapa do desenho à entrega.',
    ],
    [
      /\b(brasil|ceara|sobral|cidade|praca|historia|memoria|bairro|arquitetura)\b/,
      'sobral patrimonio preservacao',
      'Como uma rua conta a história de um país?',
      'Aproxime o mapa até chegar a uma praça e faça uma pergunta a quem passa ali.',
    ],
    [
      /\b(honra|poder|mesquinh\w*|familia|etica|amor|respeito|psicologia|filosofia)\b/,
      'honra paradoxos tradicoes',
      'O que faríamos se ninguém estivesse olhando?',
      'Encene uma escolha cotidiana. Refaça a cena com uma plateia.',
    ],
    [
      /\b(magia|fantasia|guardioes|livro|realmetaverso)\b/,
      'livros honra paradoxos',
      'Quem deve decidir as regras deste mundo?',
      'Abra um livro artesanal e tire de dentro dele os personagens de uma fábula inédita.',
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
        .join('') || 'Uma escolha cotidiana';
    const chave = termo
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    const [, lista, pergunta, imagem] = recortes.find(([padrao]) => padrao.test(chave)) || [
      null,
      'paradoxos honra nexus',
      'Que detalhe uma busca rápida deixa de fora?',
      'Escreva a busca em um cartão. Vire-o para mostrar duas interpretações possíveis.',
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
      'Quantas pessoas cabem em um refrão?',
      {
        dignitas: [
          'Quem merece aparecer nos créditos da música?',
          'Monte a faixa de novo. A cada som, acrescente o nome autorizado de quem o criou e a função que exerceu.',
          'Aqui está a voz sozinha. Agora entra quem pensou a batida. E escute o que acontece quando alguém equilibra os volumes. Uma pessoa pode exercer várias dessas funções.',
          'Que trabalho você só percebeu quando o som sumiu?',
        ],
        sobral: [
          'Como soaria uma canção feita de sons de Sobral?',
          'Sobreponha a uma melodia própria três gravações da cidade. Marque cada local num mapa feito à mão.',
          'Uma porta de metal marca o tempo. Uma bicicleta traz a segunda batida. Que som você escolheria para a pausa antes do refrão?',
          'Qual som da sua rua entraria nessa canção?',
        ],
        nexus: [
          'A máquina reconhece o instante em que a voz falha?',
          'Faça duas legendas para uma gravação própria, uma automática e outra revisada. Marque o tempo de uma pausa.',
          'Quando a voz para, a letra escrita pode continuar na tela. Vamos ajustar a legenda pelo ouvido e ver o que muda na interpretação.',
          'Qual detalhe da gravação você conferiria antes de publicar?',
        ],
      },
    ],
    [
      'O que você quer encontrar aqui na próxima virada?',
      {
        sobral: [
          'Como filmar uma promessa de ano novo?',
          'Registre data e ponto de vista no cartão. Proponha voltar à mesma praça, no mesmo horário, em doze meses.',
          'Imagine que a promessa seja criar mais sombra na praça. Onde vamos ficar para fotografar? Que sinais mostrariam uma mudança quando voltarmos?',
          'Que lugar do seu bairro você filmaria de novo daqui a um ano?',
        ],
        honra: [
          'Quem vai saber se a promessa de janeiro foi cumprida?',
          'Escreva uma promessa numa folha. Dobre-a em três partes e acrescente a ação, a data e quem dará retorno.',
          'Prometi ajudar alguém. No cartão, marco a primeira visita e combino como escutar a pessoa depois. Ela é quem pode dizer se a visita fez diferença.',
          'Que promessa você pode transformar em compromisso nesta semana?',
        ],
        preservacao: [
          'Como guardar a memória de um rio por um ano?',
          'De um ponto seguro na margem, desenhe a linha da água no cartão. Anote a data, a hora e as condições do dia.',
          'Essa é uma observação do primeiro dia do ano. Para comparar as margens, vamos repetir o registro e guardar também o que mudou no clima.',
          'Que sinal do rio você acompanharia a cada mês?',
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
      'Comece pelo último quadro da experiência. Congele a cena e volte ao início.',
      'Exiba a pergunta em tela cheia. Dê ao público um instante para escolher uma resposta.',
    ][v];
    const ponte = [
      'Agora vamos testar outra ideia.',
      'Vamos voltar à busca de onde partimos.',
      'Guarde a resposta enquanto revemos a cena.',
    ][v];
    const trechos = {
      inicio: [abertura, gancho],
      tema: [
        v === 0
          ? 'Escreva “' + termo + '” sobre o primeiro plano. Marque o detalhe que merece atenção.'
          : imagem,
        'A busca foi “' + termo + '”. ' + ponte + ' ' + opcoes[(v + 1) % 3],
      ],
      teste: [plano, exemplo],
      origem: [
        'Mostre a seção ' + nome + ' do Realmetaverso. Destaque o trecho usado na adaptação.',
        'A ideia desta experiência vem de ' +
          nome +
          '. O que precisamos conferir antes de aplicá-la ao caso de hoje?',
      ],
      campo: [
        'Convide duas pessoas a assistir à abertura separadamente. Registre apenas as respostas autorizadas.',
        'O que você viu primeiro? Em que momento sua interpretação mudou? Vamos comparar as respostas sem antecipar o desfecho.',
      ],
      debate: [
        'Refaça a demonstração, variando só um detalhe. Exiba as duas tomadas lado a lado.',
        'Se mudarmos apenas esse detalhe, a conclusão continua de pé? Vamos observar onde as duas versões se separam.',
      ],
      fontes: [
        'Mostre a fonte, a data e o recorte. Identifique na tela o que foi encenado ou simulado.',
        'Voltemos à busca “' + termo + '”. O que conseguimos verificar e o que ainda depende de outra fonte?',
      ],
      fim: [
        'Retome a primeira imagem e deixe em tela o convite para explorar ' + nome + '.',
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
