"""Gera dignitas-360x/index.html e a edição em inglês (Axioma da Dignidade e da Oportunidade Universal, 31/12/2026).
Usa o <head>, os estilos e o script de completude/index.html como casca. Rodar da raiz do repo.
Cada dado leva uma marca: V = conferido na fonte em 31/12/2026; E = do estudo do autor, sem conferência independente."""
import re
import sys
from pathlib import Path

R = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SITE = 'https://aldenirfilho.github.io/realmetaverso/'
CAM = 'dignitas-360x/'
base = (R / 'completude/index.html').read_text(encoding='utf-8')
USD = 5.0  # câmbio ilustrativo do estudo: US$ 1 = R$ 5,00

CSS = '''
:root{--s1:#c08f2f;--s2:#1a9fb5}
:root[data-pele="pergaminho"]{--s1:#9a6a00;--s2:#0083a0}
.maxima{font-family:var(--f-display);font-size:clamp(1.1rem,2.5vw,1.4rem);line-height:1.5;color:var(--ouro2);max-width:34em;margin:0 0 14px}
.sec h3{color:var(--ouro2);font-size:1.08rem;margin:24px 0 8px}
.tw{max-width:none;margin:0 0 14px}
.tw td.num,.tw th.num{text-align:right;font-variant-numeric:tabular-nums}
.tw td.num{white-space:nowrap}
.nums{list-style:none;margin:0 0 14px;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.nums li{padding:14px;border:1px solid var(--linha2);border-radius:12px;background:var(--painel);font-size:.92rem;color:var(--tinta2)}
.nums strong{display:block;font-size:1.45rem;line-height:1.25;color:var(--ouro2)}
.graf{margin:0 0 16px;padding:16px;border:1px solid var(--linha2);border-radius:12px;background:var(--painel)}
.graf figcaption{font-weight:700;margin-bottom:12px}
.graf figcaption span{display:block;font-weight:400;font-size:.88rem;color:var(--tinta2)}
.leg{display:flex;gap:18px;flex-wrap:wrap;font-size:.9rem;margin:0 0 10px}
.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;background:var(--s1)}
.leg i.b,.bar i.b{background:var(--s2)}
.lin{display:grid;grid-template-columns:minmax(8rem,15rem) minmax(0,1fr);gap:4px 14px;align-items:center;padding:7px 0}
.lin>span{font-size:.92rem;line-height:1.3}
.bar{display:flex;align-items:center;gap:8px;font-size:.9rem;font-variant-numeric:tabular-nums;white-space:nowrap;padding-right:6.4em}
.bar+.bar{margin-top:2px}
.bar i{display:block;height:16px;min-width:2px;border-radius:0 4px 4px 0;background:var(--s1);flex:none}
.bar b{color:var(--tinta);font-weight:400;margin-right:-6.4em}
.escada{list-style:none;margin:0 0 14px;padding:0;max-width:60ch}
.escada li{margin:0 0 6px;padding:10px 16px;border:1px solid var(--linha2);border-left:4px solid var(--s1);border-radius:10px;background:var(--painel)}
.etapas{margin:0 0 14px;padding-left:1.6em;columns:2;column-gap:32px}
.etapas li{margin:0 0 6px;break-inside:avoid}
.nota{font-size:.92rem;color:var(--tinta2);max-width:76ch}
.fontes a{overflow-wrap:anywhere}
.corolarios{padding-left:1.8em;max-width:70ch}
.corolarios li{padding:0 0 12px 6px;break-inside:avoid}
.corolarios li::marker{color:var(--ouro2);font-weight:700}
.folha{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:12px;margin:14px 0 18px}
.folha label{display:flex;flex-direction:column;justify-content:space-between;gap:4px;font-size:.94rem}
.folha input,.folha select{color:var(--tinta);font:inherit;font-size:1rem;font-variant-numeric:tabular-nums;background:var(--fundo);border:1px solid var(--ouro);border-radius:7px;min-height:44px;min-width:0;width:100%;padding:7px}
.folha input:invalid{border-color:var(--ambar);border-width:2px}
#calculo .btn{align-self:end;min-height:44px}
#calculo .nums{grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))}
#calculo .nums strong{font-size:1.15rem;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;margin-top:5px}
#calculo .nums li:last-child{border-color:var(--ciano)}
#calculo .nums li:last-child strong{color:var(--ciano)}
#calculo [hidden]{display:none}
@media (max-width:760px){.nums{grid-template-columns:repeat(2,minmax(0,1fr))}.etapas{columns:1}}
@media (max-width:640px){.tw table{font-size:.86rem}.tw th,.tw td{padding:8px}}
@media (max-width:520px){.lin{grid-template-columns:minmax(0,1fr)}}
@media print{@page{size:A4;margin:15mm 14mm}
 :root[data-pele]{--fundo:#fff;--painel:#fffdf6}
 body{font-size:10.5pt}.topo,.indice,.acoes,.pular,#calculo{display:none!important}
 .corpo{display:block;padding:0}.capa{padding:0 0 16px;grid-template-columns:120px 1fr}.capa h1{font-size:25pt}.capa .lema{display:none}
 .sec{margin:0 0 18px}h2,h3{break-after:avoid}tr,.graf,.caixa,.nums li,.palavra,.gestos li,.escada{break-inside:avoid}.sec>h2{padding-top:10px}.rodape{padding:10px 0 0}.fontes,.nota,.sec ul.lista{font-size:9.5pt}
 th,td{padding:5px 8px}a{text-decoration:none}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
'''

# ---------- dados: (texto PT, texto EN) ----------
SECS = [('axioma', '⚖️', 'O axioma', 'The axiom'), ('corolarios', '🧭', 'Os sete corolários', 'The seven corollaries'),
        ('pilares', '🏛️', 'Os sete pilares', 'The seven pillars'), ('salarios', '📊', 'Elevar a base', 'Raising the floor'),
        ('simulador', '🧮', 'Simular a folha salarial', 'Simulate payroll'), ('escada', '🧬', 'A escada das profissões', 'The career ladder'),
        ('projeto', '🏅', 'Projeto Dignitas 360X', 'Project Dignitas 360X'),
        ('piloto', '🛠️', 'Piloto de 90 dias', '90-day pilot'),
        ('iphone', '📱', 'Radiografia de um iPhone', 'Inside the making of an iPhone'),
        ('galaxy', '📲', 'Radiografia de um Galaxy', 'Inside the making of a Galaxy'),
        ('comparativo', '🔍', 'Apple e Samsung lado a lado', 'Apple and Samsung side by side'),
        ('desigualdade', '🌍', 'A distância entre os salários', 'The distance between wages'),
        ('preco-digno', '💵', 'O preço com salário digno', 'The price with living wages'),
        ('preco-brasil', '🇧🇷', 'O preço no Brasil e os impostos', 'The price in Brazil and its taxes'),
        ('reflexao', '🤲', 'O que isso pede de nós', 'What this asks of us'),
        ('conferencia', '🧾', 'O que foi conferido', 'What was checked'), ('natureza', '✍️', 'Sobre esta página', 'About this page')]

PILARES = [('⚖️', 'Equidade remuneratória', 'Reduzir disparidades salariais excessivas.', 'Fair pay', 'Reduce excessive wage gaps.'),
           ('🎓', 'Educação universal', 'Democratizar o acesso à formação profissional.', 'Universal education', 'Open professional training to everyone.'),
           ('🧩', 'Estratificação profissional', 'Criar funções com diferentes níveis de complexidade e qualificação.', 'Career levels', 'Create roles at different levels of complexity and qualification.'),
           ('💼', 'Empregabilidade', 'Ampliar as oportunidades de ingresso e progressão no mercado de trabalho.', 'Employability', 'Widen the ways into work and up through it.'),
           ('🤖', 'Inteligência artificial', 'Utilizar a tecnologia para capacitar pessoas e aumentar a produtividade.', 'Artificial intelligence', 'Use technology to train people and raise productivity.'),
           ('🛡️', 'Dignidade humana', 'Garantir condições adequadas de trabalho, segurança e descanso.', 'Human dignity', 'Guarantee decent working conditions, safety and rest.'),
           ('🏆', 'Meritocracia responsável', 'Reconhecer competência, esforço e responsabilidade sem abandonar os mais vulneráveis.', 'Responsible meritocracy', 'Recognize skill, effort and responsibility without abandoning the most vulnerable.')]

DESDOBRAMENTOS = [
    ('Elevação da base', 'Quem recebe menos deve participar dos ganhos de produtividade com aumento do poder de compra por hora trabalhada.',
     'Raising the floor', 'Productivity gains should increase the purchasing power of each hour of work for the lowest earners.'),
    ('Tempo para aprender', 'Quem vive do próprio trabalho deve poder aprender durante a jornada, com tempo remunerado, orientação e material acessível.',
     'Time to learn', 'People who depend on their wages need paid time, guidance and suitable materials to take part in training.'),
    ('Progressão justa', 'Cada pessoa deve saber o que precisa aprender, como demonstrar a competência, quanto passará a receber e a quem poderá recorrer.',
     'Fair advancement', 'Everyone should know what to learn, how to demonstrate a skill, what the new pay will be and how to appeal a decision.'),
    ('Trabalho com propósito', 'Cada novo cargo deve resolver uma necessidade real. Dividir a mesma vaga em contratos mais frágeis diminui a segurança de quem trabalha.',
     'Meaningful work', 'Each new role should meet a real need. Splitting one job into less secure contracts puts workers at risk.'),
    ('Tecnologia a serviço de quem trabalha', 'Quem realiza uma tarefa deve participar das decisões sobre automação e ter acesso à requalificação antes de mudar de função.',
     'A voice in technology', 'People doing the work should help decide what to automate and have access to retraining before changing roles.'),
    ('Dignidade em todos os níveis', 'A responsabilidade pode crescer com a experiência. O respeito, a segurança e o descanso são devidos desde o primeiro dia.',
     'Dignity at every level', 'Responsibility may grow with experience. Respect, safety and rest are due from the first day.'),
]

PILOTO = [
    ('Dias 1 a 30 · Ouvir e medir', 'A equipe e a gestão escolhem uma tarefa que precisa de gente. Registram vagas ocupadas, salários por hora e horas extras. Publicam a faixa salarial, os critérios de promoção e o orçamento disponível.',
     'Days 1–30 · Listen and measure', 'Workers and managers identify a task that needs staffing. They record filled positions, hourly pay and overtime, then share the pay range, promotion criteria and available budget.'),
    ('Dias 31 a 60 · Ensinar na jornada', 'Uma mentora demonstra como conferir lotes de componentes. Em tempo remunerado, o aprendiz compara etiquetas com o pedido, registra divergências e pede revisão. A supervisão responde pela liberação do lote.',
     'Days 31–60 · Learn on paid time', 'A mentor demonstrates how to check component batches. On paid time, the apprentice matches labels to the order, records discrepancies and requests a review. The supervisor remains responsible for releasing the batch.'),
    ('Dias 61 a 90 · Avaliar e decidir', 'Em três lotes simulados, o aprendiz deve identificar todas as divergências previstas e encaminhá-las corretamente. Dois avaliadores dão retorno por escrito. Cabe revisão por outra pessoa e nova tentativa com tutoria.',
     'Days 61–90 · Assess and decide', 'Across three mock batches, the apprentice must flag and refer every planned discrepancy correctly. Two reviewers give written feedback. A different reviewer can hear appeals, and learners may retry with coaching.'),
]

INDICADORES = [
    ('Salário real por hora', 'Compare o salário-base por hora das mesmas pessoas no início e no fim, corrigido pela inflação do período. Mostre separadamente a evolução do grupo que recebia menos.',
     'Real hourly pay', 'Compare each person’s starting and ending hourly base pay in constant prices. Report the change for the initially lowest-paid group separately.'),
    ('Emprego líquido', 'Conte os postos ocupados no fim e desconte os ocupados no início. Inclua terceirizados nas duas contagens e confira as horas contratadas. Uma promoção interna, sozinha, cria zero vagas adicionais.',
     'Net employment', 'Subtract starting from ending filled positions, including contractors within the same scope. Check contracted hours as well. An internal promotion alone adds zero jobs.'),
    ('Formação e ascensão', 'Entre todos que começaram, conte separadamente quem concluiu, quem foi aprovado e quem assumiu a nova função com aumento real por hora. Mostre cada contagem sobre o total inicial.',
     'Learning and advancement', 'Of all starters, count those who finished, those who passed and those who took up the new role with a real hourly raise. Show each count against the original cohort.'),
    ('Segurança e permanência', 'Ouça relatos confidenciais, confira pausas, incidentes e horas extras. Após mais 90 dias, verifique quantas pessoas promovidas permanecem na nova função ou avançaram.',
     'Safety and retention', 'Invite confidential feedback and review breaks, incidents and overtime. After another 90 days, check how many promoted workers remain in the new role or have progressed further.'),
]

MODELO = [('Auxiliar', 'Assistant', 1500, 3500), ('Operador', 'Operator', 2500, 5000), ('Técnico', 'Technician', 4000, 8000),
          ('Especialista', 'Specialist', 15000, 20000), ('Diretor', 'Director', 50000, 50000)]

NIVEIS = [('VI', 'Mentor e pesquisador', 'Mentor and researcher'), ('V', 'Especialista', 'Specialist'), ('IV', 'Profissional qualificado', 'Qualified professional'),
          ('III', 'Técnico', 'Technician'), ('II', 'Auxiliar', 'Assistant'), ('I', 'Aprendiz', 'Apprentice')]

