"use strict";
(function () {
  const lore = globalThis.ArenaLore;
  const { characters, arenas } = globalThis.ArenaExpansion;
  const additions = [
    ["icaro", "O mapa de tecido", "Ícaro Senda examina um mapa aberto no parapeito de pedra, acima das pistas nas montanhas de Hélion.", "Ícaro dobra o tecido até fazer coincidir duas curvas. Do alto, a trilha mais curta parece óbvia. Lá embaixo, ele ainda precisa descobrir onde o chão cede."],
    ["ravi", "O som que falta", "Ravi Sílex, de cabelos prateados, escuta um disco de bronze em sua oficina, com um caderno aberto.", "A cada volta, uma nota desaparece. Ravi marca o intervalo no caderno e reconhece o instante exato em que a próxima runa vai acender."],
    ["ezra", "Órbitas na palma da mão", "Ezra Nox ajusta uma esfera armilar de bronze com um pequeno planeta azul diante dos anéis de Órion.", "Na oficina de navegação, Ezra inclina o planeta em miniatura. Uma pequena diferença de ângulo explica por que a equipe perdia tempo na volta final."],
    ["daron", "A espera na ponte", "Dáron Vale segura o bastão de bronze na entrada de uma ponte entre cascatas.", "O barulho das quedas de água abafa a voz dos colegas. Dáron espera pelo gesto combinado para iniciar a passagem do bastão."],
    ["cael", "A cartografia da água", "Cael Oris consulta um instrumento de anéis e luz verde entre pontes e cachoeiras de Lúmina.", "A água devolve a imagem de uma passagem que já se fechou. Cael corrige o mapa pelo movimento dos anéis e abre espaço para a próxima travessia."],
    ["teo", "Três sinais ao amanhecer", "Téo Áster usa traje marfim e pulseira com três luzes azuis no parapeito da Estação Aurora ao nascer do sol.", "Uma luz indica a largada, outra confirma a entrega. Téo espera a terceira, a que só aparece quando o último companheiro está em posição."],
    ["lina", "Sinal de maré", "Lina Maré ergue o braço com uma faixa vermelha junto às ondas e aos arcos de pedra do litoral.", "A névoa cobre a pista por um segundo. A faixa vermelha no pulso de Lina continua visível do outro lado do arco. É hora de acelerar."],
    ["yuna", "Entre a folha e o portal", "Yuna Lume observa um fio luminoso que liga uma gota sobre uma folha ao portal de um jardim noturno.", "Quando o vento para, uma gota treme. Yuna segue a luz até o portal e avisa o grupo antes que a travessia mude de direção."],
    ["sora", "O núcleo e a aurora", "Sora Quiral alinha um núcleo de luz entre duas cúpulas de bronze sob uma aurora verde.", "Na órbita mais fria, Sora aproxima as mãos até a luz se estabilizar. Por um instante, a pulsação do núcleo acompanha a da aurora."]
  ];
  const covers = [
    { id:"astra", name:"Circuito Astra", world:null, kind:"capas", fresh:true, image:"assets/astra.webp",
      alt:"Íria Vésper, Maia Brasa e Nara Vega sob um arco de bronze e uma estrela de rastro dourado.",
      description:"As três delegações se encontram antes da primeira prova. Da arquibancada, Íria, Maia e Nara veem o rastro de Astra riscar o céu do estádio." },
    { id:"hero", name:"O encontro dos três mundos", world:null, kind:"capas", image:"assets/hero.webp",
      alt:"Arena de basalto e bronze suspensa entre montanhas, portais esmeralda e um planeta no horizonte.",
      description:"Na primeira capa da Arena Infinita, as montanhas de Terra, os portais de Arcana e os anéis de Cosmos dividem o mesmo horizonte." }
  ];
  for (const athlete of characters) {
    lore.profiles[athlete.id].portraitId = athlete.id.split("-")[0] + "-retrato";
  }
  const portraits = additions.map(([key, title, alt, description]) => {
    const athlete = characters.find(c => c.id.startsWith(key + "-"));
    const id = lore.profiles[athlete.id].portraitId;
    return {id, name:`${athlete.name} · ${title}`, world:athlete.world, image:`assets/${id}.webp`,
      kind:"atletas", fresh:true, alt, description};
  });
  const legacy = lore.artworks.map(art => ({...art, kind:art.id.endsWith("-retrato") ? "atletas" : "lugares"}));
  lore.artworks = [covers[0], ...portraits, ...legacy.filter(art => art.kind === "atletas"),
    ...arenas.map(arena => ({...arena, kind:"arenas"})), ...legacy.filter(art => art.kind === "lugares"), covers[1]];
})();
