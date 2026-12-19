// Custos de referência históricos em reais. Cada bolsa equivale a 12 parcelas.
(function (root) {
  const urls = [
  "https://www.gov.br/secom/pt-br/assuntos/noticias-regionalizadas/ambulancias-samu-192/2025/rio-grande-do-sul-ganha-111-novas-ambulancias-do-samu-para-renovacao-da-frota-e-ampliacao-do-servico",
  "https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2025/07/com-pe-de-meia-matriculas-em-licenciaturas-crescem-60-entre-estudantes-com-alto-desempenho-no-enem/",
  "https://www.passos.mg.gov.br/portal/noticias/0/3/3827/prefeitura-entrega-duas-novas-viaturas-para-reforco-das-forcas-de-seguranca-do-municipio",
  "https://caixanoticias.caixa.gov.br/Paginas/Not%C3%ADcias/2025/09-SETEMBRO/CAIXA-Al%C3%A9m-dos-N%C3%BAmeros-o-esporte-impulsiona-o-futuro.aspx",
  "https://www.gov.br/cnpq/pt-br/acesso-a-informacao/bolsas-e-auxilios/copy_of_modalidades/tabela-de-valores-no-pais",
  "https://www.agenciabrasilia.df.gov.br/w/projeto-impulsiona-nova-missao-espacial-para-monitoramento-do-cerrado",
  "https://www.gov.br/cnpq/pt-br/acesso-a-informacao/acoes-e-programas/programas/programas-ict/pibiti",
  "https://www.investor.gov/introduction-investing/investing-basics/glossary/market-capitalization",
  "https://www.gov.br/investidor/pt-br/investir/como-investir/ofertas-publicas-de-distribuicao/oferta-primaria-x-secundaria",
  "https://www.investor.gov/introduction-investing/investing-basics/glossary/liquidity-or-marketability",
  "https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks"
];
  const areas = [
    {
      name: 'Saúde', cost: 469800, singular:'ambulância de suporte avançado', plural:'ambulâncias de suporte avançado',
      example:'Atendimento de urgência', origin:'Secom · SAMU 192, março de 2025',
      price:'Uma das 86 unidades de suporte avançado do lote federal custou R$ 469.800. O preço de uma ambulância básica no mesmo anúncio era diferente.',
      scope:'A compra do veículo exige uma base com equipe, regulação e verba para insumos, combustível e manutenção.',
      action:'Priorizar regiões em que o socorro demora mais. Confirmar a escala dos profissionais antes de entregar as chaves.',
      indicator:'Tempo de chegada nos 10% de chamados mais demorados, por região e gravidade. Acompanhar também as horas de veículo parado.'
    },
    {
      name:'Educação', cost:12600, singular:'bolsa anual de licenciatura', plural:'bolsas anuais de licenciatura',
      example:'Formação de professores', origin:'Secom · Pé-de-Meia Licenciaturas, julho de 2025',
      price:'Doze parcelas de R$ 1.050 somam R$ 12.600. Na referência federal, R$ 700 ficam disponíveis por mês e R$ 350 vão para uma poupança condicionada à conclusão do curso e ao ingresso na rede pública.',
      scope:'É o auxílio de um ano. Permanência até a formatura, infraestrutura e supervisão de estágio exigem planejamento adicional.',
      action:'Apoiar estudantes de licenciaturas em regiões com falta de docentes. Oferecer mentoria e reconhecer o progresso durante o curso.',
      indicator:'Proporção da turma que segue matriculada após um ano. Depois da formatura, verificar a entrada e a permanência na rede pública.'
    },
    {
      name:'Segurança', cost:249800, singular:'viatura de serviço', plural:'viaturas de serviço',
      example:'Resgate e proteção ambiental', origin:'Prefeitura de Passos (MG) · abril de 2025',
      price:'Em Passos, duas caminhonetes custaram R$ 249.800 cada. Uma foi para o Corpo de Bombeiros e outra para a Polícia Militar Ambiental.',
      scope:'Essa compra local serve como referência para o veículo. Adaptações, pessoal, seguro e combustível dependem da operação.',
      action:'Equipar equipes de resgate em áreas de difícil acesso. Ter protocolo de uso, manutenção preventiva e prestação de contas pública.',
      indicator:'Tempo de resposta em áreas rurais, percentual da frota disponível e número de comunidades com cobertura regular.'
    },
    {
      name:'Esporte', cost:4920, singular:'bolsa esportiva anual', plural:'bolsas esportivas anuais',
      example:'Formação de atletas', origin:'CAIXA · Bolsa Atleta, setembro de 2025',
      price:'Na categoria estudantil ou de base, o auxílio mensal de R$ 410 por 12 meses equivale a R$ 4.920.',
      scope:'Cada bolsa cobre um ano de auxílio. Espaços acessíveis, material, viagens e acompanhamento técnico podem exigir recursos adicionais.',
      action:'Combinar seleção aberta nas escolas com vagas no paradesporto. Reconhecer frequência, evolução técnica e trabalho em equipe.',
      indicator:'Permanência por 12 meses, participação de atletas com deficiência e evolução individual sem abandono escolar.'
    },
    {
      name:'Tecnologia', cost:8400, singular:'bolsa anual de iniciação tecnológica', plural:'bolsas anuais de iniciação tecnológica',
      example:'Invenções de interesse público', origin:'CNPq · PIBITI, tabela de 2025',
      price:'Uma bolsa de iniciação tecnológica de R$ 700 por mês soma R$ 8.400 em 12 meses. É a duração de uma bolsa PIBITI implementada desde o início do ciclo.',
      scope:'Financia o tempo do estudante. A construção de protótipos depende de orientação, equipamentos e materiais.',
      action:'Aproximar universidades de escolas e serviços de saúde. Selecionar problemas locais e testar soluções de acessibilidade com quem vai usá-las.',
      indicator:'Quantos protótipos foram avaliados por usuários e quantos continuam em uso seis meses após o teste.'
    },
    {
      name:'Exploração espacial', cost:2000000, singular:'projeto do porte do AlfaCrux', plural:'projetos do porte do AlfaCrux',
      example:'Ciência em órbita', origin:'Agência Brasília · abril de 2025',
      price:'A missão universitária AlfaCrux, da UnB com a FAPDF, recebeu investimento de R$ 2 milhões. O nanossatélite esteve em órbita entre 2022 e 2024.',
      scope:'Comparamos o orçamento histórico de um projeto inteiro. O custo de um novo lançamento, os prazos e a capacidade das equipes podem variar muito.',
      action:'Apoiar equipes universitárias para desenvolver nanossatélites. Financiar em etapas, do desenho inicial aos testes e à análise de dados em solo.',
      indicator:'Etapas técnicas verificadas por revisão independente, estudantes formados e conjuntos de dados acessíveis a outras equipes.'
    }
  ];
  areas.forEach((area, i)=>{ area.url=urls[i]; });
  const data = {areas, urls};
  if(typeof module !== 'undefined') module.exports = data;
  else root.LegadoRefs = data;
})(globalThis);