FRENTES = [('POTENCIAL 360X', 'Identificação de talentos.', 'Finding talent.', None), ('HISTÓRICO ESCOLAR 360X', 'Acompanhamento da formação.', 'Following each person’s education.', None),
           ('Universidade dos Guardiões', 'Capacitação profissional acessível.', 'Accessible professional training.', 'sete-livros/'),
           ('PROFISSÕES 360X', 'Organização e estratificação das profissões.', 'Organizing professions and their levels.', None),
           ('BRASIL 360X', 'Desenvolvimento econômico e produtivo.', 'Economic and productive development.', 'nexus-360x/praca-brasil/'),
           ('NEXUS 360X', 'Inteligência artificial aplicada à profissionalização.', 'Artificial intelligence applied to training.', 'nexus-360x/'),
           ('LIBERTAS 360X', 'Dívida pública, gerações futuras e simulador de quitação.', 'Public debt, future generations and a repayment simulator.', 'libertas-360x/'),
           ('SENTINELA 360X', 'Auditoria ética das condições de trabalho.', 'Ethical audits of working conditions.', None),
           ('Realmetaverso', 'Fundamentação filosófica e moral.', 'Philosophical and moral foundation.', 'honra-acima-do-poder/')]

NUM_IPHONE = [('167 mil', '167,000', 'funcionários da Apple, em equivalentes a tempo integral (set/2026)', 'Apple employees, full-time equivalent (Sep 2026)', 'V'),
              ('1,4 milhão+', '1.4 million+', 'trabalhadores de fornecedores com jornada monitorada em 2025', 'supplier workers whose hours were monitored in 2025', 'V'),
              ('60+', '60+', 'países e regiões na cadeia de fornecimento', 'countries and regions in the supply chain', 'V'),
              ('150–200 mil', '150,000–200,000', 'pessoas em Zhengzhou no pico de 2025, estimativa da China Labor Watch', 'people in Zhengzhou at the 2025 peak, a China Labor Watch estimate', 'V')]

INDIA = [('Foxconn e Tata, montadoras', 'Foxconn and Tata, assemblers', '140.000', 'V'), ('Fornecedores de componentes e demais empresas', 'Component suppliers and other companies', '110.000', 'V'),
         ('Total de empregos diretos', 'Total direct jobs', '250.000+', 'V'), ('Empregos indiretos estimados', 'Estimated indirect jobs', '750.000', 'E')]

ETAPAS_I = [('Pesquisa e desenvolvimento', 'Cientistas, engenheiros eletrônicos, designers industriais, matemáticos e programadores', 'Research and development', 'Scientists, electronics engineers, industrial designers, mathematicians and programmers'),
            ('Extração de matérias-primas', 'Mineradores, geólogos, engenheiros de minas e operadores de máquinas', 'Mining raw materials', 'Miners, geologists, mining engineers and machine operators'),
            ('Refino e reciclagem', 'Metalúrgicos, químicos, operadores industriais e profissionais de reciclagem', 'Refining and recycling', 'Metalworkers, chemists, plant operators and recycling workers'),
            ('Semicondutores', 'Físicos, engenheiros de microeletrônica, especialistas em nanotecnologia e técnicos', 'Semiconductors', 'Physicists, microelectronics engineers, nanotechnology specialists and technicians'),
            ('Telas', 'Engenheiros ópticos, químicos, técnicos e operadores industriais', 'Displays', 'Optical engineers, chemists, technicians and plant operators'),
            ('Câmeras', 'Engenheiros ópticos, especialistas em sensores e técnicos de precisão', 'Cameras', 'Optical engineers, sensor specialists and precision technicians'),
            ('Baterias', 'Eletroquímicos, engenheiros de materiais e operários', 'Batteries', 'Electrochemists, materials engineers and factory workers'),
            ('Estrutura', 'Metalúrgicos, operadores de máquinas CNC, especialistas em vidro e usinagem', 'Enclosure', 'Metalworkers, CNC operators, glass and machining specialists'),
            ('Placas eletrônicas', 'Engenheiros eletrônicos, soldadores especializados, técnicos e operadores de robôs', 'Circuit boards', 'Electronics engineers, specialist solderers, technicians and robot operators'),
            ('Montagem final', 'Operários, supervisores, engenheiros de produção e técnicos de manutenção', 'Final assembly', 'Assembly workers, supervisors, production engineers and maintenance technicians'),
            ('Controle de qualidade', 'Inspetores, técnicos de laboratório, engenheiros de segurança e de confiabilidade', 'Quality control', 'Inspectors, lab technicians, safety and reliability engineers'),
            ('Embalagem', 'Designers de embalagens, operadores industriais e estoquistas', 'Packaging', 'Packaging designers, plant operators and stock clerks'),
            ('Distribuição internacional', 'Pilotos, caminhoneiros, portuários, despachantes aduaneiros e equipes de logística', 'International distribution', 'Pilots, truck drivers, port workers, customs brokers and logistics teams'),
            ('Venda e assistência técnica', 'Vendedores, gerentes, técnicos de reparo e atendentes', 'Sales and repair', 'Sales staff, managers, repair technicians and support agents')]

MONTAGEM = [('Recebimento e inspeção dos componentes', 'Receiving and inspecting parts'), ('Preparação da estrutura metálica', 'Preparing the metal frame'), ('Montagem da placa lógica', 'Fitting the logic board'),
            ('Alto-falantes e microfones', 'Speakers and microphones'), ('Câmeras', 'Cameras'), ('Antenas', 'Antennas'), ('Sistema de carregamento', 'Charging system'), ('Bateria', 'Battery'),
            ('Instalação e conexão da tela', 'Fitting and connecting the display'), ('Vedação e fechamento', 'Sealing and closing'), ('Instalação do software', 'Installing the software'), ('Calibração dos sensores', 'Calibrating the sensors'),
            ('Testes elétricos, ópticos e funcionais', 'Electrical, optical and functional tests'), ('Inspeção final', 'Final inspection'), ('Embalagem e expedição', 'Packaging and shipping')]

GEO_I = [('🇺🇸', 'Estados Unidos', 'Projeto do aparelho, iOS, engenharia, vidro, chips e tecnologias de comunicação', 'United States', 'Device design, iOS, engineering, glass, chips and communications technology'),
         ('🇹🇼', 'Taiwan', 'Semicondutores avançados, incluindo o processador fabricado pela TSMC', 'Taiwan', 'Advanced semiconductors, including the processor made by TSMC'),
         ('🇰🇷', 'Coreia do Sul', 'Telas OLED, memórias e componentes eletrônicos', 'South Korea', 'OLED displays, memory and electronic components'),
         ('🇯🇵', 'Japão', 'Sensores fotográficos, componentes de precisão e materiais especializados', 'Japan', 'Camera sensors, precision parts and specialty materials'),
         ('🇨🇳', 'China', 'Componentes, baterias, estruturas e montagem em larga escala', 'China', 'Components, batteries, enclosures and large-scale assembly'),
         ('🇮🇳', 'Índia', 'Montagem final e crescente produção de componentes', 'India', 'Final assembly and growing component production')]

# (PT, EN, valor na fonte PT, valor na fonte EN, R$/mês mínimo, máximo ou None, marca)
SAL_I = [
    ('Montagem', 'Assembly', [
        ('Operário da Foxconn, Índia (2024)', 'Foxconn worker, India (2024)', 'cerca de US$ 200/mês', 'about US$200/month', 1000, None, 'V'),
        ('Operário da Foxconn, China (anúncios de 2024)', 'Foxconn worker, China (2024 job ads)', 'US$ 400–800/mês', 'US$400–800/month', 2000, 4000, 'V'),
        ('Montador de eletrônicos, EUA', 'Electronics assembler, US', 'US$ 3.788/mês', 'US$3,788/month', 18940, None, 'E'),
        ('Inspetor de qualidade, EUA', 'Quality inspector, US', 'US$ 4.048/mês', 'US$4,048/month', 20240, None, 'E'),
        ('Técnico de semicondutores, EUA', 'Semiconductor technician, US', 'US$ 4.287/mês', 'US$4,287/month', 21435, None, 'E'),
        ('Técnico de eletrônica, EUA', 'Electronics technician, US', 'US$ 78.190/ano', 'US$78,190/year', 32579, None, 'V')]),
    ('Profissões especializadas, EUA (medianas de maio de 2025)', 'Specialized professions, US (May 2025 medians)', [
        ('Designer industrial', 'Industrial designer', 'US$ 40,34/hora', 'US$40.34/hour', 34961, None, 'V'),
        ('Engenheiro industrial', 'Industrial engineer', 'US$ 102.440/ano', 'US$102,440/year', 42683, None, 'V'),
        ('Analista de qualidade de software', 'Software quality analyst', 'US$ 50,14/hora', 'US$50.14/hour', 43455, None, 'V'),
        ('Engenheiro de minas', 'Mining engineer', 'US$ 106.220/ano', 'US$106,220/year', 44258, None, 'V'),
        ('Engenheiro eletrônico', 'Electronics engineer', 'US$ 62,60/hora', 'US$62.60/hour', 54253, None, 'V'),
        ('Desenvolvedor de software', 'Software developer', 'US$ 65,38/hora', 'US$65.38/hour', 56663, None, 'V')]),
    ('Vagas da própria Apple, salário-base anunciado em 2026', 'Apple’s own openings, base pay advertised in 2026', [
        ('Engenheiro de fabricação do iPhone, vaga A', 'iPhone manufacturing design engineer, opening A', 'US$ 128.400–193.800/ano', 'US$128,400–193,800/year', 53500, 80750, 'V'),
        ('Engenheiro de fabricação do iPhone, vaga B', 'iPhone manufacturing design engineer, opening B', 'US$ 157.200–236.700/ano', 'US$157,200–236,700/year', 65500, 98625, 'V'),
        ('Engenheiro de design de produto do iPhone', 'iPhone product design engineer', 'US$ 150.400–277.600/ano', 'US$150,400–277,600/year', 62667, 115667, 'V'),
        ('Engenheiro de hardware do iPhone', 'iPhone hardware engineer', 'vaga da Apple', 'Apple opening', 53875, 93875, 'E'),
        ('Engenheiro de circuitos analógicos', 'Analog circuit engineer', 'vaga da Apple', 'Apple opening', 62667, 93875, 'E')]),
    ('Transporte e logística, EUA', 'Transport and logistics, US', [
        ('Auxiliar de movimentação de materiais', 'Material mover', 'mediana mensal', 'monthly median', 15925, None, 'E'),
        ('Operador de empilhadeira', 'Forklift operator', 'mediana mensal', 'monthly median', 19342, None, 'E'),
        ('Caminhoneiro', 'Truck driver', 'mediana mensal', 'monthly median', 24433, None, 'E'),
        ('Especialista em logística', 'Logistics specialist', 'US$ 39,58/hora', 'US$39.58/hour', 34303, None, 'V')])]

COMP = [('TSMC, trabalhador da produção em Taiwan', 'TSMC, production worker in Taiwan', 'mais de NT$ 1 milhão/ano (acima de US$ 30 mil)', 'over NT$1 million/year (above US$30,000)', 'V'),
        ('TSMC, engenheiro com mestrado em Taiwan', 'TSMC, engineer with a master’s in Taiwan', 'mais de NT$ 2 milhões/ano (acima de US$ 60 mil)', 'over NT$2 million/year (above US$60,000)', 'V'),
        ('Samsung Electronics, média da sede coreana', 'Samsung Electronics, Korean headquarters average', '₩ 158 milhões/ano (cerca de US$ 109 mil)', '₩158 million/year (about US$109,000)', 'V'),
        ('Sony Semiconductor Manufacturing, Japão', 'Sony Semiconductor Manufacturing, Japan', 'cerca de ¥ 7,62 milhões/ano', 'about ¥7.62 million/year', 'E')]

REC_I = [('Cobalto na bateria', 'Cobalt in the battery', '100%', 'V'), ('Lítio na bateria', 'Lithium in the battery', '95%', 'E'), ('Alumínio na estrutura', 'Aluminum in the enclosure', '85%', 'V'),
         ('Ouro e estanho nas placas projetadas pela Apple', 'Gold and tin in Apple-designed boards', '100%', 'E'), ('Aparelho inteiro', 'Whole phone', '40%', 'V')]

NUM_GAL = [('259.149', '259,149', 'funcionários da Samsung Electronics em 2025', 'Samsung Electronics employees in 2025', 'V'),
           ('64.216', '64,216', 'trabalhadores externos, além dos próprios', 'external workers, beyond its own staff', 'V'),
           ('2.473', '2,473', 'fornecedores', 'suppliers', 'V'),
           ('76 | 33', '76 | 33', 'países com operação | unidades produtivas', 'countries of operation | manufacturing sites', 'V')]

FUNC = [('Produção industrial', 'Manufacturing', 102512), ('Pesquisa e desenvolvimento', 'Research and development', 89150), ('Outras funções', 'Other roles', 25252),
        ('Vendas e marketing', 'Sales and marketing', 23711), ('Qualidade, saúde, segurança e meio ambiente', 'Quality, health, safety and environment', 18524)]

