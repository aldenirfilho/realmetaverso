"use strict";

// Crônicas da Convergência: expansão ficcional autoral da Arena Infinita.
// Os lugares e acontecimentos abaixo pertencem ao universo do projeto.
globalThis.ArenaLore = {
  worlds: [
    {
      id: "terra",
      name: "Terra",
      title: "A coragem de dar o primeiro passo",
      capital: "Acrópole de Hélion",
      intro: "Entre montanhas de basalto e vales de luz dourada, Terra construiu suas cidades ao redor de pistas públicas. Aqui, disciplina significa voltar, observar e tentar de novo. Os atletas carregam faixas vermelhas como lembrança de quem os ajudou a começar. Na Acrópole de Hélion, o caminho para a arena atravessa oficinas, jardins e espaços de treino abertos a todos.",
      geography: "Terra reúne planaltos de pedra escura, desfiladeiros atravessados por passarelas e uma costa de marés lentas. Hélion ocupa uma elevação entre essas paisagens. Suas rampas conectam bairros em diferentes alturas; o relevo inspira os percursos de corrida, equilíbrio e revezamento.",
      culture: "Antes de cada prova, os participantes agradecem a alguém da equipe. Depois, compartilham uma descoberta do percurso, inclusive quando perdem. A arquitetura de inspiração espartana usa poucos materiais: basalto, bronze e tecido. A grandeza está nos espaços de encontro e na atenção dedicada ao treino.",
      institution: {
        name: "Escola do Primeiro Passo",
        description: "Uma escola de movimento e cooperação. Iniciantes e veteranos praticam o mesmo fundamento em ritmos diferentes. Cada mestre também apresenta algo que ainda está aprendendo."
      },
      principle: "Um avanço pequeno também merece ser reconhecido.",
      landmark: {
        id: "helion", image: "assets/helion.webp",
        name: "Acrópole de Hélion",
        alt: "Cidade monumental de basalto e bronze sobre montanhas, com pistas, terraços e estandartes vermelhos sob a luz do amanhecer.",
        description: "A capital de Terra abre suas praças para treinar, conviver e celebrar. As pistas acompanham o relevo e conduzem ao grande estádio."
      },
      sanctuary: {
        id: "escola-impulso", image: "assets/escola-impulso.webp",
        name: "Escola do Primeiro Passo",
        alt: "Terraços de treinamento em pedra e bronze, com pistas de equilíbrio, arcos e luz dourada entre montanhas.",
        description: "O lugar em que a jornada começa: observar a distância, encontrar o apoio e experimentar um movimento de cada vez."
      }
    },
    {
      id: "arcana",
      name: "Arcana",
      title: "Toda pergunta pode abrir um caminho",
      capital: "Cidade de Lúmina",
      intro: "Arcana floresce entre canais esmeralda, jardins suspensos e arcos que respondem a sequências de luz. Sua magia nasce da relação entre símbolos, atenção e intenção compartilhada. Ninguém conhece todos os caminhos. Na Cidade de Lúmina, bibliotecas guardam mapas corretos ao lado de tentativas abandonadas: cada registro permite entender por que uma passagem se abriu, mudou ou permaneceu fechada.",
      geography: "Ilhas de pedra escura se distribuem por um vale de névoa luminosa. Pontes e portais conectam seus bairros, mas cada passagem exige uma combinação conhecida. Canais refletem as torres de Lúmina e ajudam os viajantes a reconhecer os marcos fixos de uma paisagem mutável.",
      culture: "Os habitantes recebem uma boa pergunta com o mesmo respeito dedicado a uma resposta. Mapas levam o nome de todos que ajudaram a corrigi-los. Nas praças, jogos de símbolos convidam desconhecidos a colaborar. A fé aparece como confiança no encontro, acompanhada de observação e cuidado.",
      institution: {
        name: "Biblioteca dos Caminhos",
        description: "Um arquivo vivo de rotas, padrões e descobertas. Seus leitores anotam o que viram, o que supõem e o que ainda precisam testar. Nenhuma hipótese ganha o lugar de certeza apenas por ser bonita."
      },
      principle: "A curiosidade cresce quando encontra espaço para perguntar.",
      landmark: {
        id: "lumina", image: "assets/lumina.webp",
        name: "Cidade de Lúmina",
        alt: "Cidade fantástica entre canais esmeralda e pontes de pedra, com torres, jardins e grandes arcos de bronze iluminados.",
        description: "A capital de Arcana reúne pontes, jardins e portais. Cada bairro guarda uma pergunta que seus habitantes continuam investigando."
      },
      sanctuary: {
        id: "biblioteca-caminhos", image: "assets/biblioteca-caminhos.webp",
        name: "Biblioteca dos Caminhos",
        alt: "Biblioteca monumental de pedra e bronze com galerias, livros e padrões luminosos em verde esmeralda.",
        description: "Mapas e registros preservam descobertas e tentativas. A biblioteca ensina a distinguir uma pista observada de uma conclusão ainda em construção."
      }
    },
    {
      id: "cosmos",
      name: "Cosmos",
      title: "Encontrar o ritmo entre as estrelas",
      capital: "Porto de Asterion",
      intro: "Cosmos é uma rede de habitats e pistas orbitais ao redor de um planeta azul. Seus moradores aprenderam a planejar movimentos em grandes distâncias e a valorizar cada mensagem recebida. O Porto de Asterion acolhe navegadores, equipes e viajantes. Atrás das janelas panorâmicas, trajetórias luminosas lembram que chegar depende tanto do próprio controle quanto da coordenação com quem espera.",
      geography: "Estações conectadas por rotas de navegação formam os bairros de Cosmos. Asterion ocupa o ponto de encontro dessas viagens. Jardins internos e mirantes acompanham o horizonte curvo do planeta; mais adiante, anéis esportivos e plataformas de revezamento desenham percursos no espaço.",
      culture: "Uma passagem só termina quando quem recebe confirma que está pronto. Essa regra orienta provas, oficinas e viagens. Os habitantes guardam mensagens de agradecimento em pequenos arquivos de luz. Em cerimônias públicas, celebram também as pessoas que organizaram, orientaram e mantiveram os encontros possíveis.",
      institution: {
        name: "Observatório das Marés",
        description: "Um centro de estudo das trajetórias e dos ciclos de luz do planeta. Seus navegadores ensaiam percursos, comparam previsões e aprendem a ajustar uma rota quando a observação muda."
      },
      principle: "Controle e cooperação sustentam a mesma viagem.",
      landmark: {
        id: "asterion", image: "assets/asterion.webp",
        name: "Porto de Asterion",
        alt: "Porto orbital monumental em bronze, azul e ciano, com plataformas, anéis e um grande planeta azul no horizonte.",
        description: "O porto reúne caminhos de toda a rede orbital. Suas docas recebem equipes dos três mundos para a temporada da Convergência."
      },
      sanctuary: {
        id: "observatorio-mares", image: "assets/observatorio-mares.webp",
        name: "Observatório das Marés",
        alt: "Observatório espacial de bronze e vidro voltado para um planeta azul, com instrumentos e trajetórias de luz ciano.",
        description: "Um lugar de estudo e contemplação. Aqui, pilotos observam o horizonte, ensaiam manobras e escutam os relatos de outros navegadores."
      }
    }
  ],

  profiles: {
    "maia-brasa": {
      origin: "Maia cresceu nas escadarias de Hélion, acompanhando a avó na entrega de tecidos entre os terraços. Aprendeu a escolher cada apoio antes de correr. Na Escola do Primeiro Passo, descobriu que sua velocidade ganhava força quando vinha acompanhada de uma pausa para observar.",
      technique: { name: "Passo de Brasa", description: "Alterna impulsos curtos e apoios precisos para atravessar obstáculos sem perder a direção." },
      challenge: "Quando se entusiasma, antecipa a largada mentalmente e deixa de ouvir parte das instruções. Seu treino atual começa com três instantes de observação antes do movimento.",
      bond: { characterId: "icaro-senda", text: "Ícaro revela rotas que Maia ainda não percebeu. Ela o ajuda a transformar um bom plano em movimento. A amizade nasceu de treinos em que trocaram suas especialidades." },
      ambition: "Criar percursos de iniciação nos bairros afastados de Hélion, para que mais pessoas descubram o prazer do movimento perto de casa.",
      motto: "Meu próximo passo começa naquilo que observo.",
      portraitId: "maia-retrato"
    },
    "icaro-senda": {
      origin: "Filho de restauradores de passarelas, Ícaro aprendeu a estudar o terreno antes de atravessá-lo. Desenhava atalhos em pedaços de tecido e testava cada um nos treinos. Chegou ao Estádio de Basalto com um caderno cheio de rotas e a disposição de corrigir qualquer delas.",
      technique: { name: "Linha de Apoio", description: "Identifica uma sequência estável de pontos de contato e adapta o percurso ao obstáculo seguinte." },
      challenge: "Pode continuar comparando caminhos quando já possui informação suficiente para escolher. Pratica decisões simples, seguidas de ajustes durante a execução.",
      bond: { characterId: "cael-oris", text: "Cael compartilha sua paixão por mapas. Os dois descobriram que uma rota útil precisa explicar também onde alguém pode se confundir." },
      ambition: "Construir um atlas de percursos com alternativas para diferentes estilos de participação, começando pelas arenas que conectam Terra e Arcana.",
      motto: "Um bom caminho deixa espaço para aprender.",
      portraitId: null
    },
    "daron-vale": {
      origin: "Dáron veio dos vales onde longas passarelas conectam comunidades. Desde cedo participou de equipes que transportavam suprimentos em etapas. Aprendeu a oferecer um ritmo constante a quem vinha depois. Na arena, encontrou uma forma de celebrar esse trabalho compartilhado sem apagar as diferenças entre os corredores.",
      technique: { name: "Ritmo de Pedra", description: "Mantém uma cadência previsível e anuncia a aproximação para preparar uma troca de bastão estável." },
      challenge: "Costuma assumir mais etapas do que precisa. Está aprendendo a pedir apoio e a confiar que outra pessoa pode sustentar o ritmo de um jeito diferente.",
      bond: { characterId: "lina-mare", text: "Lina percebe quando Dáron acelera para compensar alguém. Ela o lembra de conversar com a equipe antes de carregar a prova sozinho." },
      ambition: "Organizar encontros entre equipes iniciantes e experientes, onde a qualidade da comunicação receba tanta atenção quanto a linha de chegada.",
      motto: "Chegar junto começa muito antes do final.",
      portraitId: null
    },
    "lina-mare": {
      origin: "Lina cresceu perto da costa de Terra, entre pontes que mudavam de aparência conforme a luz e a maré. Nas festas locais, coordenava pequenos revezamentos. Sua atenção aos gestos dos colegas chamou a Escola do Primeiro Passo, que a convidou a desenvolver novas formas de passagem.",
      technique: { name: "Janela da Maré", description: "Combina um sinal claro e um pequeno ajuste de velocidade para alinhar quem entrega e quem recebe o bastão." },
      challenge: "Às vezes tenta prever todos os gestos dos parceiros. Treina a perguntar o que eles precisam e a esperar a confirmação antes de decidir por eles.",
      bond: { characterId: "sora-quiral", text: "Sora reconheceu na passagem de bastão a mesma atenção exigida pelo núcleo estelar. As duas criaram um vocabulário simples de sinais para treinos entre mundos." },
      ambition: "Transformar os sinais compartilhados em jogos de cooperação para visitantes que chegam à arena sem conhecer a língua ou os costumes de Terra.",
      motto: "A passagem acontece entre duas atenções.",
      portraitId: null
    },
    "iria-vesper": {
      origin: "Íria começou na Biblioteca dos Caminhos reorganizando mapas que pareciam contraditórios. Percebeu que alguns registravam horários e condições diferentes. Desde então, pergunta pelo contexto de cada símbolo. No Círculo das Runas, sua força vem de observar relações antes de escolher uma combinação.",
      technique: { name: "Leitura do Intervalo", description: "Compara a posição dos símbolos e os espaços entre eles para descobrir a regra de uma sequência." },
      challenge: "Quando encontra uma hipótese elegante, pode se apegar a ela. Mantém o hábito de procurar uma pista que poderia mostrar que sua primeira interpretação estava errada.",
      bond: { characterId: "ravi-silex", text: "Ravi guarda os detalhes das tentativas anteriores. Íria organiza as relações entre elas. Juntos, transformam anotações dispersas em perguntas que podem ser testadas." },
      ambition: "Abrir uma sala de perguntas na biblioteca, onde ninguém precise conhecer a linguagem das runas para começar a investigar um mistério.",
      motto: "A pergunta certa também ilumina.",
      portraitId: "iria-retrato"
    },
    "ravi-silex": {
      origin: "Ravi aprendeu os primeiros padrões ouvindo os artesãos de Lúmina marcarem ritmos em peças de bronze. Na biblioteca, começou a registrar as variações desses sons. Seu caderno reúne desenhos, sequências e pequenas correções que outras pessoas teriam esquecido depois de uma tentativa frustrada.",
      technique: { name: "Eco de Sílex", description: "Recupera combinações anteriores, identifica o elemento que mudou e reduz as possibilidades da próxima jogada." },
      challenge: "Lembrar uma solução antiga pode levá-lo a aplicá-la cedo demais. Seu desafio é verificar o que permanece igual e o que exige uma resposta nova.",
      bond: { characterId: "ezra-nox", text: "Ezra trouxe registros de trajetórias orbitais. Ravi reconheceu sequências familiares, mas aprendeu com ele que uma semelhança visual não garante a mesma regra." },
      ambition: "Criar um arquivo acessível de tentativas comentadas, mostrando como cada ajuste ajuda a construir conhecimento compartilhado entre os três mundos.",
      motto: "Até a tentativa que falha deixa uma pista.",
      portraitId: null
    },
    "cael-oris": {
      origin: "Cael cresceu entre os bairros suspensos de Arcana. Gostava de acompanhar visitantes e ouvir onde haviam se perdido. Seus primeiros mapas nasceram dessas conversas. Ao entrar no Santuário dos Portais, decidiu registrar tanto as conexões luminosas quanto os pontos em que uma orientação precisava ser mais clara.",
      technique: { name: "Traço de Retorno", description: "Mantém um marco de referência em cada travessia, permitindo conferir a sequência e revisar uma escolha." },
      challenge: "Seu desejo de prever todas as rotas pode tornar o mapa difícil de ler. Aprende a destacar primeiro o caminho necessário e revelar os detalhes aos poucos.",
      bond: { characterId: "yuna-lume", text: "Yuna observa mudanças que os mapas de Cael ainda não registraram. Ele transforma suas descobertas em orientações que outros viajantes conseguem seguir." },
      ambition: "Concluir um mapa de acolhimento da Convergência, com rotas curtas, marcos visuais e explicações úteis para quem visita outro mundo pela primeira vez.",
      motto: "Uma rota só fica completa quando alguém consegue usá-la.",
      portraitId: null
    },
    "yuna-lume": {
      origin: "Yuna ajudava a cuidar dos jardins próximos aos portais de Lúmina. Ali percebeu pequenas mudanças de brilho antes de cada abertura. Passou a comparar essas observações com os registros da biblioteca. A curiosidade a levou aos torneios, onde testa suas percepções diante de sequências novas.",
      technique: { name: "Fio de Lume", description: "Acompanha diferenças de cor, posição e repetição para localizar a pista que conecta duas passagens." },
      challenge: "O detalhe mais bonito pode chamar sua atenção sem ser o mais relevante. Ela pratica descrever a regra do desafio antes de seguir uma nova pista.",
      bond: { characterId: "maia-brasa", text: "Maia ensinou Yuna a observar o apoio antes do salto. Yuna mostrou a Maia como uma pausa curta pode revelar algo que a velocidade esconde." },
      ambition: "Criar jardins de descoberta ao redor da arena, com pequenas perguntas visuais que possam ser exploradas em companhia e sem pressa.",
      motto: "Há caminhos que aparecem quando prestamos atenção.",
      portraitId: null
    },
    "nara-vega": {
      origin: "Nara cresceu nos mirantes de Asterion, observando equipes atravessarem os anéis de treino. Começou como aprendiz no Observatório das Marés, comparando trajetórias previstas e realizadas. Descobriu que um pequeno ajuste feito a tempo preservava mais opções do que uma grande correção no último instante.",
      technique: { name: "Curva de Vega", description: "Antecipa o próximo anel e ajusta a direção gradualmente para manter uma trajetória contínua." },
      challenge: "Diante de uma rota desconhecida, tende a querer controlar cada detalhe. Seu treino inclui ouvir o navegador e deixar margem para adaptar o plano.",
      bond: { characterId: "ezra-nox", text: "Ezra compara os caminhos possíveis; Nara sente o momento de corrigir o movimento. A dupla trabalha para transformar observações longas em sinais curtos e claros." },
      ambition: "Criar um circuito de acolhimento em Asterion, para que visitantes dos outros mundos experimentem a navegação orbital em etapas compreensíveis.",
      motto: "A próxima curva começa antes do próximo anel.",
      portraitId: "nara-retrato"
    },
    "ezra-nox": {
      origin: "Ezra organizava registros de viagem no Porto de Asterion. Percebeu que mapas semelhantes podiam esconder ritmos muito diferentes. Ao estudar navegação, passou a combinar desenho e tempo. Nos Anéis de Órion, participa com a atenção de quem prepara uma boa pergunta para o trecho seguinte.",
      technique: { name: "Janela de Órbita", description: "Compara a sequência dos anéis e identifica o momento de iniciar uma mudança de direção sem apertar o percurso seguinte." },
      challenge: "Quando explica um plano, pode oferecer detalhes demais de uma vez. Está aprendendo a separar a decisão imediata das informações que só serão úteis adiante.",
      bond: { characterId: "iria-vesper", text: "Íria o ajuda a formular hipóteses mais claras. Ezra lhe mostra como registrar a ordem dos acontecimentos muda a interpretação de um padrão." },
      ambition: "Construir um atlas comentado de rotas esportivas, em que cada caminho inclua as perguntas feitas e os ajustes descobertos por diferentes equipes.",
      motto: "Planejar é preparar espaço para a próxima escolha.",
      portraitId: null
    },
    "teo-aster": {
      origin: "Téo acompanhava a distribuição de materiais entre as estações de Cosmos. Gostava de descobrir onde uma entrega havia parado e quem precisava de informação. Levou essa atenção à Estação Aurora, onde cada etapa da estafeta depende de uma pessoa preparada para receber o núcleo de luz.",
      technique: { name: "Constelação de Passagens", description: "Organiza a ordem das etapas, confirma os responsáveis e mantém cada participante informado sobre a próxima transferência." },
      challenge: "Pode transformar a vontade de ajudar em excesso de orientações. Procura combinar poucos sinais com a equipe e confiar nas decisões de quem está na etapa.",
      bond: { characterId: "daron-vale", text: "Dáron entende a importância de manter o ritmo para o próximo. Téo o ajuda a dividir responsabilidades; Dáron o lembra de escutar a experiência de cada participante." },
      ambition: "Organizar uma estafeta de encontro em que equipes dos três mundos pratiquem juntas antes de competir e registrem o que aprenderam umas com as outras.",
      motto: "A rede acende quando cada pessoa encontra seu lugar.",
      portraitId: null
    },
    "sora-quiral": {
      origin: "Sora aprendeu a trabalhar com mecanismos de transferência nas oficinas de Asterion. Gostava do instante em que duas partes se alinhavam sem esforço. Na Estação Aurora, descobriu uma versão humana desse encontro: observar o parceiro, ajustar o ritmo e reconhecer o momento de entregar o núcleo.",
      technique: { name: "Encontro de Aurora", description: "Alinha posição e ritmo, recebe a confirmação do parceiro e conclui a transferência do núcleo em um movimento contínuo." },
      challenge: "Por receio de interromper o fluxo, às vezes demora a pedir uma pausa. Treina sinais claros para avisar quando precisa reorganizar a passagem.",
      bond: { characterId: "lina-mare", text: "Lina compartilha sua atenção ao momento da troca. As duas aproximam técnicas de Terra e Cosmos e lembram à equipe que receber também é uma ação." },
      ambition: "Criar oficinas abertas de cooperação, usando jogos simples de passagem para aproximar visitantes que ainda não conhecem as provas da Arena Infinita.",
      motto: "Receber bem também faz a jornada avançar.",
      portraitId: null
    }
  },

  chapters: [
    {
      id: "caminhos-separados", number: "01",
      title: "Quando os caminhos ainda eram separados",
      subtitle: "Três mundos aprendiam a mesma coisa de maneiras diferentes.",
      paragraphs: [
        "Em Hélion, Maia repetia um salto que parecia simples. O problema surgia na chegada: sobrava velocidade e faltava espaço para o passo seguinte. Ícaro desenhou uma linha na pedra e pediu que ela olhasse para além do obstáculo. Naquele treino, nenhum recorde foi anunciado. Ainda assim, os dois voltaram para casa com uma descoberta que não teriam feito sozinhos.",
        "Em Lúmina, Íria encontrou dois mapas que descreviam a mesma ponte de maneiras diferentes. Ravi procurou os registros anteriores. Uma anotação esquecida revelou que os autores haviam observado a passagem em momentos distintos. A biblioteca ganhou uma explicação nova e preservou os dois desenhos. Ao lado deles, alguém escreveu uma pergunta para quem chegasse depois.",
        "Muito longe dali, Nara e Ezra comparavam uma trajetória prevista com a curva realmente percorrida. O ajuste necessário era pequeno, mas mudava todo o trecho seguinte. Terra, Arcana e Cosmos ainda não compartilhavam uma arena. Mesmo assim, nas três paisagens, alguém começava a perceber que observar, experimentar e escutar podiam transformar o caminho. A Convergência nasceria dessa disposição antes de receber um nome."
      ]
    },
    {
      id: "primeira-passagem", number: "02",
      title: "A primeira passagem",
      subtitle: "O portal abriu quando as pistas puderam ser compartilhadas.",
      paragraphs: [
        "Yuna percebeu um brilho incomum no reflexo de um canal de Lúmina. O desenho se repetia, mas faltava uma parte. Cael registrou a sequência e deixou espaço no mapa para o que ainda não compreendiam. Na mesma época, marcas semelhantes apareceram em um arco de Hélion e nos instrumentos do Observatório das Marés. Cada mundo guardava um fragmento do padrão.",
        "A primeira troca foi uma sequência de luz. Depois vieram intervalos, formas e sinais de confirmação. Íria sugeriu que ninguém completasse o desenho apenas por intuição. Ezra organizou os registros; Ravi comparou as repetições. Maia e Nara ajudaram a testar o ritmo necessário. Quando as três partes encontraram a mesma ordem, o interior do arco mostrou uma praça que não pertencia a nenhum dos mapas conhecidos.",
        "Cael atravessou primeiro acompanhado de Yuna. Do outro lado, encontrou representantes dos outros mundos esperando junto a uma pedra circular. Não havia uma voz para anunciar o destino daquele lugar. Eles escolheram começar com apresentações, água e tempo para perguntar. A primeira passagem permaneceu aberta porque cada equipe confirmou que estava pronta para receber a seguinte."
      ]
    },
    {
      id: "pacto-convergencia", number: "03",
      title: "O Pacto da Convergência",
      subtitle: "Antes das provas, vieram os acordos que tornariam o encontro possível.",
      paragraphs: [
        "A praça entre mundos logo recebeu pistas, mesas de símbolos e modelos de anéis. Cada grupo queria mostrar o que sabia fazer. As primeiras experiências trouxeram entusiasmo e confusão: um gesto de largada em Terra parecia um pedido de espera em Cosmos. Lina propôs interromper o treino e ouvir quem havia entendido a situação de outro modo. Sora confirmou que também precisava de um sinal mais claro.",
        "Durante vários encontros, as equipes escreveram acordos curtos. Explicar a regra antes da prova. Permitir perguntas. Reconhecer a contribuição de quem prepara o caminho. Rever uma decisão quando surgisse informação nova. Dáron pediu que cooperação tivesse lugar entre as conquistas celebradas. Téo sugeriu registrar os acordos em cada arena, para que nenhum visitante dependesse de adivinhar os costumes de outro mundo.",
        "O documento recebeu o nome de Pacto da Convergência. A confiança que o sustentava incluía espaço para dúvida, cuidado e reparação. Em agradecimento, cada delegação ofereceu algo à praça: pedra para os caminhos, bronze para os arcos e luz para orientar as passagens. A Arena Infinita começou a ganhar forma, acompanhada da responsabilidade de acolher quem ainda chegaria."
      ]
    },
    {
      id: "primeira-copa", number: "04",
      title: "O dia em que a arena se abriu",
      subtitle: "A primeira Copa começa com doze histórias e muitas possibilidades.",
      paragraphs: [
        "Na abertura da Copa dos Três Mundos, as arquibancadas observaram algo incomum: os representantes entraram acompanhados pelas pessoas que os haviam ajudado a treinar. Havia mestres, cartógrafos, artesãos e companheiros de equipe. Maia reconheceu o tecido vermelho de sua primeira faixa. Íria viu leitores da biblioteca carregando pequenos cadernos. Nara encontrou, entre as luzes do porto, os sinais de saudação do observatório.",
        "As seis arenas apresentaram desafios diferentes. Basalto pedia agilidade; Horizonte, uma passagem bem combinada. Runas e Portais convidavam a comparar pistas. Órion exigia controle da trajetória, enquanto Aurora dependia da coordenação entre as etapas. Nenhuma habilidade resolveria tudo. Antes da primeira rodada, os participantes circularam pelos espaços e puderam perguntar, observar e conhecer as regras que encontrariam.",
        "Este capítulo termina com a abertura dos portões. O resultado da Copa será construído em cada simulação: a combinação da arena, dos participantes e do código do torneio produz uma disputa própria. As crônicas preservam o encontro que tornou as provas possíveis. Na arquibancada ou na pista, cada visitante recebe o mesmo convite: descobrir uma história, experimentar um desafio e reconhecer quem ajudou a jornada a avançar."
      ]
    }
  ],

  artworks: [
    { id: "helion", name: "Acrópole de Hélion", world: "terra", image: "assets/helion.webp", alt: "Cidade de basalto e bronze entre montanhas, com terraços e estandartes vermelhos ao amanhecer.", description: "A capital de Terra integra pistas, praças e oficinas. Seus caminhos levam ao Estádio de Basalto e aos espaços públicos de treino." },
    { id: "escola-impulso", name: "Escola do Primeiro Passo", world: "terra", image: "assets/escola-impulso.webp", alt: "Terraços de treinamento com pistas de pedra, arcos de bronze e luz dourada entre montanhas.", description: "Na escola de Hélion, cada fundamento pode ser praticado em ritmos diferentes. A atenção ao movimento começa antes da largada." },
    { id: "lumina", name: "Cidade de Lúmina", world: "arcana", image: "assets/lumina.webp", alt: "Cidade fantástica com canais esmeralda, pontes de pedra, jardins e portais de bronze iluminados.", description: "A capital de Arcana acolhe viajantes e perguntas. Seus portais conectam bairros que preservam descobertas, mapas e histórias compartilhadas." },
    { id: "biblioteca-caminhos", name: "Biblioteca dos Caminhos", world: "arcana", image: "assets/biblioteca-caminhos.webp", alt: "Biblioteca monumental com galerias de pedra, detalhes em bronze e símbolos de luz esmeralda.", description: "Um arquivo de percursos e tentativas, onde Íria e Ravi estudam padrões. Cada registro deixa espaço para uma observação futura." },
    { id: "asterion", name: "Porto de Asterion", world: "cosmos", image: "assets/asterion.webp", alt: "Porto espacial com plataformas de bronze, luz ciano e um grande planeta azul no horizonte.", description: "O ponto de encontro da rede orbital de Cosmos recebe equipes e visitantes. Daqui partem os caminhos para Órion e Aurora." },
    { id: "observatorio-mares", name: "Observatório das Marés", world: "cosmos", image: "assets/observatorio-mares.webp", alt: "Observatório de bronze e vidro diante de um planeta azul, com instrumentos e trajetórias luminosas.", description: "Navegadores comparam previsões e observações neste centro de estudo. O horizonte convida a planejar a próxima curva e contemplar a viagem." },
    { id: "maia-retrato", name: "Maia Brasa · O primeiro impulso", world: "terra", image: "assets/maia-retrato.webp", alt: "Maia Brasa, atleta negra adulta com tranças presas, faixa vermelha e traje esportivo vermelho, em um cenário de pedra e bronze.", description: "A velocista de Hélion combina coragem e atenção aos apoios. Sua história começa nas escadarias da cidade e continua a cada treino no Estádio de Basalto." },
    { id: "iria-retrato", name: "Íria Vésper · A pergunta que ilumina", world: "arcana", image: "assets/iria-retrato.webp", alt: "Íria Vésper, mulher adulta de pele morena e cabelos curtos cacheados, com manto esmeralda entre símbolos luminosos e estruturas de bronze.", description: "A estrategista de Arcana observa o espaço entre os símbolos. Cada pista pode mudar sua hipótese e abrir uma pergunta mais interessante." },
    { id: "nara-retrato", name: "Nara Vega · Antes da próxima curva", world: "cosmos", image: "assets/nara-retrato.webp", alt: "Nara Vega, mulher adulta de pele morena e cabelos pretos curtos, em traje espacial azul e ciano diante de estruturas orbitais.", description: "A piloto de Cosmos antecipa o percurso e ajusta a trajetória com precisão. Seu olhar acompanha o próximo anel, sem perder a conexão com a equipe." }
  ]
};
