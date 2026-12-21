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
      name: 'Health', cost: 469800, singular:'advanced life support ambulance', plural:'advanced life support ambulances',
      example:'Emergency care', origin:'Secom · SAMU 192, March 2025',
      price:'Each of the 86 advanced life support units in the federal batch cost R$ 469,800. A basic ambulance in the same announcement had a different price.',
      scope:'Buying the vehicle requires a base with a crew, dispatch and funds for supplies, fuel and maintenance.',
      action:'Prioritize regions where help takes longest to arrive. Confirm the staff roster before handing over the keys.',
      indicator:'Arrival time for the slowest 10% of calls, by region and severity. Also track the hours the vehicle sits idle.'
    },
    {
      name:'Education', cost:12600, singular:'annual teacher-training scholarship', plural:'annual teacher-training scholarships',
      example:'Teacher training', origin:'Secom · Pé-de-Meia Licenciaturas, July 2025',
      price:'Twelve installments of R$ 1,050 add up to R$ 12,600. In the federal program, R$ 700 is available each month and R$ 350 goes into savings released on graduation and on joining the public school system.',
      scope:'This is one year of support. Staying through graduation, infrastructure and supervised teaching practice need additional planning.',
      action:'Support teacher-training students in regions short of teachers. Offer mentoring and recognize progress during the course.',
      indicator:'Share of the class still enrolled after one year. After graduation, check entry into and retention in public schools.'
    },
    {
      name:'Safety', cost:249800, singular:'service vehicle', plural:'service vehicles',
      example:'Rescue and environmental protection', origin:'Passos City Hall (MG) · April 2025',
      price:'In Passos, two pickup trucks cost R$ 249,800 each. One went to the Fire Department and the other to the Environmental Military Police.',
      scope:'This local purchase serves as the reference for the vehicle. Fit-out, staff, insurance and fuel depend on the operation.',
      action:'Equip rescue teams in hard-to-reach areas. Have a usage protocol, preventive maintenance and public accountability.',
      indicator:'Response time in rural areas, share of the fleet available and number of communities with regular coverage.'
    },
    {
      name:'Esporte', cost:4920, singular:'annual sports grant', plural:'annual sports grants',
      example:'Athlete development', origin:'CAIXA · Bolsa Atleta, September 2025',
      price:'In the student or youth category, the monthly grant of R$ 410 for 12 months comes to R$ 4,920.',
      scope:'Each grant covers one year of support. Accessible venues, equipment, travel and coaching may need extra funds.',
      action:'Combine open selection in schools with places in para-sport. Recognize attendance, technical progress and teamwork.',
      indicator:'Retention over 12 months, participation of athletes with disabilities and individual progress without dropping out of school.'
    },
    {
      name:'Tecnologia', cost:8400, singular:'annual undergraduate technology scholarship', plural:'annual undergraduate technology scholarships',
      example:'Inventions in the public interest', origin:'CNPq · PIBITI, 2025 table',
      price:'A technology scholarship of R$ 700 a month adds up to R$ 8,400 over 12 months. That is the length of a PIBITI scholarship started at the beginning of the cycle.',
      scope:'It funds the student\'s time. Building prototypes depends on supervision, equipment and materials.',
      action:'Bring universities closer to schools and health services. Pick local problems and test accessibility solutions with the people who will use them.',
      indicator:'How many prototypes were evaluated by users and how many are still in use six months after testing.'
    },
    {
      name:'Space exploration', cost:2000000, singular:'AlfaCrux-sized project', plural:'AlfaCrux-sized projects',
      example:'Science in orbit', origin:'Agência Brasília · April 2025',
      price:'The AlfaCrux university mission, by UnB with FAPDF, received R$ 2 million in funding. The nanosatellite was in orbit from 2022 to 2024.',
      scope:'We compare the historical budget of a whole project. The cost of a new launch, timelines and team capacity can vary widely.',
      action:'Support university teams developing nanosatellites. Fund in stages, from the first design to testing and ground data analysis.',
      indicator:'Technical milestones checked by independent review, students trained and datasets open to other teams.'
    }
  ];
  areas.forEach((area, i)=>{ area.url=urls[i]; });
  const data = {areas, urls};
  if(typeof module !== 'undefined') module.exports = data;
  else root.LegadoRefs = data;
})(globalThis);