ETAPAS_G = [('Pesquisa e desenvolvimento', 'Cientistas, físicos, matemáticos, designers, engenheiros eletrônicos e pesquisadores de IA', 'Research and development', 'Scientists, physicists, mathematicians, designers, electronics engineers and AI researchers'),
            ('Mineração', 'Mineradores, operadores de máquinas, geólogos e engenheiros de minas', 'Mining', 'Miners, machine operators, geologists and mining engineers'),
            ('Refino e reciclagem', 'Químicos, metalúrgicos, engenheiros de materiais e recicladores', 'Refining and recycling', 'Chemists, metalworkers, materials engineers and recyclers'),
            ('Processadores', 'Físicos, especialistas em nanotecnologia, engenheiros de semicondutores e técnicos de salas limpas', 'Processors', 'Physicists, nanotechnology specialists, semiconductor engineers and cleanroom technicians'),
            ('Memórias', 'Engenheiros de microeletrônica, técnicos em semicondutores e operadores', 'Memory', 'Microelectronics engineers, semiconductor technicians and operators'),
            ('Telas AMOLED', 'Engenheiros ópticos, químicos, físicos e técnicos de produção', 'AMOLED displays', 'Optical engineers, chemists, physicists and production technicians'),
            ('Câmeras', 'Engenheiros ópticos, especialistas em sensores digitais e técnicos de precisão', 'Cameras', 'Optical engineers, digital sensor specialists and precision technicians'),
            ('Baterias', 'Eletroquímicos, engenheiros químicos, operadores e inspetores de segurança', 'Batteries', 'Electrochemists, chemical engineers, operators and safety inspectors'),
            ('Estrutura e vidro', 'Metalúrgicos, operadores CNC e especialistas em cerâmica e vidro', 'Frame and glass', 'Metalworkers, CNC operators, ceramics and glass specialists'),
            ('Android, One UI e Galaxy AI', 'Programadores, designers de interface, especialistas em IA e segurança digital', 'Android, One UI and Galaxy AI', 'Programmers, interface designers, AI and digital security specialists'),
            ('Placas eletrônicas', 'Técnicos de eletrônica, operadores de robôs e engenheiros de automação', 'Circuit boards', 'Electronics technicians, robot operators and automation engineers'),
            ('Montagem final', 'Operários, supervisores, técnicos de manutenção e engenheiros de produção', 'Final assembly', 'Assembly workers, supervisors, maintenance technicians and production engineers'),
            ('Controle de qualidade', 'Inspetores, engenheiros de confiabilidade, técnicos e especialistas em segurança', 'Quality control', 'Inspectors, reliability engineers, technicians and safety specialists'),
            ('Embalagem e distribuição', 'Operários, estoquistas, caminhoneiros e profissionais de logística', 'Packaging and distribution', 'Factory workers, stock clerks, truck drivers and logistics staff'),
            ('Venda e assistência técnica', 'Vendedores, profissionais de marketing, administradores, técnicos de reparo e atendentes', 'Sales and repair', 'Sales and marketing staff, administrators, repair technicians and support agents')]

GEO_G = [('🇻🇳', 'Vietnã', 'Cerca de 85 mil funcionários e seis fábricas (ago/2026); 2 bilhões de celulares acumulados entre 2009 e 2025', 'Vietnam', 'About 85,000 employees and six factories (Aug 2026); 2 billion phones made between 2009 and 2025', 'V'),
         ('🇰🇷', 'Coreia do Sul', '124.564 funcionários em 2025; pesquisa, semicondutores, memórias e administração', 'South Korea', '124,564 employees in 2025; research, semiconductors, memory and management', 'V'),
         ('🇮🇳', 'Índia', 'Fábrica de Noida, ampliada em 2018, com capacidade projetada de até 120 milhões de celulares por ano', 'India', 'Noida factory, expanded in 2018, with a planned capacity of up to 120 million phones a year', 'E'),
         ('🇧🇷', 'Brasil', 'Fábricas em Manaus (1995) e Campinas (2004); produção da linha S26 prevista para as duas', 'Brazil', 'Factories in Manaus (1995) and Campinas (2004); S26 production planned for both', 'E')]

SAL_G = [
    ('Trabalhadores industriais', 'Industrial workers', [
        ('Montador de celulares, Índia (vaga em Noida)', 'Phone assembler, India (Noida opening)', 'anúncio de vaga', 'job ad', 633, 1000, 'E'),
        ('Operador recém-contratado, Samsung Vietnã', 'Newly hired operator, Samsung Vietnam', 'estudo do autor', 'author’s study', 1450, None, 'E'),
        ('Renda média, Samsung Bac Ninh (jornal provincial, 2025)', 'Average income, Samsung Bac Ninh (provincial newspaper, 2025)', '9,7 milhões de dong/mês', '9.7 million dong/month', 1865, None, 'V'),
        ('Funcionário da Samsung SDI, Vietnã', 'Samsung SDI employee, Vietnam', 'estudo do autor', 'author’s study', 2115, None, 'E'),
        ('Salário-base médio, Samsung Bac Ninh', 'Average base salary, Samsung Bac Ninh', 'estudo do autor', 'author’s study', 2137, None, 'E'),
        ('Rendimento efetivo médio, Samsung Bac Ninh (2024)', 'Average actual earnings, Samsung Bac Ninh (2024)', 'estudo do autor', 'author’s study', 3237, None, 'E'),
        ('Operador de produção, Samsung Brasil', 'Production operator, Samsung Brazil', 'estimativa do Glassdoor', 'Glassdoor estimate', 2000, None, 'E')]),
    ('Profissões no Brasil, média nacional (CAGED)', 'Professions in Brazil, national average (CAGED)', [
        ('Técnico eletrônico', 'Electronics technician', 'média nacional', 'national average', 2874, None, 'E'),
        ('Técnico de produção eletrônica', 'Electronics production technician', 'média nacional', 'national average', 3084, None, 'E'),
        ('Engenheiro eletrônico', 'Electronics engineer', 'média nacional', 'national average', 11044, None, 'E'),
        ('Engenheiro eletrotécnico', 'Electrical engineer', 'média nacional', 'national average', 11311, None, 'E')]),
    ('Samsung nos EUA, salário-base anunciado', 'Samsung in the US, advertised base pay', [
        ('Engenheiro de processos ou de inovação industrial', 'Process or industrial innovation engineer', 'vaga da Samsung', 'Samsung opening', 39583, 50000, 'E'),
        ('Engenheiro de integração ou sênior de software', 'Integration or senior software engineer', 'vaga da Samsung', 'Samsung opening', 44167, 60417, 'E')]),
    ('Sede sul-coreana, 2025', 'South Korean headquarters, 2025', [
        ('Média dos funcionários', 'Employee average', '₩ 158 milhões/ano', '₩158 million/year', 45402, None, 'V'),
        ('Roh Tae-moon, executivo da divisão de smartphones, com bônus', 'Roh Tae-moon, head of the smartphone division, with bonus', '₩ 6,125 bilhões/ano', '₩6.125 billion/year', 1760057, None, 'V')])]

ANAT = [('Processador', 'Processor', 'Snapdragon 8 Elite Gen 5 for Galaxy, projetado pela Qualcomm e fabricado em 3 nm pela TSMC', 'Snapdragon 8 Elite Gen 5 for Galaxy, designed by Qualcomm and made by TSMC at 3 nm'),
        ('Tela', 'Display', 'Dynamic AMOLED 2X de 6,9 polegadas', '6.9-inch Dynamic AMOLED 2X'), ('Vidro', 'Glass', 'Corning Gorilla Armor 2 na frente e Gorilla Glass Victus 2 atrás', 'Corning Gorilla Armor 2 front, Gorilla Glass Victus 2 back'),
        ('Bateria', 'Battery', '5.000 mAh', '5,000 mAh'), ('Câmera principal', 'Main camera', '200 megapixels', '200 megapixels'), ('Estrutura', 'Frame', 'Armor Aluminum', 'Armor Aluminum'), ('Sistema', 'System', 'Android com One UI e Galaxy AI', 'Android with One UI and Galaxy AI')]

REC_G = [('Cobalto da bateria, lítio do cátodo, cobre das placas principais e terras raras dos ímãs', 'Battery cobalt, cathode lithium, main-board copper and rare earths in magnets', '100%', 'E'),
         ('Aço nos módulos dos alto-falantes (mínimo)', 'Steel in speaker modules (minimum)', '40%', 'E'), ('Aparelho inteiro (mínimo)', 'Whole phone (minimum)', '17,7%', 'E')]

VALOR = [('Fornecedores', 'Suppliers', 78.5), ('Funcionários', 'Employees', 14.7), ('Acionistas e investidores', 'Shareholders and investors', 3.6), ('Governo', 'Government', 2.9), ('Credores', 'Creditors', 0.2), ('Comunidades locais', 'Local communities', 0.1)]

COMPARA = [('País de origem', 'Home country', '🇺🇸 EUA', '🇰🇷 Coreia do Sul', '🇺🇸 US', '🇰🇷 South Korea'), ('Funcionários próprios', 'Own employees', '167.000', '259.149', '167,000', '259,149'),
           ('Modelo industrial', 'Industrial model', 'Maior terceirização', 'Maior integração industrial', 'More outsourcing', 'More in-house production'),
           ('Fábricas próprias de semicondutores', 'Own semiconductor factories', 'Não', 'Sim', 'No', 'Yes'), ('Produção própria de telas', 'Own display production', 'Não', 'Sim, por empresa do grupo', 'No', 'Yes, through a group company'),
           ('Desenvolvimento de processadores', 'Processor design', 'Sim', 'Sim', 'Yes', 'Yes'), ('Montagem de smartphones', 'Smartphone assembly', 'Quase toda terceirizada', 'Própria e terceirizada', 'Almost all outsourced', 'In-house and outsourced'),
           ('Presença industrial no Brasil', 'Manufacturing in Brazil', 'Por parceiros', 'Fábricas próprias', 'Through partners', 'Own factories'), ('Sistema operacional', 'Operating system', 'iOS', 'Android + One UI', 'iOS', 'Android + One UI')]

DIST = [('Operário da Foxconn, Índia', 'Foxconn worker, India', 1000), ('Operário da Foxconn, China (ponto médio)', 'Foxconn worker, China (midpoint)', 3000), ('Montador, EUA 📎', 'Assembler, US 📎', 18940),
        ('Técnico de eletrônica, EUA', 'Electronics technician, US', 32579), ('Engenheiro eletrônico, EUA', 'Electronics engineer, US', 54253), ('Engenheiro de fabricação da Apple, vaga B (ponto médio)', 'Apple manufacturing design engineer, opening B (midpoint)', 82063)]

CORRECOES = [('Técnico de eletrônica nos EUA: o estudo trazia US$ 6.007 por mês. A mediana oficial de maio de 2025 é US$ 78.190 por ano, ou US$ 6.516 por mês.', 'US electronics technician: the study had US$6,007 a month. The official May 2025 median is US$78,190 a year, or US$6,516 a month.'),
             ('Samsung: o estudo falava em 70 países e 32 unidades produtivas. O relatório de 2026 informa 76 países e 33 unidades.', 'Samsung: the study said 70 countries and 32 manufacturing sites. The 2026 report says 76 countries and 33 sites.'),
             ('Os 2.473 fornecedores da Samsung são o total informado no relatório, sem a restrição ao primeiro nível.', 'Samsung’s 2,473 suppliers are the total given in the report, not only first-tier ones.'),
             ('Engenheiro de fabricação do iPhone: a faixa do estudo, R$ 68.125 a R$ 102.583, não foi localizada. Entraram duas vagas da Apple encontradas na conferência, ambas de abril de 2026. Por isso a diferença de 85 vezes passou a ser de 67 a 82 vezes.', 'iPhone manufacturing design engineer: the study’s range, R$68,125 to R$102,583, could not be found. Two Apple openings from April 2026 located during the check replaced it. That is why the 85-fold gap became 67 to 82 times.')]

