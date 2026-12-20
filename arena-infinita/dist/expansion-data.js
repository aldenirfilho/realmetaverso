"use strict";

// Expansão autoral da Arena Infinita. Atributos ficcionais para a simulação.
globalThis.ArenaExpansion = {
  characters: [
    {
      id: "maia-brasa", name: "Maia Brasa", world: "terra",
      role: "Velocista de precisão",
      bio: "Lê a pista antes de acelerar. Transforma saltos e mudanças de direção em movimentos curtos, firmes e precisos.",
      arena: "basalto",
      stats: { agility: 90, strategy: 66, control: 74, teamwork: 70 }
    },
    {
      id: "icaro-senda", name: "Ícaro Senda", world: "terra",
      role: "Explorador de percursos",
      bio: "Encontra passagens entre os obstáculos e ajusta cada apoio. Prefere uma rota bem executada a um salto sem direção.",
      arena: "basalto",
      stats: { agility: 86, strategy: 72, control: 82, teamwork: 60 }
    },
    {
      id: "daron-vale", name: "Dáron Vale", world: "terra",
      role: "Guardião do revezamento",
      bio: "Sustenta o ritmo nos trechos longos e prepara a próxima troca. Para ele, a chegada começa no cuidado com o companheiro.",
      arena: "horizonte",
      stats: { agility: 74, strategy: 68, control: 70, teamwork: 88 }
    },
    {
      id: "lina-mare", name: "Lina Maré", world: "terra",
      role: "Coordenadora de passagens",
      bio: "Percebe o instante certo de receber e entregar o bastão. Liga etapas diferentes com comunicação e ritmo compartilhado.",
      arena: "horizonte",
      stats: { agility: 78, strategy: 76, control: 62, teamwork: 84 }
    },
    {
      id: "iria-vesper", name: "Íria Vésper", world: "arcana",
      role: "Estrategista das runas",
      bio: "Observa relações entre símbolos antes de escolher uma sequência. Uma pista discreta costuma mudar toda a sua jogada.",
      arena: "runas",
      stats: { agility: 60, strategy: 90, control: 82, teamwork: 68 }
    },
    {
      id: "ravi-silex", name: "Ravi Sílex", world: "arcana",
      role: "Intérprete de padrões",
      bio: "Guarda as combinações já tentadas e reconhece o que mudou. Usa a memória para encontrar novas respostas aos enigmas.",
      arena: "runas",
      stats: { agility: 64, strategy: 88, control: 72, teamwork: 76 }
    },
    {
      id: "cael-oris", name: "Cael Oris", world: "arcana",
      role: "Cartógrafo de portais",
      bio: "Desenha caminhos possíveis e compara cada um com as pistas. Avança quando a sequência faz sentido, mesmo que exija voltar.",
      arena: "portais",
      stats: { agility: 70, strategy: 84, control: 80, teamwork: 66 }
    },
    {
      id: "yuna-lume", name: "Yuna Lume", world: "arcana",
      role: "Observadora de travessias",
      bio: "Nota detalhes de luz, posição e repetição nas passagens. Sua curiosidade revela conexões que pareciam escondidas.",
      arena: "portais",
      stats: { agility: 80, strategy: 86, control: 74, teamwork: 60 }
    },
    {
      id: "nara-vega", name: "Nara Vega", world: "cosmos",
      role: "Piloto de precisão",
      bio: "Antecipa curvas entre os anéis e corrige a trajetória com movimentos mínimos. Seu melhor recurso é manter o controle.",
      arena: "orion",
      stats: { agility: 78, strategy: 72, control: 90, teamwork: 60 }
    },
    {
      id: "ezra-nox", name: "Ezra Nox", world: "cosmos",
      role: "Navegador orbital",
      bio: "Estuda a sequência de anéis e encontra espaço para manobrar. Combina planejamento e estabilidade nas órbitas mais estreitas.",
      arena: "orion",
      stats: { agility: 68, strategy: 80, control: 88, teamwork: 64 }
    },
    {
      id: "teo-aster", name: "Téo Áster", world: "cosmos",
      role: "Coordenador estelar",
      bio: "Organiza a ordem das estações e acompanha cada transferência. Busca uma rede em que todos tenham parte na conquista.",
      arena: "aurora",
      stats: { agility: 66, strategy: 80, control: 68, teamwork: 86 }
    },
    {
      id: "sora-quiral", name: "Sora Quiral", world: "cosmos",
      role: "Condutora do núcleo",
      bio: "Sincroniza o recebimento e a entrega do núcleo luminoso. Sua atenção aos parceiros mantém a estafeta em movimento.",
      arena: "aurora",
      stats: { agility: 60, strategy: 78, control: 78, teamwork: 84 }
    }
  ],
  arenas: [
    {
      id: "basalto", name: "Estádio de Basalto", world: "terra",
      sport: "circuito-impulso", image: "assets/basalto.webp",
      alt: "Maia Brasa e Ícaro Senda em um estádio de pedra escura e bronze, com pista e obstáculos iluminados pelo amanhecer.",
      description: "Pistas de pedra, plataformas de salto e mudanças de direção. Uma arena monumental para combinar impulso, equilíbrio e precisão.",
      focus: "agility"
    },
    {
      id: "horizonte", name: "Passarela do Horizonte", world: "terra",
      sport: "revezamento-horizonte", image: "assets/horizonte.webp",
      alt: "Dáron Vale e Lina Maré coordenam a passagem de um bastão de bronze em uma pista elevada entre estruturas de pedra.",
      description: "Passarelas conectam trechos de corrida e zonas de troca. A conquista depende do ritmo que cada participante oferece ao próximo.",
      focus: "teamwork"
    },
    {
      id: "runas", name: "Círculo das Runas", world: "arcana",
      sport: "duelo-runas", image: "assets/runas.webp",
      alt: "Íria Vésper e Ravi Sílex observam símbolos luminosos em uma arena circular de basalto, bronze e luz esmeralda.",
      description: "Símbolos acendem no piso de um anfiteatro circular. Cada rodada convida a observar padrões e testar uma combinação diferente.",
      focus: "strategy"
    },
    {
      id: "portais", name: "Santuário dos Portais", world: "arcana",
      sport: "travessia-portais", image: "assets/portais.webp",
      alt: "Cael Oris e Yuna Lume percorrem um santuário de pontes e grandes portais de bronze iluminados em verde e dourado.",
      description: "Pontes suspensas ligam passagens luminosas. As pistas revelam a sequência capaz de conectar o início da jornada ao outro lado.",
      focus: "strategy"
    },
    {
      id: "orion", name: "Anéis de Órion", world: "cosmos",
      sport: "slalom-orbital", image: "assets/orion.webp",
      alt: "Nara Vega e Ezra Nox, em trajes espaciais, diante de uma sequência de anéis orbitais com um planeta ao fundo.",
      description: "Arcos de bronze e titânio desenham uma pista diante de um planeta. Antecipar cada curva preserva a continuidade da trajetória.",
      focus: "control"
    },
    {
      id: "aurora", name: "Estação Aurora", world: "cosmos",
      sport: "estafeta-estelar", image: "assets/aurora.webp",
      alt: "Téo Áster e Sora Quiral transferem um núcleo luminoso em uma estação orbital, cercados por plataformas e luz azul.",
      description: "Plataformas orbitais aguardam a passagem de um núcleo de luz. Uma sequência coordenada acende a rede inteira de estações.",
      focus: "teamwork"
    }
  ]
};