FONTES = [('Apple, Form 10-K de 2026', 'Apple, 2026 Form 10-K', 'https://s2.q4cdn.com/470004039/files/doc_earnings/2026/q4/filing/10K-Q4-2026-as-filed.pdf'),
          ('Apple, Supply Chain 2026 Progress Report', 'Apple, Supply Chain 2026 Progress Report', 'https://s203.q4cdn.com/367071867/files/doc_downloads/2026/04/Apple-Supply-Chain-2026-Progress-Report.pdf'),
          ('China Labor Watch, relatório sobre a Foxconn de Zhengzhou, set/2025', 'China Labor Watch, report on Foxconn Zhengzhou, Sep 2025', 'https://chinalaborwatch.org/wp-content/uploads/2025/09/Foxconn-Report-2025-24-Sept-v2.pdf'),
          ('Reuters, no Deccan Herald, salários na Foxconn da Índia e da China, 2024', 'Reuters, in Deccan Herald, Foxconn pay in India and China, 2024', 'https://www.deccanherald.com/business/apple-supplier-foxconn-rejects-married-women-from-india-iphone-jobs-3080229'),
          ('StartupTalky, empregos da cadeia da Apple na Índia, fev/2026', 'StartupTalky, Apple supply chain jobs in India, Feb 2026', 'https://startuptalky.com/news/apple-supply-chain-drive-in-india'),
          ('Bureau of Labor Statistics, salários de maio de 2025', 'Bureau of Labor Statistics, May 2025 wages', 'https://www.bls.gov/news.release/pdf/ocwage.pdf'),
          ('Bureau of Labor Statistics, profissões de engenharia', 'Bureau of Labor Statistics, engineering occupations', 'https://www.bls.gov/ooh/architecture-and-engineering/'),
          ('Apple, engenheiro de fabricação do iPhone, vaga A', 'Apple, iPhone manufacturing design engineer, opening A', 'https://jobs.anitab.org/companies/apple/jobs/76091321-manufacturing-design-engineer-mde-iphone'),
          ('Apple, engenheiro de fabricação do iPhone, vaga B', 'Apple, iPhone manufacturing design engineer, opening B', 'https://jobs.anitab.org/companies/apple/jobs/76091322-manufacturing-design-engineer-mde-iphone'),
          ('Apple, engenheiro de design de produto do iPhone', 'Apple, iPhone product design engineer', 'https://www.themuse.com/jobs/apple/product-design-engineer-iphone-d7a4f7'),
          ('TaiwanPlus, remuneração na TSMC, ago/2026', 'TaiwanPlus, pay at TSMC, Aug 2026', 'https://www.taiwanplus.com/news/taiwan-news/business/260825008/tsmc-average-pay-reaches-us136000-a-year'),
          ('Mac Observer, materiais reciclados do iPhone 18 Pro', 'Mac Observer, recycled materials in the iPhone 18 Pro', 'https://www.macobserver.com/tips/round-ups/iphone-18-pro-recycled-materials-85-percent-aluminum-100-percent-cobalt/'),
          ('Samsung Electronics, Sustainability Report 2026', 'Samsung Electronics, Sustainability Report 2026', 'https://www.samsung.com/global/sustainability/media/pdf/Samsung_Electronics_Sustainability_Report_2026_ENG.pdf'),
          ('Samsung Electronics, Facts & Figures', 'Samsung Electronics, Facts & Figures', 'https://www.samsung.com/global/sustainability/digital-library/facts-figures'),
          ('SBS Biz, remuneração na Samsung em 2025', 'SBS Biz, pay at Samsung in 2025', 'https://biz.sbs.co.kr/amp/article/20000296411'),
          ('Portal do Governo do Vietnã, fábricas da Samsung, ago/2026', 'Vietnam Government Portal, Samsung factories, Aug 2026', 'https://en.baochinhphu.vn/how-much-do-vietnamese-factories-contribute-to-samsungs-revenue-11126082509340911.htm'),
          ('Portal do Governo do Vietnã, celular de número 2 bilhões, ago/2025', 'Vietnam Government Portal, 2 billionth phone, Aug 2025', 'https://en.baochinhphu.vn/samsung-produces-2-billionth-mobile-phone-in-viet-nam-1112508271304324.htm'),
          ('Jornal de Bac Ninh, renda na Samsung Electronics Vietnam', 'Bac Ninh newspaper, income at Samsung Electronics Vietnam', 'https://en.baobacninhtv.vn/bac-ninh-provides-more-benefits-to-retain-workers-postid424762.bbg')]


# ---------- preço com salário digno: tudo em US$ por aparelho, salvo indicação ----------
PRECO = {'iphone': 1199.00, 'galaxy': 1299.99}  # EUA, 256 GB, sem imposto sobre a venda
HORAS_MES = 52 / 12  # semanas por mês
LW_CHINA, LW_VIETNA = 4015, 9294701  # Anker 2025: Zhengzhou (yuan) e Região 1 do Vietnã (dong), por mês
RENDA_CHINA, BASE_CHINA = (3000 + 5100) / 2, 2100  # China Labor Watch 2025: renda em semanas de 60 h e menor salário-base
RENDA_VIETNA, BASE_VIETNA = 9.7e6, 5.31e6  # renda média em Bac Ninh (2025) e salário mínimo da Região 1 (2026)
MARGEM = .399  # margem bruta de produtos da Apple, nove meses até 27/6/2026
FOLGA = 1.10  # hipótese: 10% a mais de horas pagas, para pausa e formação


def preco_digno():
    """Devolve {aparelho: [(mão de obra, reajuste, fábrica, origem, serviços, total), ...]} nos três cenários."""
    renda_v = (RENDA_VIETNA + BASE_VIETNA) / 2
    alta = {'iphone': (LW_CHINA / (40 * HORAS_MES)) / (RENDA_CHINA / (60 * HORAS_MES)), 'galaxy': LW_VIETNA / renda_v}
    teto = {'iphone': LW_CHINA / BASE_CHINA, 'galaxy': LW_VIETNA / BASE_VIETNA}
    saida = {}
    for k, preco in PRECO.items():
        mao = (preco * .018, 40 + 20, 40 + 40)
        reaj = (alta[k] - 1, alta[k] * FOLGA - 1, teto[k] * FOLGA - 1)
        saida[k] = [(m, j, m * j, o, v, m * j + o + v) for m, j, o, v in zip(mao, reaj, (.60, 2.50, 5.00), (1.50, 3.00, 6.00), strict=True)]
    return saida


PTAX = 5.6768  # Banco Central, 30/12/2026
PRECO_BR = {'iphone': 11999, 'galaxy': 11499}  # preços de lançamento no Brasil, 256 GB
TRIB_GALAXY = .40  # estimativa publicada para smartphone nacional


GASTOS = [('Aposentadorias, pensões e assistência', 'Pensions and social assistance', 36.1), ('Juros da dívida pública', 'Public debt interest', 18.1), ('Educação', 'Education', 11.1), ('Saúde', 'Health', 11.0),
          ('Segurança e justiça', 'Public order and justice', 6.5), ('Administração e demais serviços gerais', 'Administration and other general services', 6.1), ('Economia, transporte e energia', 'Economy, transport and energy', 4.9),
          ('Habitação, defesa, ambiente e cultura', 'Housing, defense, environment and culture', 6.2)]


def impostos_iphone(preco=PRECO_BR['iphone'], icms=.20, aduana=.35):
    """Estimativa em R$: ICMS por dentro (Ceará), IPI de 15%, PIS/Cofins de 9,25% e importação de 16% sobre a parcela aduaneira."""
    i, ipi, imp = preco * icms, preco * .15 / 1.15, preco * aduana * .16
    return {'icms': i, 'ipi': ipi, 'pis': (preco - i - ipi) * .0925, 'imp': imp}


def repartir(t):
    """Primeira repartição constitucional: estados, municípios, União e fundos regionais, em R$."""
    # IPI: 21,5% FPE + 25,5% FPM + 3% fundos regionais + 10% aos estados exportadores, que repassam 25% aos municípios
    return {'est': t['icms'] * .75 + t['ipi'] * (.215 + .075), 'mun': t['icms'] * .25 + t['ipi'] * (.255 + .025),
            'uni': t['ipi'] * .40 + t['pis'] + t['imp'], 'fun': t['ipi'] * .03}


FONTES += [('Apple Brasil, preço do iPhone 18 Pro', 'Apple Brazil, iPhone 18 Pro price', 'https://www.apple.com/br/shop/buy-iphone/iphone-18-pro'),
           ('Canaltech, preços oficiais da linha Galaxy S26 no Brasil', 'Canaltech, official Galaxy S26 prices in Brazil', 'https://canaltech.com.br/smartphone/galaxy-s26-e-s26-plus-e-s26-ultra-veja-os-precos-oficiais-no-brasil/'),
           ('A Crítica, Ptax de fechamento de 2026', 'A Crítica, 2026 closing Ptax rate', 'https://acritica.net/economia/dolar-ptax-termina-2026-alta-3-17-no-ano/'),
           ('Agência Brasil, imposto de importação de smartphones, fev/2026', 'Agência Brasil, smartphone import duty, Feb 2026', 'https://agenciabrasil.ebc.com.br/economia/noticia/2026-02/governo-derruba-alta-de-imposto-para-smartphones-e-eletronicos'),
           ('FECAP, efeito cascata dos impostos sobre celulares', 'FECAP, cascading taxes on phones', 'https://www.fecap.br/2026/02/25/aumento-do-imposto-de-importacao-ja-eleva-precos-dos-celulares-no-brasil/'),
           ('Quanto Custaria, impostos estimados no iPhone 18 Pro', 'Quanto Custaria, estimated taxes on the iPhone 18 Pro', 'https://quantocustaria.com.br/produtos/iphone-18-pro/'),
           ('Numerando, impostos em smartphone nacional', 'Numerando, taxes on a Brazilian-made smartphone', 'https://www.numerando.com.br/anatomia-preco/smartphone'),
           ('SimTax, ICMS no Ceará em 2026', 'SimTax, ICMS in Ceará in 2026', 'https://simtax.com.br/tabela-de-icms-ceara-2026-aliquotas-e-regras/'),
           ('Trilhante, repartição constitucional do ICMS e do IPI', 'Trilhante, constitutional sharing of ICMS and IPI', 'https://trilhante.com.br/trilha/direito-tributario/curso/reparticao-de-receitas-tributarias-2/aula/quadro-resumo-2?viewtype=pdf'),
           ('Ministério do Planejamento, despesa por função do governo geral, 2024', 'Ministry of Planning, general government spending by function, 2024', 'https://www.gov.br/planejamento/pt-br/assuntos/orcamento/publicaoes-sobre-orcamento/classificacao-das-funcoes-de-governo-cofog/arquivos/boletim_cofog_2024.pdf/@@display-file/file'),
           ('Global Living Wage Coalition, salário digno em Zhengzhou, 2025', 'Global Living Wage Coalition, living wage in Zhengzhou, 2025', 'https://globallivingwage.org/living-wage-benchmarks/living-wage-for-zhengzhou-china/'),
           ('Global Living Wage Coalition, salário digno na Região 1 do Vietnã, 2025', 'Global Living Wage Coalition, living wage in Vietnam’s Region 1, 2025', 'https://www.globallivingwage.org/living-wage-benchmarks/living-wage-for-minimum-wage-region-1-vietnam/'),
           ('Nhan Dan, salário mínimo do Vietnã em 2026', 'Nhan Dan, Vietnam’s 2026 minimum wage', 'https://en.nhandan.vn/regional-minimum-wages-to-increase-from-january-1-2026-post155286.html'),
           ('CNBC, na NBC Washington, custo de montar um iPhone segundo o Bank of America, 2025', 'CNBC, on NBC Washington, Bank of America on iPhone assembly cost, 2025', 'https://www.nbcwashington.com/news/business/money-report/heres-how-much-a-made-in-the-usa-iphone-would-cost/3889929/'),
           ('Kraemer, Linden e Dedrick, Capturing Value in Global Networks, 2011', 'Kraemer, Linden and Dedrick, Capturing Value in Global Networks, 2011', 'https://monthlyreview.org/wp-content/uploads/2015/07/10.1.1.466.3897.pdf'),
           ('Apple, Form 10-Q do terceiro trimestre fiscal de 2026', 'Apple, Form 10-Q for the third fiscal quarter of 2026', 'https://s2.q4cdn.com/470004039/files/doc_earnings/2026/q3/filing/10Q-Q3-2026-as-filed.pdf'),
           ('Yellow, preços do iPhone 18 Pro e do Galaxy S26 Ultra nos EUA', 'Yellow, US prices of the iPhone 18 Pro and Galaxy S26 Ultra', 'https://yellow.com/pt-br/news/iphone-18-pro-max-enfrenta-rivais-da-samsung-e-do-google-na-mesma-faixa-de-us-1299'),
           ('APMEX, ouro contido em um celular', 'APMEX, gold in a phone', 'https://learn.apmex.com/?p=45942'),
           ('Fairphone, bônus de salário digno por aparelho, out/2026', 'Fairphone, living wage bonus per phone, Oct 2026', 'https://us.fairphone.com/stories/a-fair-tech-industry-isnt-impossible-it-costs-a-dollar-per-phone'),
           ('Fairphone, guia para pagar salário digno na cadeia', 'Fairphone, guide to paying living wages in the supply chain', 'https://www.fairphone.com/resources/pdf/Fairphones-Guide-to-paying-living-wages-in-the-supply-chain.pdf')]


def cabeca(en, titulo, desc, saida, par):
    h = base[:base.find('</style>')]
    h = re.sub(r'<title>.*?</title>', f'<title>{titulo}</title>', h, count=1)
    for k, v in (('description', desc), ('og:title', titulo), ('og:description', desc), ('og:locale', 'en_US' if en else 'pt_BR'),
                 ('og:image', SITE + 'codice/assets/rmv-sete-livros-1672.webp')):
        h = re.sub(rf'(<meta (?:name|property)="{k}" content=")[^"]*', lambda m: m[1] + v, h, count=1)
    h = h.replace(SITE + 'completude/', SITE + saida)
    h = h.replace('<html lang="pt-BR"', f'<html lang="{"en" if en else "pt-BR"}" data-language-peer="/realmetaverso/{par}"', 1)
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{u}">' for l, u in (('pt-BR', CAM), ('en', 'en/' + CAM), ('x-default', CAM)))
    h = h.replace('<link rel="manifest"', alt + '\n<link rel="manifest"', 1)
    if en:
        h = re.sub(r'(["(])\.\./', r'\1../../', h.replace('../manifest.webmanifest', '../manifest-en.webmanifest'))
    assert SITE + saida in h and 'completude' not in h
    return h + CSS + '</style></head>'


def simulador(T):
    equipe = (10, 6, 3, 1, 1)
    campos = ''.join(
        f'<label>{T(a, b)}<input type="number" inputmode="numeric" min="0" max="1000000" step="1" required '
        f'value="{n}" data-inicial="{x}" data-proposto="{y}"></label>\n'
        for (a, b, x, y), n in zip(MODELO, equipe, strict=True))
    medidas = [
        ('Pessoas na equipe', 'Team size'), ('Folha inicial', 'Initial payroll'),
        ('Folha simulada', 'Simulated payroll'), ('Acréscimo mensal', 'Monthly increase'),
        ('Maior ÷ menor salário', 'Highest ÷ lowest pay'), ('Acréscimo por aparelho', 'Increase per device'),
    ]
    resultados = ''.join(f'<li>{T(a, b)}<strong>—</strong></li>' for a, b in medidas)
    return f'''<p>{T("Quanto custaria aplicar os aumentos do gráfico? Experimente com uma equipe fictícia de 21 pessoas. Mude as quantidades por função, a produção mensal e a parcela de cada aumento.", "What would the raises in the chart cost? Try a fictional team of 21. Change the number of people in each role, the monthly output and the share of each raise.")}</p>
<div class="caixa t-ciano" id="calculo" hidden>
<p>{T("Use números inteiros. Indique zero para funções ausentes. Os cálculos ficam neste aparelho.", "Use whole numbers. Enter zero for roles not present. Calculations stay on this device.")}</p>
<div class="folha">
{campos}<label>{T("Aparelhos por mês", "Devices per month")}<input id="volume" type="number" inputmode="numeric" min="1" max="1000000000" step="1" required value="10000"></label>
<label>{T("Parcela do aumento", "Share of each raise")}<select id="parcela"><option value="100">100%</option><option value="75">75%</option><option value="50">50%</option><option value="25">25%</option><option value="0">0%</option></select></label>
<button type="button" class="btn">{T("Restaurar exemplo", "Reset example")}</button>
</div>
<div role="status" aria-atomic="true">
<p id="erro-folha" hidden>{T("Confira os campos. Use de 0 a 1 milhão de pessoas por função, ao menos uma na equipe e de 1 a 1 bilhão de aparelhos por mês.", "Check the fields. Use 0 to 1 million people per role, at least one person overall and 1 to 1 billion devices per month.")}</p>
<ul class="nums" id="totais">{resultados}</ul>
</div></div>
<p class="nota">{T("Exemplo completo com 10 auxiliares, 6 operadores, 3 técnicos, 1 especialista e 1 diretor. A folha mensal passa de R$ 107.000 para R$ 159.000. Com 10.000 aparelhos, dividir o acréscimo de R$ 52.000 pela produção dá R$ 5,20 por aparelho.", "Full example with 10 assistants, 6 operators, 3 technicians, 1 specialist and 1 director. Monthly payroll rises from R$107,000 to R$159,000. Dividing the extra R$52,000 by 10,000 devices gives R$5.20 per device.")}</p>
<p class="nota">{T("A conta mantém a equipe e a jornada iguais nos dois cenários. Com 50%, cada pessoa recebe metade da diferença entre os dois salários do gráfico. A razão usa apenas funções ocupadas. O cálculo distribui o salário-base adicional por toda a produção e exclui encargos, benefícios e formação. O resultado não prevê o preço de venda nem representa custos da Apple ou da Samsung.", "Both scenarios use the same staff and hours. At 50%, each person gets half the difference between the two salaries in the chart. The ratio uses filled roles only. This divides extra base pay across all output and excludes payroll taxes, benefits and training. It does not predict retail prices or represent Apple or Samsung costs.")}</p>'''


def pagina(en):
    T = lambda pt, ing: ing if en else pt
    s = '../../' if en else '../'
    mil = lambda n: f'{n:,.0f}' if en else f'{n:,.0f}'.replace(',', '.')
    reais = lambda n: T('R$ ', 'R$') + mil(n)
    dec = lambda x: str(x) if en else str(x).replace('.', ',')
    marca = lambda m: (f'<span title="{T("Conferido na fonte", "Checked at the source")}">✅</span>' if m == 'V' else
                       f'<span title="{T("Do estudo do autor, sem conferência independente", "From the author’s study, not independently checked")}">📎</span>')
    sec = {i: (e, T(a, b)) for i, e, a, b in SECS}

    def link(u, txt):
        if en and (R / 'en' / u.split('#')[0] / 'index.html').exists():
            u = 'en/' + u
        return f'<a href="{s}{u}"{"" if not en or u.startswith("en/") else " hreflang=pt-BR"}>{txt}</a>'

    def S(i, corpo):
        return f'<section class="sec" id="{i}"><h2><span aria-hidden="true">{sec[i][0]}</span>{sec[i][1]}</h2>\n{corpo}</section>\n'

    def tab(cab, linhas, num=(), pilha=False):
        c = ''.join(f'<th scope="col"{" class=num" if k in num else ""}>{x}</th>' for k, x in enumerate(cab))
        l = ''.join('<tr>' + ''.join(f'<td data-l="{cab[k]}"{" class=num" if k in num else ""}>{x}</td>' for k, x in enumerate(r)) + '</tr>\n' for r in linhas)
        classe = 'tw pilha' if pilha else 'tw'
        return f'<div class="{classe}"><table><thead><tr>{c}</tr></thead><tbody>\n{l}</tbody></table></div>\n'

    def barras(tit, sub, linhas, fmt, legenda=None):
        teto = max(v for _, vs in linhas for v in vs)
        h = f'<figure class="graf"><figcaption>{tit}<span>{sub}</span></figcaption>'
        if legenda:
            h += f'<div class="leg"><span><i></i>{legenda[0]}</span><span><i class="b"></i>{legenda[1]}</span></div>'
        for nome, vs in linhas:
            h += f'<div class="lin"><span>{nome}</span><div>' + ''.join(
                f'<div class="bar" title="{nome}: {fmt(v)}"><i{" class=b" if k else ""} style="width:{max(v / teto * 100, .3):.1f}%"></i><b>{fmt(v)}</b></div>' for k, v in enumerate(vs)) + '</div></div>'
        return h + '</figure>\n'

    nums = lambda L: '<ul class="nums">' + ''.join(f'<li><strong>{T(a, b)}</strong>{T(c, d)} {marca(m)}</li>' for a, b, c, d, m in L) + '</ul>\n'
    etapas = lambda L: tab([T('Etapa', 'Stage'), T('Quem trabalha nela', 'Who works on it')], [(f'{n:02d} · {T(a, c)}', T(b, d)) for n, (a, b, c, d) in enumerate(L, 1)])
    faixa = lambda a, b: reais(a) + (f'–{mil(b)}' if b else '')

    def salarios(grupos):
        return ''.join(f'<h3>{T(a, b)}</h3>' + tab([T('Profissional', 'Worker'), T('Valor na fonte', 'Source figure'), T('Por mês, em reais', 'Per month, in reais')],
                       [(T(p, q), T(x, y), faixa(lo, hi) + ' ' + marca(m)) for p, q, x, y, lo, hi, m in L], (2,)) for a, b, L in grupos)

    lista_rec = lambda L: tab([T('Material', 'Material'), T('Reciclado', 'Recycled')], [(T(a, b), dec(v.replace(',', '.')) + ' ' + marca(m)) for a, b, v, m in L], (1,))

    c = S('axioma', f'''<blockquote class="palavra"><p>{T('Uma civilização verdadeiramente evoluída não é aquela que concentra riqueza, conhecimento e oportunidades nas mãos de poucos, mas aquela que amplia continuamente as possibilidades de trabalho, aprendizado, prosperidade e vida digna para todos os seres humanos.',
          'A truly advanced civilization is not one that concentrates wealth, knowledge and opportunity in the hands of a few, but one that continually widens the possibilities of work, learning, prosperity and a dignified life for every human being.')}</p><cite>{T('Axioma da Dignidade e da Oportunidade Universal · Aldenir Rocha, 31/12/2026', 'Axiom of Dignity and Universal Opportunity · Aldenir Rocha, December 31, 2026 (translated from Portuguese)')}</cite></blockquote>
<p>{T('O objetivo é estreitar a distância entre os salários, dar condições mais dignas a todos e abrir mais degraus nas profissões, para que mais pessoas possam entrar, aprender e subir.', 'The goal is to narrow the distance between wages, give everyone more dignified conditions and add more steps to each profession, so that more people can enter, learn and rise.')} {T('Ele complementa', 'It complements')} {link('honra-acima-do-poder/', T('A honra acima do poder', 'Honor above power'))}.</p>
<div class="caixa"><p>{T('<b>É um princípio moral e socioeconômico, não uma lei econômica comprovada.</b> As duas radiografias abaixo mostram o tamanho do desafio com dados de cadeias reais.', '<b>This is a moral and socioeconomic principle, not a proven economic law.</b> The two case studies below show the size of the challenge with data from real supply chains.')}</p></div>''')
    def passos(dados):
        return '<ol class="corolarios">' + ''.join(
            f'<li><b>{T(a, x)}</b><br>{T(b, y)}</li>\n' for a, b, x, y in dados) + '</ol>'

    c += S('corolarios',
           f'<h3 id="prosperidade-coletiva">{T("Corolário da prosperidade coletiva", "Corollary of collective prosperity")}</h3><p>{T("O verdadeiro progresso não deve ser medido apenas pela riqueza acumulada pelos indivíduos mais prósperos, mas também pelas oportunidades de desenvolvimento oferecidas àqueles que ainda não tiveram condições de prosperar.", "True progress should be measured not only by the wealth of the most prosperous, but also by the opportunities offered to those who have not yet had the conditions to prosper.")}</p>'
           + f'<h3>{T("Seis corolários propostos para aplicar o axioma", "Six proposed corollaries for putting the axiom into practice")}</h3>'
           + passos(DESDOBRAMENTOS)
           + f'<p><a href="#piloto">{T("Como testar esses princípios em 90 dias", "How to test these principles in 90 days")} →</a></p>')
    c += S('pilares', '<ul class="gestos">' + ''.join(f'<li><span aria-hidden="true">{e}</span><span><b>{T(a, x)}</b><br>{T(b, y)}</span></li>' for e, a, b, x, y in PILARES) + '</ul>')
    c += S('salarios', f'<p>{T("O objetivo não é necessariamente reduzir a remuneração de quem prosperou, mas elevar a base da pirâmide, respeitando a viabilidade financeira e produtiva das empresas.", "The goal is not necessarily to cut the pay of those who have prospered, but to raise the base of the pyramid while respecting what each company can sustain.")}</p>'
           + barras(T('Exemplo hipotético de salários mensais', 'Hypothetical monthly salaries'), T('Simulação conceitual, em reais. Não é tabela salarial do Realmetaverso.', 'A conceptual simulation, in Brazilian reais. Not a Realmetaverso pay scale.'),
                    [(T(a, b), (x, y)) for a, b, x, y in MODELO], reais, (T('Modelo inicial', 'Initial model'), T('Modelo proposto', 'Proposed model')))
           + f'<p>{T("A distância entre o diretor e o auxiliar cai de <b>33,3 vezes</b> para <b>14,3 vezes</b>, sem mexer no salário do diretor.", "The distance between director and assistant falls from <b>33.3 times</b> to <b>14.3 times</b> without touching the director’s salary.")}</p>')
    c += S('simulador', simulador(T))
    c += S('escada', '<ol class="escada">' + ''.join(f'<li><b>{T("Nível", "Level")} {n}</b> · {T(a, b)}</li>' for n, a, b in NIVEIS) + '</ol>'
           + f'<p>{T("A progressão é permanente, por competência, experiência e formação. Nenhum nível é condição social definitiva nem hierarquia de dignidade humana.", "Progression never closes: it follows skill, experience and training. No level is a permanent social condition or a ranking of human dignity.")}</p>'
           + f'<p class="nota">{T("Os seis níveis orientam a formação. Os cinco cargos da simulação são um exemplo salarial independente.", "These six levels guide training. The five roles in the simulation are a separate pay example.")}</p>'
           + f'<div class="caixa t-ambar"><p>{T("<b>Limite.</b> Criar degraus não pode servir para precarizar empregos, fragmentar funções artificialmente ou comprometer a segurança de serviços especializados.", "<b>Limit.</b> Adding steps must never be a way to make jobs precarious, split roles artificially or compromise the safety of specialized services.")}</p></div>')
    c += S('projeto', f'<p>{T("<b>Programa Universal de Dignidade, Empregabilidade e Ascensão Profissional.</b> É a frente do Ecossistema 360X que leva o axioma à prática.", "<b>Universal Program for Dignity, Employability and Professional Advancement.</b> It is the front of the 360X Ecosystem that puts the axiom into practice.")}</p>'
           + tab([T('Frente', 'Front'), T('Papel', 'Role')], [(link(u, n) if u else n, T(a, b)) for n, a, b, u in FRENTES])
           + f'<p class="maxima">{T("Elevar a base, multiplicar as oportunidades e preservar a dignidade.", "Raise the floor, multiply opportunities and preserve dignity.")}</p>'
           + f'<p><a href="#corolarios">{T("Rever os sete corolários", "Review the seven corollaries")}</a></p>'
           + f'<h3>{T("Raízes no Códice", "Roots in the Codex")}</h3><ul class="lista"><li>{link("guildas/#ato63", T("Ato nº 63, Guildas Encantadas", "Act No. 63, Enchanted Guilds"))}: {T("a guilda ganha honra quando ajuda uma pessoa a subir de Faixa.", "a guild earns honor when it helps a person rise a Band.")}</li><li>{link("codice/#leis--ciclo-honra", T("Ato nº 16, Ciclo da Honra", "Act No. 16, Cycle of Honor"))}: {T("o trabalho justo gera salário digno, e o dinheiro tem teto.", "fair work generates a dignified salary, and money has a ceiling.")}</li></ul>')
    c += S('piloto',
           f'<p>{T("<b>Proposta para uma oficina fictícia de eletrônicos.</b> Como passar de aprendiz a auxiliar de conferência com segurança e ganho real por hora? Este exercício não anuncia vagas nem pressupõe parcerias.", "<b>Proposal for a fictional electronics workshop.</b> How can an apprentice safely become a receiving assistant with a real increase in hourly pay? This exercise offers no vacancies and assumes no partnerships.")}</p>'
           + passos(PILOTO)
           + f'<p>{T("A gestão registra cada oferta de promoção, o novo salário e a data de início. Se faltar uma vaga, o participante recebe a comprovação da competência e uma data para reavaliação. A aprovação no curso fica separada da contratação.", "Managers record each promotion offer, new pay and start date. If there is no vacancy, the learner gets proof of skill and a review date. Passing the course is recorded separately from hiring.")}</p>'
           + f'<h3>{T("O que conferir com os trabalhadores", "What to review with workers")}</h3>'
           + tab([T('Indicador', 'Measure'), T('Como acompanhar', 'How to track it')], [(T(a, x), T(b, y)) for a, b, x, y in INDICADORES], pilha=True)
           + f'<div class="caixa t-ciano"><p>{T("<b>Exemplo de balanço.</b> De 12 participantes, 10 concluíram, 8 foram aprovados e 3 assumiram outra função com ganho real. Na oficina, duas admissões e uma saída resultaram em <b>um emprego líquido a mais</b>.", "<b>Example review.</b> Of 12 participants, 10 finished, 8 passed and 3 moved to a new role with a real raise. In the workshop, two hires and one departure added <b>one net job</b>.")}</p></div>'
           + f'<p>{T("Ao fim do piloto, a equipe e a gestão decidem juntas se há orçamento e trabalho para outra turma. Divulguem apenas resultados que preservem o anonimato. Se a diferença salarial cair porque os menores salários saíram da conta, registrem as saídas e revisem a comparação. Pausem a atividade diante de risco ou sobrecarga.", "At the end of the pilot, workers and managers decide together whether there is funding and work for another cohort. Share only results that preserve anonymity. If the pay gap narrows because lower earners left the group, report those exits and revisit the comparison. Pause work if safety or workload becomes a concern.")}</p>')
    cambio = T('Valores convertidos com câmbio ilustrativo de US$ 1 = R$ 5,00, que não é a cotação do dia. Não consideram custo de vida, impostos nem jornada.', 'Converted at an illustrative rate of US$1 = R$5.00, not the current rate. Cost of living, taxes and working hours are not considered.')
    legenda = f'<p class="nota">✅ {T("conferido na fonte em 31/12/2026", "checked at the source on December 31, 2026")} · 📎 {T("do estudo do autor, sem conferência independente", "from the author’s study, not independently checked")}</p>'
    c += S('iphone', f'<p>{T("<b>Quantas pessoas fazem um iPhone?</b> A cadeia da Apple mobiliza milhões de pessoas, mas a empresa não divulga quantas trabalham só no iPhone. Os números abaixo se sobrepõem e não devem ser somados.", "<b>How many people make an iPhone?</b> Apple’s supply chain involves millions of people, but the company does not say how many work on the iPhone alone. The figures below overlap and should not be added up.")}</p>' + nums(NUM_IPHONE) + legenda
           + f'<h3>{T("Empregos na Índia desde 2021", "Jobs in India since 2021")}</h3>' + tab([T('Categoria', 'Category'), T('Empregos', 'Jobs')], [(T(a, b), (v.replace('.', ',') if en else v) + ' ' + marca(m)) for a, b, v, m in INDIA], (1,))
           + f'<h3>{T("As 14 etapas da cadeia", "The 14 stages of the chain")}</h3>' + etapas(ETAPAS_I)
           + f'<p>{T("Em todas elas trabalham também médicos do trabalho, enfermeiros, advogados, contadores, auditores e equipes de limpeza, segurança, alimentação, recursos humanos e administração.", "Occupational physicians, nurses, lawyers, accountants, auditors and cleaning, security, catering, human resources and administrative teams also work across all of them.")}</p>'
           + f'<h3>{T("Dentro da fábrica de montagem", "Inside the assembly plant")}</h3><ol class="etapas">' + ''.join(f'<li>{T(a, b)}</li>' for a, b in MONTAGEM) + f'</ol><p>{T("O número de operários que tocam cada aparelho não é público e varia com a automação da linha.", "The number of workers who handle each phone is not public and varies with automation.")}</p>'
           + f'<h3>{T("Onde cada parte nasce", "Where each part comes from")}</h3>' + tab([T('Lugar', 'Place'), T('Papel', 'Role')], [(f'{e} {T(a, x)}', T(b, y)) for e, a, b, x, y in GEO_I])
           + f'<h3>{T("Quanto cada um recebe", "What each one earns")}</h3><p class="nota">{cambio}</p>' + salarios(SAL_I)
           + f'<p>{T("Em Zhengzhou, a China Labor Watch relatou em 2025 renda de 3.000 a 5.100 yuans por mês com horas extras e semanas de 60 horas ou mais. ✅", "In Zhengzhou, China Labor Watch reported in 2025 monthly earnings of 3,000 to 5,100 yuan with overtime, and weeks of 60 hours or more. ✅")}</p>'
           + f'<h3>{T("Fabricantes de componentes", "Component makers")}</h3>' + tab([T('Empresa e função', 'Company and role'), T('Remuneração média em 2025', 'Average pay in 2025')], [(T(a, b), T(x, y) + ' ' + marca(m)) for a, b, x, y, m in COMP])
           + f'<h3>{T("Quem está na origem: o minerador", "Where it all begins: the miner")}</h3><p>{T("O estudo do autor cita uma pesquisa de julho de 2026 com 320 trabalhadores de minas artesanais de cobre e cobalto no Congo, com renda mediana de US$ 10 a 20 por dia (R$ 50 a 100). A amostra não representa todos os mineradores e não comprova que essas minas abasteçam a Apple. 📎", "The author’s study cites a July 2026 survey of 320 artisanal copper and cobalt miners in Congo, with a median income of US$10 to 20 a day (R$50 to 100). The sample does not represent all miners and does not prove that these mines supply Apple. 📎")}</p>'
           + f'<h3>{T("Material reciclado no iPhone 18 Pro", "Recycled material in the iPhone 18 Pro")}</h3>' + lista_rec(REC_I))
    tot = sum(v for *_, v in FUNC)
    c += S('galaxy', f'<p>{T("O aparelho de referência é o Galaxy S26 Ultra. A Samsung fabrica muitos componentes dentro do próprio grupo e tem fábricas de montagem. Os números cobrem a Samsung Electronics inteira, com televisores, eletrodomésticos e chips.", "The reference phone is the Galaxy S26 Ultra. Samsung makes many components within its own group and runs assembly plants. The figures cover all of Samsung Electronics, including televisions, appliances and chips.")}</p>' + nums(NUM_GAL) + legenda
           + f'<h3>{T("O que fazem os funcionários", "What employees do")}</h3>' + tab([T('Atividade', 'Activity'), T('Pessoas', 'People'), T('Parcela', 'Share')], [(T(a, b), mil(v), dec(round(v / tot * 100, 1)) + '%') for a, b, v in FUNC] + [(f'<b>Total</b> {marca("V")}', mil(tot), '100%')], (1, 2))
           + f'<h3>{T("As 15 etapas da cadeia", "The 15 stages of the chain")}</h3>' + etapas(ETAPAS_G)
           + f'<h3>{T("Onde os celulares são feitos", "Where the phones are made")}</h3>' + tab([T('País', 'Country'), T('Presença', 'Presence')], [(f'{e} {T(a, x)}', T(b, y) + ' ' + marca(m)) for e, a, b, x, y, m in GEO_G])
           + f'<h3>{T("Quanto cada um recebe", "What each one earns")}</h3><p class="nota">{cambio} {T("Também: US$ 1 = 26.000 dong, 1.450 won ou 90 rúpias.", "Also: US$1 = 26,000 dong, 1,450 won or 90 rupees.")}</p>' + salarios(SAL_G)
           + f'<p>{T("A remuneração desse executivo equivale a cerca de <b>39 vezes</b> a média de um funcionário da sede coreana.", "That executive’s pay is about <b>39 times</b> the average at the Korean headquarters.")}</p>'
           + f'<h3>{T("Do que é feito o S26 Ultra", "What the S26 Ultra is made of")} 📎</h3>' + tab([T('Parte', 'Part'), T('Tecnologia', 'Technology')], [(T(a, b), T(x, y)) for a, b, x, y in ANAT])
           + f'<h3>{T("Material reciclado no S26 Ultra", "Recycled material in the S26 Ultra")}</h3>' + lista_rec(REC_G)
           + barras(T('Para onde vai o dinheiro da Samsung', 'Where Samsung’s money goes') + ' ✅', T('Valor econômico distribuído em 2025, em %. É a empresa inteira, não o preço de um Galaxy.', 'Economic value distributed in 2025, in %. This is the whole company, not the price of one Galaxy.'), [(T(a, b), (v,)) for a, b, v in VALOR], lambda v: dec(v) + '%'))
    c += S('comparativo', tab([T('Critério', 'Criterion'), 'Apple', 'Samsung'], [(T(a, b),) + ((x2, y2) if en else (x, y)) for a, b, x, y, x2, y2 in COMPARA])
           + f'<p>{T("A Samsung Electronics tem cerca de 55% mais funcionários próprios que a Apple. Isso não quer dizer que fabrique mais celulares nem que gere mais empregos no total, porque os negócios e a terceirização são diferentes.", "Samsung Electronics has about 55% more employees of its own than Apple. That does not mean it makes more phones or creates more jobs overall, because the businesses and the outsourcing differ.")}</p>'
           + f'<p>{T("🤓 As concorrentes dependem uma da outra: o S26 Ultra usa um processador fabricado pela TSMC, rival da Samsung na fabricação de chips.", "🤓 Rivals depend on each other: the S26 Ultra uses a processor made by TSMC, Samsung’s competitor in chip manufacturing.")} 📎</p>')
    c += S('desigualdade', barras(T('Remuneração mensal na cadeia do iPhone', 'Monthly pay along the iPhone supply chain'), T('Em reais, câmbio ilustrativo. Dados de 2024 a 2026, de fontes diferentes.', 'In Brazilian reais, illustrative rate. Data from 2024 to 2026, from different sources.'), [(T(a, b), (v,)) for a, b, v in DIST], reais)
           + f'<p class="maxima">{T("Entre o operário da Foxconn na Índia e o engenheiro de fabricação da Apple, a diferença nominal vai de 67 a 82 vezes.", "Between the Foxconn worker in India and the Apple manufacturing design engineer, the nominal gap ranges from 67 to 82 times.")}</p>'
           + f'<p>{T("A conta usa o ponto médio das duas vagas da Apple. Não compara poder de compra, produtividade nem jornada, e mostra só o tamanho da distância nominal.", "The calculation uses the midpoint of the two Apple openings. It does not compare purchasing power, productivity or hours; it only shows the size of the nominal gap.")}</p>')
    P = preco_digno()
    us = lambda v, d=0: T('US$ ', 'US$') + (f'{v:,.{d}f}' if en else f'{v:,.{d}f}'.translate(str.maketrans(',.', '.,')))
    pct = lambda v, d=1: dec(f'{v * 100:.{d}f}') + '%'
    cen = [T('Prudente', 'Cautious'), T('Central', 'Central'), T('Alto', 'High')]
    nome = {'iphone': 'iPhone 18 Pro', 'galaxy': 'Galaxy S26 Ultra'}
    cen_i, cen_g = P['iphone'][1][5], P['galaxy'][1][5]
    resumo = [(f'<b>{nome[k]}</b>', us(PRECO[k]), f'<b>{us(PRECO[k] + P[k][1][5])}</b>', f'{us(PRECO[k] + P[k][0][5])} {T("a", "to")} {us(PRECO[k] + P[k][2][5])}') for k in PRECO]
    conta = lambda k: tab([T('Por aparelho', 'Per phone')] + cen, [
        (T('Mão de obra de baixa renda hoje', 'Low-paid labor today'), *(us(x[0], 2) for x in P[k])),
        (T('Reajuste até o salário digno', 'Raise to a living wage'), *('+' + pct(x[1], 0) for x in P[k])),
        (T('Fábricas de peças e montagem', 'Parts and assembly plants'), *(us(x[2], 2) for x in P[k])),
        (T('Mineração e reciclagem 🧮', 'Mining and recycling 🧮'), *(us(x[3], 2) for x in P[k])),
        (T('Limpeza, transporte e loja 🧮', 'Cleaning, transport and store 🧮'), *(us(x[4], 2) for x in P[k])),
        (T('<b>Custo a mais</b>', '<b>Added cost</b>'), *(f'<b>{us(x[5], 2)}</b>' for x in P[k])),
        (T('Sobre o preço de loja', 'Share of store price'), *(pct(x[5] / PRECO[k]) for x in P[k])),
        (T('Preço novo, só com o custo', 'New price, cost only'), *(us(PRECO[k] + x[5]) for x in P[k])),
        (T('Preço novo, com a margem da marca por cima', 'New price, with the brand’s margin on top'), *(us(PRECO[k] + x[5] / (1 - MARGEM)) for x in P[k]))], (1, 2, 3))
    c += S('preco-digno', f'<p>{T("<b>Quanto custaria o celular se quem ganha menos em toda a cadeia recebesse um salário digno?</b> Pela estimativa central, um iPhone 18 Pro subiria cerca de", "<b>What would a phone cost if the lowest-paid people across the chain earned a living wage?</b> In the central estimate, an iPhone 18 Pro would rise by about")} <b>{us(cen_i)}</b> ({reais(cen_i * PTAX)}) {T("e um Galaxy S26 Ultra, cerca de", "and a Galaxy S26 Ultra by about")} <b>{us(cen_g)}</b> ({reais(cen_g * PTAX)}).</p>'
           + tab([T('Aparelho, 256 GB', 'Phone, 256 GB'), T('Preço nos EUA', 'US price') + ' ✅', T('Com salário digno', 'With living wages'), T('Faixa', 'Range')], resumo, (1, 2))
           + barras(T('Custo a mais por aparelho', 'Added cost per phone'), T('Em dólares, nos três cenários.', 'In US dollars, across the three scenarios.'), [(cen[i], (P['iphone'][i][5], P['galaxy'][i][5])) for i in range(3)], us, (nome['iphone'], nome['galaxy']))
           + f'<p class="maxima">{T("Em três anos de uso, a dignidade de quem fez o iPhone custaria cerca de", "Over three years of use, dignity for the people who made the iPhone would cost about")} {us(cen_i / 36, 2)} {T("por mês.", "a month.")}</p>'
           + f'<div class="caixa t-ambar"><p>{T("<b>É uma estimativa, não o custo real das empresas.</b> Nenhuma das duas divulga quanto paga de mão de obra por aparelho. As linhas com 🧮 e a parte dos componentes são hipóteses desta conta. O resultado serve para mostrar a ordem de grandeza.", "<b>This is an estimate, not the companies’ actual cost.</b> Neither discloses labor cost per phone. Rows marked 🧮 and the components share are assumptions made for this calculation. The result shows the order of magnitude.")}</p></div>'
           + f'<h3>{T("O que é salário digno aqui", "What a living wage means here")}</h3><p>{T("É o que cobre alimentação, moradia, saúde, educação e imprevistos de uma família numa semana normal de trabalho, sem depender de hora extra. As referências são da Global Living Wage Coalition.", "It covers food, housing, health, education and emergencies for a family in a normal working week, without relying on overtime. The benchmarks come from the Global Living Wage Coalition.")}</p>'
           + tab([T('Lugar', 'Place'), T('Salário digno por mês', 'Living wage per month'), T('Situação encontrada', 'What was found')], [
               ('🇨🇳 Zhengzhou', T('4.015 yuans', '4,015 yuan') + ' ✅', T('Salário-base a partir de 2.100 yuans. A renda de 3.000 a 5.100 aparece em semanas de cerca de 60 horas ✅', 'Base pay from 2,100 yuan. Earnings of 3,000 to 5,100 come from weeks of about 60 hours ✅')),
               (T('🇻🇳 Vietnã, Região 1', '🇻🇳 Vietnam, Region 1'), T('9,29 milhões de dong', '9.29 million dong') + ' ✅', T('Mínimo legal de 5,31 milhões. A renda média publicada na Samsung de Bac Ninh, 9,7 milhões, já passa da referência ✅', 'Legal minimum of 5.31 million. Published average income at Samsung Bac Ninh, 9.7 million, is already above the benchmark ✅'))])
           + f'<h3>iPhone 18 Pro</h3>' + conta('iphone') + f'<h3>Galaxy S26 Ultra</h3>' + conta('galaxy')
           + f'<h3>{T("Como a conta foi feita", "How it was calculated")}</h3><ul class="lista">' + ''.join(f'<li>{x}</li>' for x in T(
               ['<b>Mão de obra.</b> No cenário prudente, 1,8% do preço, a fatia do trabalho na China medida no iPhone 4 em 2010. No central, US$ 40 de montagem e testes, estimativa do Bank of America, mais US$ 20 para os componentes 🧮. No alto, US$ 40 mais US$ 40 🧮. Os mesmos valores foram aplicados ao Galaxy, por falta de dado próprio 🧮.',
                '<b>Reajuste do iPhone.</b> Compara o ganho por hora em Zhengzhou, com 60 horas por semana, ao salário digno em 40 horas. O cenário alto parte do menor salário-base.',
                '<b>Reajuste do Galaxy.</b> Parte do ponto médio entre a renda média em Bac Ninh e o mínimo legal da Região 1. O cenário alto parte do mínimo legal.',
                '<b>Folga e formação.</b> Os cenários central e alto pagam 10% de horas a mais, para pausas e estudo 🧮.',
                '<b>Origem dos materiais.</b> O ouro de um celular vale de US$ 0,60 a US$ 2,50. A conta entrega à base da mineração um valor igual a esse, e o dobro no cenário alto 🧮.',
                '<b>Serviços.</b> Meia hora, uma hora ou duas horas de trabalho por aparelho, com US$ 3 a mais por hora 🧮.',
                '<b>Margem.</b> A última linha soma a margem bruta de produtos da Apple, 39,9%, sobre o custo novo. Para a Samsung é a mesma taxa, por hipótese 🧮.'],
               ['<b>Labor.</b> The cautious scenario uses 1.8% of the price, the share of labor in China measured for the iPhone 4 in 2010. The central one uses US$40 for assembly and testing, a Bank of America estimate, plus US$20 for components 🧮. The high one uses US$40 plus US$40 🧮. The same amounts were applied to the Galaxy for lack of its own data 🧮.',
                '<b>iPhone raise.</b> It compares hourly earnings in Zhengzhou at 60 hours a week with a living wage at 40 hours. The high scenario starts from the lowest base pay.',
                '<b>Galaxy raise.</b> It starts from the midpoint between average income in Bac Ninh and the Region 1 legal minimum. The high scenario starts from the legal minimum.',
                '<b>Rest and training.</b> The central and high scenarios pay 10% more hours, for breaks and study 🧮.',
                '<b>Raw materials.</b> The gold in a phone is worth US$0.60 to US$2.50. The calculation gives mining workers an equal amount, and double that in the high scenario 🧮.',
                '<b>Services.</b> Half an hour, one hour or two hours of work per phone, at US$3 more per hour 🧮.',
                '<b>Margin.</b> The last row adds Apple’s gross margin on products, 39.9%, on top of the new cost. Samsung uses the same rate as an assumption 🧮.'])) + '</ul>'
           + f'<h3>{T("O resultado faz sentido?", "Does the result make sense?")}</h3><ul class="lista">' + ''.join(f'<li>{x}</li>' for x in T(
               ['<b>Existe um caso real.</b> A Fairphone informa pagar US$ 1,05 por celular como bônus de salário digno. O valor cobre só a parte dela em algumas fábricas, por isso fica bem abaixo desta conta, que tenta cobrir a cadeia inteira. ✅',
                '<b>Existe um limite de comparação.</b> Montar e testar o iPhone nos Estados Unidos, com salários de lá, custaria cerca de US$ 200, ou US$ 160 a mais, segundo o Bank of America. Até o cenário alto fica abaixo disso. ✅'],
               ['<b>There is a real case.</b> Fairphone reports paying US$1.05 per phone as a living wage bonus. That covers only its own share at some factories, so it sits well below this calculation, which tries to cover the whole chain. ✅',
                '<b>There is an upper reference.</b> Assembling and testing the iPhone in the United States at local wages would cost about US$200, or US$160 more, according to Bank of America. Even the high scenario stays below that. ✅'])) + '</ul>'
           + f'<h3>{T("Quem pagaria", "Who would pay")}</h3><p>{T("O cliente, a marca ou os dois. Se a marca absorvesse tudo no cenário central, o preço não mudaria e a conta equivaleria a", "The customer, the brand or both. If the brand absorbed it all in the central scenario, the price would not change and the bill would equal")} {pct(cen_i / PRECO["iphone"])} {T("do preço de loja do iPhone e", "of the iPhone’s store price and")} {pct(cen_g / PRECO["galaxy"])} {T("do Galaxy.", "of the Galaxy’s.")} {T("O aumento só chega ao trabalhador se for pago na folha e conferido por ele. Pagar mais à fábrica, sozinho, não garante isso.", "The raise reaches workers only if it goes into payroll and they can verify it. Paying the factory more does not guarantee that on its own.")}</p>'
           + f'<p class="nota">✅ {T("conferido na fonte em 31/12/2026", "checked at the source on December 31, 2026")} · 🧮 {T("hipótese desta conta", "assumption of this calculation")}. {T("Nesta seção, reais pela Ptax de 30/12/2026, US$ 1 = R$ 5,68, sem impostos. O preço de loja no Brasil está na próxima seção.", "In this section, reais at the December 30, 2026 Ptax rate, US$1 = R$5.68, before taxes. Brazilian store prices are in the next section.")}</p>')
    imp = impostos_iphone()
    tot_i, tot_g = sum(imp.values()), PRECO_BR['galaxy'] * TRIB_GALAXY
    carga = {'iphone': tot_i / PRECO_BR['iphone'], 'galaxy': TRIB_GALAXY}
    extra = {k: [x[5] * PTAX / (1 - carga[k]) for x in P[k]] for k in P}
    d = repartir(imp)
    cem = lambda v: reais(v / tot_i * 100)
    linha = lambda rot, f: (rot, reais(f('iphone')), reais(f('galaxy')))
    c += S('preco-brasil', f'<p>{T("<b>No Brasil, o iPhone 18 Pro custa", "<b>In Brazil, the iPhone 18 Pro costs")} {reais(PRECO_BR["iphone"])}</b>{T(". Nos Estados Unidos, o mesmo aparelho sai pelo equivalente a", ". In the United States the same phone costs the equivalent of")} {reais(PRECO["iphone"] * PTAX)}{T(", antes do imposto local. Pela nossa estimativa, os impostos brasileiros explicam praticamente toda a diferença.", " before local tax. By our estimate, Brazilian taxes explain practically the whole difference.")}</p>'
           + tab([T('Em reais, 256 GB', 'In reais, 256 GB'), 'iPhone 18 Pro', 'Galaxy S26 Ultra'], [
               linha(T('Preço nos EUA, convertido ✅', 'US price, converted ✅'), lambda k: PRECO[k] * PTAX),
               linha(T('Preço de lançamento no Brasil ✅', 'Launch price in Brazil ✅'), lambda k: PRECO_BR[k]),
               linha(T('Impostos estimados dentro dele 🧮', 'Estimated taxes inside it 🧮'), lambda k: PRECO_BR[k] * carga[k]),
               linha(T('Preço no Brasil sem os impostos', 'Price in Brazil without the taxes'), lambda k: PRECO_BR[k] * (1 - carga[k])),
               linha(T('<b>Preço no Brasil com salário digno</b>', '<b>Price in Brazil with living wages</b>'), lambda k: PRECO_BR[k] + extra[k][1]),
               (T('Faixa possível', 'Possible range'), *(f'{reais(PRECO_BR[k] + extra[k][0])}–{mil(PRECO_BR[k] + extra[k][2])}' for k in PRECO_BR))], (1, 2))
           + f'<p>{T("O salário digno acrescentaria cerca de", "Living wages would add about")} <b>{reais(extra["iphone"][1])}</b> {T("ao iPhone e", "to the iPhone and")} <b>{reais(extra["galaxy"][1])}</b> {T("ao Galaxy. Quase metade desse acréscimo no iPhone também seria imposto, porque ele incide sobre o preço maior.", "to the Galaxy. Almost half of the iPhone increase would also be tax, because tax applies to the higher price.")}</p>'
           + f'<h3>{T("Por que fica tão mais caro", "Why it costs so much more")}</h3>'
           + tab([T('Imposto no iPhone, no Ceará', 'Tax on the iPhone, in Ceará'), T('Alíquota', 'Rate'), T('Valor estimado 🧮', 'Estimated amount 🧮')], [
               (T('ICMS, estadual', 'ICMS, state'), '20%', reais(imp['icms'])), (T('IPI, federal', 'IPI, federal'), '15%', reais(imp['ipi'])),
               (T('PIS e Cofins, federais', 'PIS and Cofins, federal'), dec('9.25') + '%', reais(imp['pis'])), (T('Importação, federal', 'Import duty, federal'), '16%', reais(imp['imp'])),
               (f'<b>Total</b>', f'<b>{pct(carga["iphone"], 0)} {T("do preço", "of the price")}</b>', f'<b>{reais(tot_i)}</b>')], (1, 2))
           + '<ul class="lista">' + ''.join(f'<li>{x}</li>' for x in T(
               ['<b>Um imposto entra na base do outro.</b> O de importação aumenta a base do IPI e do ICMS. É o efeito cascata. ✅',
                '<b>O preço dos EUA aparece sem imposto.</b> Lá, a taxa local é somada só no caixa. Aqui, tudo já vem na etiqueta.',
                '<b>O dólar pesa.</b> A Ptax fechou 2026 em R$ 5,68. ✅',
                '<b>O Galaxy é diferente.</b> A Samsung tem fábricas em Manaus e Campinas, e aparelho feito aqui não paga importação do produto pronto. Usamos 40% de carga, estimativa publicada para um celular nacional 🧮.'],
               ['<b>One tax enters the base of another.</b> Import duty raises the base for IPI and ICMS. This is the cascade effect. ✅',
                '<b>US prices are shown before tax.</b> There, local tax is added at checkout. In Brazil, everything is already on the label.',
                '<b>The dollar matters.</b> The Ptax rate closed 2026 at R$5.68. ✅',
                '<b>The Galaxy is different.</b> Samsung has factories in Manaus and Campinas, and phones made in Brazil pay no import duty on the finished product. We used a 40% burden, a published estimate for a Brazilian-made phone 🧮.'])) + '</ul>'
           + f'<h3>{T("Para onde vai o dinheiro dos impostos", "Where the tax money goes")}</h3><p>{T("Primeiro ele é dividido entre os governos. De cada R$ 100 de imposto no iPhone, pela regra da Constituição:", "First it is split among governments. Of every R$100 in tax on the iPhone, under the Constitution’s rules:")}</p>'
           + tab([T('Quem recebe', 'Who receives it'), T('De cada R$ 100', 'Of every R$100'), T('De onde vem', 'Where it comes from')], [
               (T('Estados', 'States'), cem(d['est']), T('75% do ICMS e parte do IPI', '75% of ICMS and part of IPI')),
               (T('União', 'Federal government'), cem(d['uni']), T('Importação, PIS, Cofins e 40% do IPI', 'Import duty, PIS, Cofins and 40% of IPI')),
               (T('Municípios', 'Municipalities'), cem(d['mun']), T('25% do ICMS e parte do IPI', '25% of ICMS and part of IPI')),
               (T('Fundos do Norte, Nordeste e Centro-Oeste', 'Funds for the North, Northeast and Center-West'), cem(d['fun']), T('3% do IPI', '3% of IPI'))], (1,))
           + f'<p>{T("A Cofins financia a seguridade social: saúde, previdência e assistência. O PIS financia o seguro-desemprego e o abono salarial. Os demais entram no caixa geral, e a Constituição obriga estados e municípios a aplicar mínimos em saúde e educação.", "Cofins funds social security: health, pensions and assistance. PIS funds unemployment insurance and the annual wage bonus. The rest goes into general revenue, and the Constitution requires states and municipalities to spend minimum shares on health and education.")}</p>'
           + barras(T('Em que os governos gastam, de cada R$ 100', 'What governments spend on, of every R$100') + ' ✅', T('União, estados e municípios somados, 2024, dados preliminares.', 'Federal, state and municipal combined, 2024, preliminary data.'),
                    [(T(a, b), (v,)) for a, b, v in GASTOS], lambda v: T('R$ ', 'R$') + dec(f'{v:.1f}'))
           + f'<p>{T("Não dá para seguir a nota de R$ 100 do seu celular até uma escola ou um hospital, porque o dinheiro se mistura no caixa. O gráfico mostra o gasto total dos governos, pago também com outros impostos e com dívida.", "You cannot trace the R$100 from your phone to a particular school or hospital, because the money is pooled. The chart shows total government spending, also paid for by other taxes and by debt.")}</p>'
           + f'<p class="nota">✅ {T("conferido na fonte em 31/12/2026", "checked at the source on December 31, 2026")} · 🧮 {T("estimativa desta conta: valor de importação igual a 35% do preço de loja, venda direta pela marca e ICMS geral do Ceará. Outra estimativa publicada, para São Paulo, chega a 41%. As lojas podem vender abaixo do preço de lançamento. Regras de dezembro de 2026, antes da reforma tributária.", "estimate made for this page: customs value equal to 35% of the store price, direct sale by the brand and Ceará’s general ICMS rate. Another published estimate, for São Paulo, arrives at 41%. Stores may sell below launch price. December 2026 rules, before the tax reform.")}</p>')
    c += S('reflexao', f'<p>{T("Um produto extraordinário não nasce só do capital dos acionistas ou da inteligência dos engenheiros. O minerador, o operário, o engenheiro, o programador e o motorista fazem trabalhos diferentes e complementares.", "An extraordinary product does not come only from shareholders’ capital or engineers’ intelligence. The miner, the assembly worker, the engineer, the programmer and the driver do different, complementary work.")}</p>'
           + f'<p>{T("A riqueza empresarial não precisa ser combatida. Ela precisa ser acompanhada de responsabilidade moral e social, como pede o", "Business wealth does not need to be fought. It needs to come with moral and social responsibility, as asked by the")} {link("honra-acima-do-poder/#prosperidade-honrada", T("Axioma da Prosperidade Honrada", "Axiom of Honorable Prosperity"))}.</p>'
           + f'<p class="maxima">{T("Que a inteligência artificial seja um instrumento de emancipação pelo conhecimento, e que o progresso econômico esteja a serviço da humanidade.", "May artificial intelligence be an instrument of emancipation through knowledge, and may economic progress serve humanity.")}</p>'
           + f'<h3>{T("Próximos estudos da Economia 360X", "Next studies in Economy 360X")}</h3><ul class="lista">' + ''.join(f'<li>{x}</li>' for x in T(
               ['Anatomia financeira: quanto do preço fica com a marca, fornecedores, trabalhadores, comércio e governos.', 'Quantos empregos uma cadeia brasileira de smartphones poderia gerar.', 'Índice de Justiça Remuneratória 360X, com método público e revisão jurídica antes de citar empresas.', 'Apple, Samsung e Xiaomi: empregos, salários, lucros e condições de trabalho.'],
               ['Financial anatomy: how much of the price goes to the brand, suppliers, workers, retailers and governments.', 'How many jobs a Brazilian smartphone supply chain could create.', 'A 360X Fair Pay Index, with a public method and legal review before naming companies.', 'Apple, Samsung and Xiaomi: jobs, wages, profits and working conditions.'])) + '</ul>')
    c += S('conferencia', legenda + f'<h3>{T("Corrigido em relação ao estudo original", "Corrected from the original study")}</h3><ul class="lista">' + ''.join(f'<li>{T(a, b)}</li>' for a, b in CORRECOES) + '</ul>'
           + f'<p>{T("As linhas com 📎 vêm do estudo, e a fonte não pôde ser aberta ou não confirmou o número. Confira antes de citar.", "Rows marked 📎 come from the study; the source could not be opened or did not confirm the figure. Check before quoting.")}</p>'
           + f'<h3>{T("Fontes conferidas", "Sources checked")}</h3><ol class="fontes">' + ''.join(f'<li><a href="{u}" rel="noopener">{T(a, b)}</a></li>' for a, b, u in FONTES) + '</ol>')
    c += S('natureza', '<dl class="vig larga">' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in T(
        [('Palavra do autor', 'O objetivo, o axioma, os pilares, o modelo de salários, a escada e o Projeto Dignitas 360X foram enviados por Aldenir Rocha em 31/12/2026.'),
         ('Apoio de IA', 'As duas radiografias foram feitas com ChatGPT. A conferência das fontes, as correções e a edição são do Claude.'),
         ('Aplicação do axioma', 'O corolário da prosperidade coletiva integra o texto original. Os outros seis corolários, o simulador e o piloto são propostas elaboradas com apoio do ChatGPT. Os exemplos são fictícios.'),
         ('Preço com salário digno', 'O cálculo foi pedido por Aldenir Rocha em 31/12/2026 e feito por Claude, com fontes públicas e hipóteses declaradas.'),
         ('Empresas reais', 'Apple, Samsung e as demais aparecem só com dados públicos. Esta página não dá nota, selo nem XP a empresa nenhuma, e nenhuma delas tem vínculo com o Realmetaverso.'),
         ('Natureza', 'Não é Ato nem Diário Oficial. Não cria norma, não dá XP e não altera a Carta das Pétreas.')],
        [('The author’s words', 'The goal, the axiom, the pillars, the wage model, the ladder and Project Dignitas 360X were submitted by Aldenir Rocha on December 31, 2026.'),
         ('AI support', 'Both case studies were made with ChatGPT. Claude checked the sources, made the corrections and edited the page.'),
         ('Applying the axiom', 'The corollary of collective prosperity is part of the original text. The other six corollaries, the simulator and the pilot are proposals developed with help from ChatGPT. The examples are fictional.'),
         ('Price with living wages', 'Aldenir Rocha requested the calculation on December 31, 2026. Claude made it from public sources and stated assumptions.'),
         ('Real companies', 'Apple, Samsung and the others appear only through public data. This page gives no company a score, seal or XP, and none of them is affiliated with the Realmetaverso.'),
         ('Nature', 'It is neither an Act nor an Official Gazette. It creates no rule, grants no XP and does not alter the Charter of Entrenched Clauses.')])) + '</dl>')

    brasao = re.search(r'<div class="brasao">(<svg.*?</svg>)', (R / 'index.html').read_text(encoding='utf-8'), re.S)[1]
    brasao = re.sub(r' role="img" aria-label="[^"]*"', ' aria-hidden="true"', brasao)
    indice = ''.join(f'<a href="#{i}"><span class="n" aria-hidden="true">{e}</span>{T(a, b)}</a>' for i, e, a, b in SECS)
    script = base[base.rfind('<script>\n(function'):].replace('../codice/', s + 'codice/')
    script = script.replace("pref('rm-pele')==='1'", "pref('rm-pele')!=='0'").replace("pref('rm-fonte')==='1'", "pref('rm-fonte')!=='0'")
    if en:
        script = script.replace(s + 'codice/assets/aplicativo.js', '../codice/assets/aplicativo.js')
    script = f'<script defer src="{s}{CAM}simulador.js"></script>' + script
    saida, par = (('en/' + CAM, CAM) if en else (CAM, 'en/' + CAM))
    titulo = T('Dignidade e oportunidade para todos · Dignitas 360X · Realmetaverso', 'Dignity and opportunity for all · Dignitas 360X · Realmetaverso')
    desc = T('Axioma da Dignidade e da Oportunidade Universal, de Aldenir Rocha, com a radiografia de quem faz um iPhone e um Galaxy: etapas, empregos e salários.', 'The Axiom of Dignity and Universal Opportunity, by Aldenir Rocha, with a look at who makes an iPhone and a Galaxy: stages, jobs and wages.')
    ind = T('Índice', 'Contents')
    return cabeca(en, titulo, desc, saida, par) + f'''<body><a class="pular" href="#axioma">{T('Pular para o axioma', 'Skip to the axiom')}</a><div class="topo"><a class="marca" href="{s}{'en/' if en else ''}">Realmetaverso<span>Dignitas 360X</span></a><button class="btn" id="b-pele" type="button" aria-pressed="false" aria-label="{T('Pele de pergaminho', 'Parchment theme')}">📜 <span class="rot">{T('Pergaminho', 'Parchment')}</span></button><button class="btn" id="b-fonte" type="button" aria-pressed="false" aria-label="{T('Fonte de leitura', 'Reading font')}">🔤 <span class="rot">{T('Fonte de leitura', 'Reading font')}</span></button><a class="btn forte" href="{s}{par}" hreflang="{'pt-BR' if en else 'en'}">{T('English', 'Português')}</a></div>
<header class="capa" id="inicio"><div class="emblema"><div class="brasao">{brasao}</div><p class="lema">{T('Elevar a base', 'Raise the floor')}</p></div><div><p class="edicao">{T('Axioma 360X · 31 de dezembro de 2026', '360X Axiom · December 31, 2026')}</p><h1>{T('Dignidade e oportunidade para todos', 'Dignity and opportunity for all')}</h1><p class="ato">{T('Axioma da Dignidade e da Oportunidade Universal · Projeto Dignitas 360X', 'Axiom of Dignity and Universal Opportunity · Project Dignitas 360X')}</p><p class="ementa">{T('Elevar a base, multiplicar as oportunidades e preservar a dignidade.', 'Raise the floor, multiply opportunities and preserve dignity.')}</p><p class="autor"><strong>Aldenir Rocha</strong>{T('Médico, autor e assessor estratégico do Realmetaverso.', 'Physician, author and strategic adviser to the Realmetaverso.')}</p><div class="acoes"><a class="btn forte" href="#axioma">⚖️ {T('Ler o axioma', 'Read the axiom')}</a><a class="btn" href="#corolarios">{T('Corolários', 'Corollaries')}</a><a class="btn" href="#simulador">{T('Simular custos', 'Simulate costs')}</a><a class="btn" href="#preco-digno">💵 {T('Preço digno', 'Fair price')}</a><a class="btn" href="#iphone">📱 iPhone</a><a class="btn" href="#galaxy">📲 Galaxy</a><a class="btn" href="{s}{CAM}Dignitas-360X.pdf"{' hreflang="pt-BR"' if en else ''}>📄 {T('PDF desta página', 'PDF of this page (Portuguese)')}</a></div></div></header>
<div class="corpo"><aside class="indice"><details id="indice" open><summary>{ind}</summary><nav aria-label="{ind}">{indice}</nav></details></aside><main id="conteudo">
{c}</main></div><footer class="rodape" id="creditos"><p><strong>ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X</strong></p><p>{T('Edição: Equipe 360X, com Claude. Sobral, Ceará, 31 de dezembro de 2026.', 'Edited by Equipe 360X, with Claude. Sobral, Ceará, December 31, 2026.')}</p><p>{T('Obra de ficção, filosofia e worldbuilding, com dados públicos de empresas reais nas duas radiografias. Em nome de Jesus Cristo, amém.', 'A work of fiction, philosophy and worldbuilding, with public data on real companies in the two case studies. In the name of Jesus Christ, amen.')}</p></footer>{script}'''


if __name__ == '__main__':
    for en in (False, True):
        destino = R / ('en/' if en else '') / CAM / 'index.html'
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(pagina(en).rstrip() + '\n', encoding='utf-8')
        print(destino)
