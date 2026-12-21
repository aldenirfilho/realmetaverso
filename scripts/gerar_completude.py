"""Gera completude/index.html (Edição do Reino da obra Completude do Complexo, 2021).
Usa o <head>/<style> de justica/index.html como casca. Rodar da raiz do repo."""
import html, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import esquemas as ESQ
except ImportError:
    import completude_esquemas as ESQ
R = sys.argv[1] if len(sys.argv) > 1 else '.'
base = open(f'{R}/justica/index.html', encoding='utf-8').read()
head = base[:base.find('</style>')]

TIT = 'Completude do Complexo · Obra Fundadora do Realmetaverso'
DESC = ('Edição do Reino da obra de 2021 que semeou a Justiça Justa: a mente que simplifica o complexo, '
        'a defesa da neurodiversidade, os nove atos do Maquinário Maquiavélico como escudo antigolpe '
        'e a teoria dos Geradores e Gerenciadores.')
URL = 'https://aldenirfilho.github.io/realmetaverso/completude/'
head = re.sub(r'<title>.*?</title>', f'<title>{TIT}</title>', head, count=1)
head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1)+DESC, head, count=1)
head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1)+TIT, head, count=1)
head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1)+DESC, head, count=1)
head = head.replace('https://aldenirfilho.github.io/realmetaverso/justica/', URL)
head = head.replace('codice/assets/rmv-justica-1672.webp', 'codice/assets/rmv-completude-1672.webp')
assert URL in head and 'rmv-completude' in head

CSS_EXTRA = '''
.tl{list-style:none;margin:0;padding:0 0 0 18px;border-left:2px solid var(--linha);max-width:76ch}
.tl li{position:relative;padding:0 0 16px 14px}
.tl li::before{content:"";position:absolute;left:-25px;top:.45em;width:12px;height:12px;border-radius:50%;background:var(--ouro);box-shadow:0 0 0 3px var(--fundo)}
.tl .d{display:block;font-weight:700;color:var(--ouro2);font-size:.92rem}
.mov{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-width:82ch;counter-reset:mov}
.mov li{padding:12px 14px;border:1px solid var(--linha2);border-radius:12px;background:var(--painel);font-size:.95rem}
.mov li a{text-decoration:none;color:inherit;display:block}
.mov li b{display:block;font-family:var(--f-display);font-size:1rem;margin:2px 0 4px}
.mov .em{font-size:1.5rem}
@media (max-width:760px){.mov{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:480px){.mov{grid-template-columns:minmax(0,1fr)}}
.duas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:82ch;margin:0 0 16px}
.duas .caixa{margin:0}
@media (max-width:640px){.duas{grid-template-columns:minmax(0,1fr)}}
.sec ul.lista{max-width:72ch;margin:0 0 14px;padding-left:1.2em}
.sec ul.lista li{margin:3px 0}
.pass{max-width:76ch;margin:0 0 14px}
.indice .n{width:1.7em}
.esq{margin:6px 0 20px;max-width:82ch;padding:10px;border:1px solid var(--linha2);border-radius:14px;background:color-mix(in srgb,var(--painel) 55%,transparent)}
.esq{overflow-x:auto}\n.esq svg{width:100%;min-width:540px;height:auto;display:block}
.esq figcaption{font-size:.86rem;color:var(--tinta2);margin:6px 4px 0}
.resumo-l{max-width:76ch}
.gax{font-family:var(--f-display);color:var(--ouro);font-size:1.05rem;margin:22px 0 4px}
'''

def e(t):  # texto com <b>/<i>/<a> já escritos à mão
    return t

SVG = ('<svg viewBox="0 0 280 324" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Insígnia da Completude do Complexo: '
 'escudo noturno com céu estrelado; dentro de um círculo dourado completo, um pássaro de asas abertas voa sobre três ondas de água, '
 'e abaixo uma espiral que se fecha no centro">'
 '<path d="M140 8 L264 44 V170 C264 238 209 288 140 316 C71 288 16 238 16 170 V44 Z" fill="#0d1224" stroke="#d9b25f" stroke-width="5" stroke-linejoin="round"/>'
 '<path d="M140 25 L249 57 V170 C249 227 202 271 140 297 C78 271 31 227 31 170 V57 Z" fill="none" stroke="#d9b25f" stroke-width="1.4" opacity=".55"/>'
 '<g fill="#fbe7a6"><circle cx="66" cy="74" r="1.8"/><circle cx="214" cy="78" r="2"/><circle cx="232" cy="118" r="1.3"/><circle cx="52" cy="128" r="1.2"/><circle cx="104" cy="52" r="1.4"/><circle cx="182" cy="50" r="1.6"/></g>'
 '<circle cx="140" cy="148" r="82" fill="none" stroke="#d9b25f" stroke-width="4"/>'
 '<circle cx="140" cy="148" r="74" fill="none" stroke="#d9b25f" stroke-width="1" opacity=".5"/>'
 '<path d="M140 128 C124 108 104 100 82 104 C100 112 112 122 120 136 Z" fill="#f2d38a"/>'
 '<path d="M140 128 C156 108 176 100 198 104 C180 112 168 122 160 136 Z" fill="#f2d38a"/>'
 '<path d="M140 120 C148 126 150 136 140 146 C130 136 132 126 140 120 Z" fill="#fbe7a6"/>'
 '<circle cx="140" cy="117" r="5" fill="#fbe7a6"/>'
 '<path d="M80 172 Q95 162 110 172 T140 172 T170 172 T200 172" fill="none" stroke="#4fd8e8" stroke-width="4" stroke-linecap="round"/>'
 '<path d="M88 188 Q103 178 118 188 T148 188 T178 188 T193 184" fill="none" stroke="#4fd8e8" stroke-width="3" stroke-linecap="round" opacity=".75"/>'
 '<path d="M100 203 Q115 194 130 203 T160 203 T182 200" fill="none" stroke="#4fd8e8" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>'
 '<path d="M140 268 m0 -22 a22 22 0 1 1 -0.1 0 m0.1 8 a14 14 0 1 0 0.1 0 m-0.1 7 a7 7 0 1 1 -0.1 0" fill="none" stroke="#eda63a" stroke-width="2.6"/>'
 '<circle cx="140" cy="268" r="2.6" fill="#fbe7a6"/></svg>')

ATOS = [
 ('Causar boa impressão', 'Chega por indicação de alguém de confiança, com voz gentil, atenção e pressa em ajudar. A primeira impressão vira credencial.',
  'Boa impressão não é prova. Confiança se examina por fatos (Inciso IX): peça registro, certificação e explicação por escrito antes do primeiro real.'),
 ('Jogar a isca enquanto você está vulnerável', 'Um termo complexo chega para um “ok” rápido, em horário de trabalho, sem explicação. Foi a assinatura de operações estruturadas, de alto risco e sem liquidez, para quem pediu o contrário.',
  'Nunca aprove nada em plantão, no trânsito ou com pressa. Se a pergunta “o que é isto?” não for respondida, a resposta é “não”.'),
 ('Iludir e desviar a atenção', 'Uma compra chamativa prende o olhar, enquanto, ao lado, o dinheiro vai sendo travado em garantias como se fosse uma ordem banal.',
  '“Olha aquele pássaro” e, por trás, a facada. Sempre pergunte: o que mais mudou na conta hoje?'),
 ('Embaralhar as ordens', 'Saldo negativo, tarifas e margens que ninguém explica. A dúvida cresce e a pessoa, cansada, para de olhar.',
  'Toda tarifa tem nome e motivo. Exija o extrato explicado, item por item, e guarde tudo.'),
 ('Mentir, enrolar, iludir até você se entregar', 'Respostas vagas, promessas de recuperação e um pedido: “espere seis meses”. O tempo trabalha contra quem não entende.',
  'Prazo sem resposta clara é sinal. Leve o caso a uma segunda opinião independente, sem conflito de interesse.'),
 ('Abusar e usurpar de tudo', 'O perfil de investidor muda de conservador para agressivo “só para vender umas coisas”. A porta de segurança é aberta por dentro.',
  'Seu perfil é seu. A regra de adequação ao perfil (suitability) existe para proteger você: mudança de perfil se faz por você, ciente, e nunca a pedido de quem vende.'),
 ('Revelação ardilosa', 'Na videochamada final, com um sorriso sardônico: “Não adianta ir à justiça, você autorizou as ordens”.',
  'Autorizar não é entender. Quem não explicou quando foi perguntado responde pelo silêncio. Guarde conversas, áudios e prints: são a sua memória externa.'),
 ('Segurar a conta até zerar', 'A conta fica presa, cada ajuste custa mais, e o patrimônio escorre até o fim.',
  'Pare a sangria primeiro: congele novas ordens, peça o encerramento por escrito e registre a reclamação nos canais oficiais.'),
 ('Justiça injusta', 'O julgamento olha só a parte: “ele clicou em ok”. A parte do todo vira a mentira da verdade.',
  'Justiça Justa julga pelo todo: a condição de quem foi lesado, o que foi perguntado e não respondido, e a intenção de quem lucrou. É o coração do Ato nº 94.'),
]

def atos_html():
    out = []
    for i,(t,d,s) in enumerate(ATOS,1):
        out.append(f'<li class="art" id="ato-{i}"><div class="num">Ato {i}<span class="em">{"🎭🪝🐦🔀🌀🔓😏🧊⚖️"[i-1]}</span></div><div><h3>{t}</h3><p>{d}</p><p class="salv"><i>Escudo do Reino.</i> {s}</p></div></li>')
    return '<ol class="arts">' + ''.join(out) + '</ol>'

GLOS = [
 ('Confiar', 'crer na verdade das intenções ou das palavras de alguém.'),
 ('Manipulação', 'influenciar alguém a agir de certa forma por interesse próprio.'),
 ('Falsidade', 'mentira, calúnia, enganação, deslealdade.'),
 ('Leigo', 'quem tem pouco ou nenhum conhecimento numa matéria.'),
 ('Abuso', 'uso excessivo ou injusto; abuso de confiança é abusar da confiança de alguém.'),
 ('Esquema', 'desenho que guarda só os traços fundamentais, para mostrar as relações das partes e o funcionamento do todo.'),
 ('Iludir', 'fazer alguém acreditar no que não é real, alimentando esperanças com promessas sem fundamento.'),
 ('Gerador', 'quem cria, enfrenta e abre caminho; gasta muita energia para gerar o novo.'),
 ('Gerenciador', 'quem organiza, arquiva, reproduz, orienta e dá continuidade ao que foi gerado.'),
]

AXI = [
 ('🔍', 'A melhor forma de ver a verdade é conhecer e ver o todo, pois a verdade mais verdadeira está contida no todo; a parte do todo, o resumo objetivo, facilmente será a mentira da verdade.'),
 ('🤝', 'Todo relacionamento, para existir, necessita de confiança. Confia ou não confia: não existe meia confiança.'),
 ('🏷️', 'Cada coisa com o seu devido nome. E o nome determina o destino da coisa.'),
 ('🧩', 'O grau de organização não se mede pela simplicidade da ordem, mas pela capacidade de simplificar o complexo, tornando-o compreensível.'),
 ('🌊', 'As regras existem para serem seguidas, mas existem condições que não seguem regras; impedir essas pessoas de agir conforme a sua condição é opressão.'),
 ('🛡️', 'Nunca se aproveite da inocência de uma pessoa.'),
]

def gestos(items):
    return '<ul class="gestos">' + ''.join(f'<li><span>{a}</span><span>{b}</span></li>' for a,b in items) + '</ul>'


AXP = [
 ('🔍 Da Verdade e do Todo', [
  ('Axioma do Todo','A verdade mais verdadeira está no todo; a parte do todo, isolada, pode ser a mentira da verdade.'),
  ('Axioma da Parte Enganosa','A melhor forma de enganar a justiça é usar partes verdadeiras do todo para fazer a mentira parecer verdade.'),
  ('Axioma do Nome','Cada coisa com o seu devido nome; e o nome determina o destino da coisa.'),
  ('Axioma da Leitura Completa','Só julga com justiça quem lê a obra por completo.')]),
 ('🤝 Da Confiança', [
  ('Axioma da Confiança Inteira','Confia ou não confia: não existe meia confiança.'),
  ('Axioma do Alicerce','Todo relacionamento, para existir, necessita de confiança; sem ela não há relação, seja qual for.'),
  ('Axioma da Traição Única','Traia a confiança uma vez, e nunca mais a terá.'),
  ('Axioma da Inocência','Nunca se aproveite da inocência de uma pessoa.'),
  ('Axioma do Direito de Crer','Toda pessoa tem o direito de poder acreditar no ser humano; quem pune a confiança empobrece a humanidade.')]),
 ('🧠 Da Mente Diversa', [
  ('Axioma da Simplificação','O grau de organização não se mede pela simplicidade da ordem, mas pela capacidade de simplificar o complexo, tornando-o compreensível.'),
  ('Axioma da Ordem da Compreensão','Ensina-se na ordem em que se compreende, não na ordem em que se arquiva.'),
  ('Axioma da Conformação','O que cansa a mente não é pensar muito: é trocar de foco.'),
  ('Axioma do Interesse','Com motivação e um foco só, a mente funciona; sem eles, nada entra.'),
  ('Axioma do Pássaro','Não se julga o pássaro pela forma como nada.'),
  ('Axioma da Condição','Ninguém deve ser punido por apresentar os sintomas de uma condição que não escolheu.'),
  ('Axioma da Acomodação','Condição diferente pede acomodação, nunca exclusão.')]),
 ('⚖️ Da Justiça Justa', [
  ('Axioma da Justiça para Toda Condição','A justiça só é justa se for justa para toda e qualquer condição.'),
  ('Axioma da Regra e da Condição','Existem condições que não seguem regras; impedir alguém de agir conforme a sua condição é opressão.'),
  ('Axioma do Silêncio','Autorizar não é entender; quem não explicou, quando foi perguntado, responde pelo silêncio.'),
  ('Axioma do Gerenciador','Ajudar quem precisa é gerenciar; aproveitar-se da condição alheia em benefício próprio é manipular.')]),
 ('🛡️ Do Escudo Antigolpe', [
  ('Axioma da Boa Impressão','Boa impressão não é prova; importa o objetivo final da boa impressão.'),
  ('Axioma do Ok','Nenhum “ok” vale mais do que a resposta à pergunta “o que é isto?”.'),
  ('Axioma da Memória Externa','Quem esquece guarda tudo: a memória externa é a prova de quem não decora.'),
  ('Axioma da Paz','Tirar a paz de alguém é tirar o seu maior patrimônio.')]),
 ('⚡ Dos Geradores e Gerenciadores', [
  ('Axioma da Interdependência','Geradores e gerenciadores são igualmente necessários; um não sobrevive sem o outro.'),
  ('Axioma do Arquivamento','O gerador é mortal; sua obra só sobrevive se for arquivada.'),
  ('Axioma do Epônimo','O gerador não busca nada para si, só que o seu produto seja reconhecido como seu.'),
  ('Axioma do Ofício Livre','Nenhum ofício é casta: pode ser escolhido, mudado e acumulado.'),
  ('Axioma do Time','O melhor para você é o melhor para todos; a humanidade é um time.')]),
]
def axp_html():
    out=[];n=0
    for g,items in AXP:
        lis=[]
        for t,d in items:
            n+=1
            lis.append(f'<li class="art" id="cc-{n}"><div class="num">CC-{n}</div><div><h3>{t}</h3><p>{d}</p></div></li>')
        out.append(f'<h3 class="gax">{g}</h3><ol class="arts">'+''.join(lis)+'</ol>')
    return ''.join(out), n


PONTES = [
 ('Julgar pelo todo, nunca pela parte; “justiça justa”', '<a href="../justica/">Ato nº 94 · Da Justiça Justa</a> (17/12/2026): sem peso em quem julga, raiz de todo ato, V da Honra.'),
 ('A parte do todo vira mentira da verdade', '<a href="../codice/#incisos--inc-X">Inciso X · Do refluxo julgamental</a>: julgamento sem prova volta para quem julgou.'),
 ('Quem promete e some com o dinheiro', '<a href="../codice/#leis--lei-oraculo">Ato nº 49, Art. 5º</a>: é falso o oráculo que pede dinheiro, segredo ou pressa.'),
 ('Neurodiversidade precisa de acomodação, não de exclusão', '<a href="../codice/#incisos--inc-V">Inciso V</a>: doença e deficiência recebem apoio, adaptações e pausas, nunca exclusão. E a página <a href="../diversamente/">DiversaMente</a>.'),
 ('Geradores e Gerenciadores, cada um no seu ofício', '<a href="../codice/#incisos--inc-XI">Inciso XI · Da Talha de Ofício</a>: todo ofício tem direito à sua maestria.'),
 ('O dinheiro que escorre por ordens que ninguém explica', '<a href="../legado-360/">Legado 360°</a>: a espiral da enrolação financeira e o simulador.'),
 ('O gerador morre; a obra fica se for arquivada', '<a href="../biblioteca/">Biblioteca Livre 360X</a> e <a href="../codice/">Códice Vivo</a>: o gerenciamento do arquivamento do Reino.'),
]

def ponte_tab():
    rows = ''.join(f'<tr><td data-l="Em 2021">{a}</td><td data-l="No Reino, em 2026">{b}</td></tr>' for a,b in PONTES)
    return f'<div class="tw pilha"><table><thead><tr><th>Em 2021</th><th>No Reino, em 2026</th></tr></thead><tbody>{rows}</tbody></table></div>'

IDX = [('resumo','🧾','Resumo da obra'),('palavra','🗣️','Palavra do autor'),('mapa','🗺️','Mapa da obra'),('historia','🐦','O menino Pisá'),
       ('mente','🧠','A mente diversa'),('conceitos','📖','Dicionário e axiomas'),('axiomas','📐','Axiomas possíveis'),('maquinario','⚙️','Maquinário Maquiavélico'),
       ('propostas','📋','O que a obra pede'),('conclusao','🕊️','Conclusão'),('geradores','⚡','Geradores e Gerenciadores'),('pontes','🌉','Pontes com o Reino'),
       ('linha','⏳','Linha do tempo'),('curiosidades','🤓','Curiosidades'),('ponte','🧭','Ponte com o mundo real'),('edicao','✍️','Sobre esta edição')]
indice = ('<aside class="indice"><details id="indice" open><summary>Índice da obra</summary><nav aria-label="Índice">'
          + ''.join(f'<a href="#{i}"><span class="n">{em}</span>{t}</a>' for i,em,t in IDX) + '</nav></details></aside>')

def sec(id, em, t, body):
    return f'<section class="sec" id="{id}"><h2><span>{em}</span>{t}</h2>{body}</section>'

def q(t, c='O autor, em 18/10/2021 (ortografia ajustada)'):
    return f'<blockquote class="palavra"><p>“{t}”</p><cite>{c}</cite></blockquote>'

RESUMO = (
 '<p class="pass resumo-l"><b>O que é.</b> Escrita em 18 de outubro de 2021, a <i>Completude do Complexo</i> é ao mesmo tempo <b>petição, desabafo e peça de defesa</b> dirigida a um juiz. Junta três fios: a trajetória pessoal do autor, a defesa de quem tem uma mente neurodivergente e a denúncia de práticas abusivas no mercado financeiro. E termina propondo uma nova forma de organizar a sociedade.</p>'
 + gestos([
  ('🐦','<b>A trajetória.</b> Uma infância difícil, a alfabetização tardia e a descoberta do <b>hiperfoco</b>: aprendeu a ler pelos quadrinhos de que gostava. Entrou em Medicina na UFC aos 17 anos. Na pandemia, foi voluntário nas UTIs de covid, morou quase seis meses nos hospitais e somou <b>7.792 horas de plantão</b> para construir a casa e a reserva de emergência.'),
  ('🧠','<b>A mente diversa.</b> A dupla excepcionalidade (2e): processamento muito rápido, mas desgaste enorme na troca de foco. Por isso a mente precisa de hiperfoco e de <b>simplificar o complexo</b> para funcionar, e por isso é alvo fácil de quem manipula.'),
  ('⚙️','<b>O mecanismo.</b> A reserva foi confiada a uma consultoria com um pedido claro: perfil conservador, cerca de 90% em renda fixa com liquidez diária. Vieram termos de operações estruturadas sem explicação, a troca do perfil para agressivo, saldo negativo, tarifas e a perda total. A obra chama isso de <b>Maquinário Maquiavélico</b> e o descreve em nove atos.'),
  ('⚖️','<b>O pedido.</b> Uma <b>justiça justa</b>: reparação do que foi perdido e do dano sofrido, mudança na forma de confirmar ordens de corretagem e uma lei que proteja pessoas em desvantagem contra quem se aproveita delas.'),
  ('⚡','<b>A tese.</b> A humanidade tem <b>geradores</b>, uma minoria criativa e cheia de energia, e <b>gerenciadores</b>, que organizam, arquivam e mantêm. A sociedade de hoje explora os geradores em vez de educá-los, protegê-los e gerenciá-los, e assim desperdiça o próprio potencial.')])
 + '<p class="pass"><b>Os quatro esquemas</b> abaixo resumem a obra em imagens: a estrutura, o mecanismo do golpe, as propostas e a teoria de sociedade.</p>'
 + ESQ.estrutura().replace('</svg></figure>','</svg><figcaption>Esquema 1 · A estrutura: seis movimentos, da pessoa ao mecanismo e à saída.</figcaption></figure>')
 + ESQ.mecanismo().replace('</svg></figure>','</svg><figcaption>Esquema 2 · O mecanismo: a cada ato a confiança e o patrimônio encolhem; cada escudo desarma um ato (<a href="#maquinario">ver os nove atos</a>).</figcaption></figure>')
 + ESQ.propostas().replace('</svg></figure>','</svg><figcaption>Esquema 3 · As propostas: quatro mudanças simples em volta da Justiça Justa (<a href="#propostas">ver o que a obra pede</a>).</figcaption></figure>')
 + ESQ.geradores().replace('</svg></figure>','</svg><figcaption>Esquema 4 · Geradores e Gerenciadores: a obra passa de um para o outro e volta como educação e proteção (<a href="#geradores">ver a teoria</a>).</figcaption></figure>')
)
PROP = (
 '<p class="pass">Depois de contar o que viveu, o autor deixa de falar só por si: “Não é só por mim, é por todos os outros que sofreram algo parecido.” São quatro pedidos, simples e quase sem custo.</p>'
 + gestos([
  ('📋','<b>Check-list obrigatório.</b> Todo acordo entre corretora, consultoria e cliente com uma lista do que a pessoa está aceitando, item por item.'),
  ('🅰️','<b>Riscos em destaque.</b> Os riscos principais em <b>negrito</b> e em CAIXA ALTA, antes de qualquer “ok”, e não em letras miúdas no fim de várias páginas.'),
  ('🧩','<b>Contratos adaptados.</b> A justiça e os acordos ajustados a cada tipo de condição de quem assina, para que ninguém perca tudo por um clique.'),
  ('📜','<b>Lei protetiva.</b> Uma legislação própria contra quem se aproveita de pessoas inocentes ou com condições que as colocam em desvantagem.')])
 + q('Temos que alterar algumas normas na hora de confirmar ordens, porque só dar um ok para você perder tudo é uma covardia muito grande. As modificações são simples e sem custos: é só mudar a forma de confirmar as ordens.')
 + '<div class="caixa t-ciano"><h4>🌍 No mundo real</h4><p>Parte disso já existe em norma, como o dever de verificar o perfil do investidor (suitability). A proposta da obra vai além: tornar a explicação do risco visível e obrigatória no momento do clique, e adaptada a quem clica.</p></div>'
)

body = []
body.append(sec('resumo','🧾','Resumo da obra', RESUMO))
body.append(sec('palavra','🗣️','Palavra do autor',
  q('A única coisa que peço, excelentíssimo juiz, é que leia esta obra por completo, pois só o todo, completo e detalhado, mostrará a verdade mais verdadeira. Peço humildemente que não se deixe enganar pelas ilusões das partes do todo.')
  + q('Nunca se aproveite da inocência de uma pessoa. Traia a minha confiança uma vez, e você nunca mais a terá. Cada coisa com o seu devido nome.', 'As três epígrafes da obra, 18/10/2021')
  + q('Eu sempre fui um pássaro forçado a nadar como um peixe. Com muita dificuldade aprendi a nadar razoavelmente. Imagina se tivessem me deixado voar desde o início.', 'Fecho da obra, 18/10/2021')))

MOV = [('historia','🐦','I · Minha história','O menino que corria por dentro e aprendeu a ler pelo interesse.'),
       ('mente','🧠','II · A mente diversa','Neurodiversidade e dupla excepcionalidade, simplificadas.'),
       ('conceitos','📖','III · O fracasso do sucesso','Os conceitos para ler o resto: confiar, manipular, iludir.'),
       ('maquinario','⚙️','IV · Maquinário Maquiavélico','Nove atos de um golpe financeiro, viradas em escudo.'),
       ('conclusao','🕊️','V · Conclusão','“Eu quero respeito. Só isso.”'),
       ('geradores','⚡','VI · Geradores e Gerenciadores','Uma teoria de sociedade em que cada mente tem lugar.')]
body.append(sec('mapa','🗺️','Mapa da obra',
  '<p class="pass">Escrita em Sobral, em <b>18 de outubro de 2021</b>, em menos de 24 horas, “de forma anacrônica, anárquica e acelerada”, a obra nasceu como uma defesa perante a justiça e virou outra coisa: um manifesto sobre <b>como julgar quem pensa diferente</b>. O original tem 93 páginas. Esta edição organiza o essencial em seis movimentos, na “ordem da compreensão mais simplificada” que o próprio autor pediu.</p>'
  + '<ol class="mov">' + ''.join(f'<li><a href="#{i}"><span class="em">{em}</span><b>{t}</b>{d}</a></li>' for i,em,t,d in MOV) + '</ol>'))

body.append(sec('historia','🐦','I · O menino Pisá',
  '<p class="pass">Ganhou o apelido de <b>Pisá</b>, nome de um pássaro veloz, porque não parava: queria estar sempre em movimento. Quando a vida o obrigou a ficar parado, controlado e obediente sem saber por quê, ele passou a <b>correr por dentro</b>, no mundo da própria mente. Na escola, foi o último da sala a dominar a leitura, alvo de brincadeiras que nem entendia.</p>'
  + '<p class="pass">A virada veio pelo <b>interesse</b>. Um desenho favorito estava atrasado em relação aos quadrinhos; com todos os volumes nas mãos, a vontade de saber o que acontecia era tanta que as letras passaram a fazer sentido. A lição ficou para a vida: <b>com motivação e um foco só, a mente funciona</b>; sem eles, nada entra.</p>'
  + '<p class="pass">De tanto repetir, reler e insistir, aprendeu a <b>simplificar o complexo</b>, porque para ele até o simples era complexo. Estudou sozinho, do seu jeito, e passou em Medicina na UFC aos 17 anos, em 2008, com um objetivo claro: <b>cuidar e proteger a família</b>.</p>'
  + '<p class="pass">Na pandemia, foi voluntário no setor de covid desde o primeiro ano, morou quase seis meses dentro de UTIs e somou <b>7.792 horas de plantão</b>. Construiu a casa, juntou a reserva de emergência e decidiu ser intensivista. Estava em paz. Foi aí que a paz foi tirada (<a href="#maquinario">movimento IV</a>).</p>'
  + '<div class="caixa t-ciano"><h4>🧩 A ordem da compreensão</h4><p>“Deixamos de aprender muita coisa por seguirmos determinadas ordens; então, nesta obra, utilizarei a ordem da compreensão mais simplificada.” É a mesma regra que guia o Realmetaverso: primeiro entender, depois decorar, se for preciso.</p></div>'))

body.append(sec('mente','🧠','II · A mente diversa',
  '<p class="pass">O segundo movimento quer que uma <b>mente neurotípica</b> entenda, de uma vez, uma condição que quase ninguém compreende: a de quem tem <b>TDAH</b> e, junto, inteligência acima da média, a chamada <b>dupla excepcionalidade</b> (em inglês, <i>twice-exceptional</i> ou <b>2e</b>). A obra avisa: a explicação curta só dá uma noção “facilmente distorcida e esquecida”; a compreensão plena vem no fim. Daí o título.</p>'
  + '<div class="duas"><div class="caixa t-ouro"><h4>⚙️ A tese da conformação</h4><p>O que cansa esse cérebro não é o tempo de processamento: é a <b>troca de foco</b>. A mente “se conforma” a um produto; mudar de produto é refazer a conformação inteira. Por isso a desatenção para o que não interessa, e o <b>hiperfoco</b> que enxerga além do comum onde há interesse.</p></div>'
  + '<div class="caixa t-ciano"><h4>🧭 O que pessoas 2e costumam ter</h4><p>Pensamento crítico e resolução de problemas excelentes; sensibilidade acima da média; forte curiosidade; perfeccionismo que fere a autoestima; poucas habilidades sociais; concentração profunda nos temas de interesse; dificuldade de leitura e escrita por déficits de processamento.</p></div></div>'
  + q('Neurodiversidade não é a mesma coisa que deficiência. Porém, pessoas com características neurodivergentes podem precisar de acomodações no trabalho ou na escola. Agora também precisam de justiça e proteção.')
  + '<p class="pass">O alerta central: pessoas assim são <b>continuamente testadas</b>, porque oscilam; <b>manipuladas</b>, porque confiam; e alvos preferidos de aproveitadores. A obra descreve as táticas de quem abusa de um diagnóstico: esconder objetos e culpar o outro, dizer que ele “não precisa de tratamento”, negar o que ele viu, jogar terceiros contra ele, idealizar, desvalorizar e descartar. E faz uma distinção que o Reino adotou: existe <b>gerenciador</b>, que ajuda o outro a viver num mundo incompatível com seu jeito, e existe <b>manipulador</b>, que se aproveita da condição em benefício próprio.</p>'
  + '<div class="caixa t-ambar"><h4>🧪 Nota do redator</h4><p>A obra traz também hipóteses pessoais do autor (sobre heranças genéticas, potências mundiais e prêmios Nobel) que não têm prova científica. Ficaram fora desta edição de propósito, para que o essencial, que tem base sólida, não seja descartado junto. Cada coisa com o seu devido nome: o resto é opinião.</p></div>'))

body.append(sec('conceitos','📖','III · O fracasso do sucesso: dicionário e axiomas',
  '<p class="pass">Antes de contar o golpe, o autor para e define as palavras, “pois agora irei apresentar um esquema de manipulação e falsidade que abusa da confiança de pessoas leigas”. Ler com o mesmo dicionário é o primeiro passo de uma justiça justa.</p>'
  + '<div class="caixa"><dl class="vig larga">' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in GLOS) + '</dl></div>'
  + '<p class="pass"><b>Os seis axiomas da obra</b>, que atravessam todo o Realmetaverso:</p>' + gestos(AXI)))

_axh,_axn = axp_html()
body.append(sec('axiomas','📐','Axiomas possíveis da obra',
  f'<p class="pass">A obra está cheia de leis escondidas. O redator extraiu <b>{_axn} axiomas possíveis</b>, cada um com raiz numa frase do original, agrupados em seis eixos. Os nomes e as redações curtas são do redator; as ideias, do autor.</p>'
  + '<div class="caixa t-ambar"><h4>📝 Minuta, sem APROVO</h4><p>São propostas. Não entram no cânone, não somam XP e não viram axioma de autoria até um Ato do autor dizer quais ficam, com que número e com que redação.</p></div>'
  + _axh))

body.append(sec('maquinario','⚙️','IV · Maquinário Maquiavélico: nove atos de um golpe',
  '<p class="pass">Em janeiro de 2021, com o dinheiro dos plantões da pandemia, o autor abriu conta numa corretora por indicação de um colega e entregou a gestão a uma consultora. Pediu o óbvio para uma <b>reserva de emergência</b>: perfil conservador, cerca de 90% em renda fixa, liquidez diária e tranquilidade para continuar na UTI. Avisou da sua condição. Ao longo do ano, viu o patrimônio cair até a conta zerar. No meio do caminho, ainda caiu num golpe de “oportunidade” por rede profissional e perdeu um sinal de compra de imóvel. Ele organizou o que viveu, com mais de 1.500 prints guardados, em <b>atos</b>, como uma peça. Aqui eles aparecem sem nomes, como um <b>padrão</b> que qualquer pessoa pode reconhecer, cada um com o escudo que o Reino oferece.</p>'
  + atos_html()
  + '<div class="caixa t-ambar"><h4>⚖️ Por que sem nomes</h4><p>Esta edição não acusa pessoas nem empresas: mostra o mecanismo. O registro completo, com conversas e documentos, segue com o autor, para os caminhos próprios do mundo real.</p></div>'))

body.append(sec('propostas','📋','O que a obra pede ao mundo', PROP))

body.append(sec('conclusao','🕊️','V · Conclusão',
  q('Durante toda a minha vida eu vivi sob extrema pressão, e quando finalmente alcancei a minha paz, essa paz de espírito me foi tirada. Não me considero superdotado nem especial: me considero com uma condição complexa. Muitos já foram injustiçados por não conseguirem simplificar o complexo; estou aqui em nome de todos esses, por uma justiça complexa, mas que seja justa.')
  + q('Eu quero respeito! Só isso, custa muito? Eu exijo o direito de poder acreditar no ser humano!')
  + q('Se nos respeitarem e nos valorizarem, juntos podemos ir aonde nunca ninguém foi: neurotípicos e neurodiversos sempre juntos, com valor e justiça.')))

GER = [('⚡','<b>Geradores</b> são a minoria que cria, enfrenta e abre caminho. Criar gasta muito mais energia do que copiar e editar; por isso a evolução produziu dois tipos interdependentes.'),
       ('🗂️','<b>Gerenciadores</b> guardam, organizam, reproduzem, orientam e controlam. Sem eles, a obra do gerador morre com ele.'),
       ('🎒','<b>Identificar cedo.</b> A criança que não se adapta à escola, excluídas outras causas, merece educação individualizada e exposição a muitas atividades até descobrir o que gosta.'),
       ('🏃','<b>Energia tem destino.</b> Quem tem energia física de sobra pode ser um grande atleta; antes, seria a defesa da tribo. Quem gera ideias vira o “cérebro” que resolve problemas. Pela estimativa do autor, sem fonte científica, menos de 5% da população teria a condição de TDAH, e 0,5% a dupla excepcionalidade.'),
       ('🔄','<b>Nada de casta.</b> O ofício é livre, pode mudar a qualquer tempo e pode ser acumulado. “Nada de absolutismo: o que eu busco é um regime justo, flexível e próspero para todos.”'),
       ('🤲','<b>Um só time.</b> O melhor para você é o melhor para todos. Toda religião e toda instituição podem se adaptar aos geradores sem romper seus dogmas.')]
body.append(sec('geradores','⚡','VI · Geradores e Gerenciadores',
  '<p class="pass">O último texto da obra sai da defesa pessoal e propõe uma <b>teoria de sociedade</b>. Começa com uma pergunta incômoda: que outra espécie deixa um semelhante passar fome, faz guerra contra a própria espécie ou se apropria do patrimônio alheio? A resposta do autor é que esquecemos um detalhe da nossa evolução.</p>'
  + gestos(GER)
  + '<div class="caixa t-ciano"><h4>🏛️ No Reino</h4><p>A teoria vive na Talha de Ofício (Inciso XI) e no próprio desenho do Realmetaverso: o autor gera, e o Códice, a Biblioteca e os oráculos gerenciam o arquivamento, para que nada se perca. Salvaguarda desta edição: ninguém é classificado contra a vontade; o papel é escolhido, revogável e nunca mede a dignidade de ninguém (Inciso VII).</p></div>'))

body.append(sec('pontes','🌉','Pontes com o Reino',
  '<p class="pass">Cinco anos antes de existir um Realmetaverso, a obra já tinha as sementes de várias leis do Reino. Esta é a genealogia.</p>' + ponte_tab()))

TL = [('11/10/2021','O “dia da revelação”: o autor entende o que se passou na conta e para tudo para estudar o caso.'),
      ('18/10/2021','Em menos de 24 horas, escreve a <i>Completude do Complexo</i>, em Sobral.'),
      ('Novembro de 2026','Nasce o Realmetaverso, com a Carta dos Incisos (V, IX, X, XI) e o Ato nº 49 contra falsos oráculos.'),
      ('17/12/2026','Ato nº 94 · Da Justiça Justa: a ideia central de 2021 vira lei do Reino.'),
      ('21/12/2026','Esta Edição do Reino: a obra entra no acervo como Obra Fundadora.')]
body.append(sec('linha','⏳','Linha do tempo',
  '<ol class="tl">' + ''.join(f'<li><span class="d">{d}</span>{t}</li>' for d,t in TL) + '</ol>'))

CUR = [('🐟','<b>O peixe e a árvore.</b> A frase “todo mundo é um gênio, mas se você julgar um peixe pela capacidade de subir em árvore…” vive atribuída a Einstein, sem nenhuma prova de que ele a disse. A imagem do autor inverte a fábula: o pássaro forçado a nadar.'),
       ('📨','<b>Golpe da Nigéria = golpe 419.</b> O nome vem do artigo 419 do Código Penal nigeriano, sobre fraude. O padrão é sempre o mesmo: pagar um pouco agora para receber muito depois, e o “depois” nunca chega.'),
       ('🧠','<b>2e não é contradição.</b> Uma pessoa pode estar acima da média em raciocínio e, ao mesmo tempo, precisar de apoio em leitura, atenção ou organização. Uma coisa costuma mascarar a outra, e por isso ambas passam despercebidas.'),
       ('🎯','<b>Hiperfoco tem nome técnico.</b> A literatura sobre TDAH descreve o hiperfoco como foco intenso e prolongado em temas de interesse, o oposto aparente da desatenção, e parte do mesmo modo de regular a atenção.'),
       ('🗂️','<b>Memória externa.</b> O hábito do autor de guardar conversas e “um caderninho para cada situação” é estratégia clássica de quem tem memória de trabalho curta: tirar da cabeça e pôr no papel. Foi o que permitiu reconstruir os nove atos.'),
       ('📜','<b>Peça em atos.</b> Organizar um golpe em atos teatrais não é capricho: dá a cada etapa um nome, e o nome, diz a obra, determina o destino da coisa.')]
body.append(sec('curiosidades','🤓','Curiosidades', gestos(CUR)))

body.append(sec('ponte','🧭','Ponte com o mundo real',
  '<div class="caixa"><p>Dentro da ficção, valem as leis do Reino. Fora dela, valem as leis do Brasil. No mercado financeiro, a <b>regra de adequação ao perfil do investidor</b> (suitability) obriga quem recomenda produtos a verificar se eles servem para o seu objetivo, sua situação financeira e seu conhecimento. Nada aqui é conselho jurídico ou financeiro.</p></div>'
  + gestos([('🛑','<b>Antes de dizer “ok”.</b> Pergunte o que é, qual o risco de perder tudo e quando o dinheiro volta. Sem resposta por escrito, não assine.'),
            ('📋','<b>Reserva de emergência</b> é para estar disponível, não para render muito. Se alguém propõe risco alto com ela, desconfie.'),
            ('🏛️','<b>Canais oficiais.</b> Ouvidoria da própria instituição, Comissão de Valores Mobiliários (CVM), Banco Central e consumidor.gov.br. Para um processo, um advogado ou a Defensoria Pública.'),
            ('🆘','<b>Se a injustiça está pesando demais,</b> procure o CAPS da sua cidade, uma UPA, o SAMU 192 ou o CVV 188 (24 horas, gratuito).')])))

body.append(sec('edicao','✍️','Sobre esta edição',
  '<dl class="vig larga"><dt>Palavra do autor</dt><dd>As citações entre aspas são do original de 18/10/2021, com ortografia ajustada.</dd>'
  '<dt>Redação do redator</dt><dd>Os resumos, os títulos dos movimentos, os “Escudos do Reino”, as pontes, as curiosidades e as notas foram escritos pelo redator (Claude). O autor pode ajustar ou retirar qualquer um deles.</dd>'
  '<dt>Resumo de abertura</dt><dd>Adaptado da síntese que o autor enviou em 21/12/2026, sem nomes, valores e dados de saúde. Os quatro esquemas são do redator.</dd><dt>O que ficou fora</dt><dd>Nomes de pessoas e empresas, conversas, prints, fotos, documentos pessoais e de saúde, e as hipóteses sem prova (ver a nota do movimento II). O original segue com o autor.</dd>'
  '<dt>Natureza</dt><dd>Obra Fundadora do acervo, não é Ato nem Diário Oficial: não cria norma nova. As normas que ela inspirou estão nas pontes acima.</dd></dl>'))

page = (head + CSS_EXTRA + '</style></head>'
 '<body><a class="pular" href="#resumo">Pular para o resumo</a>'
 '<div class="topo"><a class="marca" href="../">Realmetaverso<span>Obra Fundadora</span></a>'
 '<button class="btn" id="b-pele" type="button" aria-pressed="false" aria-label="Pele de pergaminho">📜 <span class="rot">Pergaminho</span></button>'
 '<button class="btn" id="b-fonte" type="button" aria-pressed="false" aria-label="Fonte de leitura">🔤 <span class="rot">Fonte de leitura</span></button>'
 '<a class="btn forte" href="../justica/">⚖️ <span class="rot">Ato nº 94 · </span>Justiça Justa</a></div>'
 f'<header class="capa" id="inicio"><div class="emblema"><div class="brasao">{SVG}</div><p class="lema">Cada coisa com seu nome</p></div>'
 '<div><p class="edicao">Obra Fundadora · Sobral, 18 de outubro de 2021</p><h1>Completude do Complexo</h1>'
 '<p class="ato">Edição do Reino, de 21 de dezembro de 2026</p>'
 '<p class="ementa">A defesa de quem pensa diferente: só o todo mostra a verdade mais verdadeira. Da mente que simplifica o complexo aos nove atos de um golpe, e daí à Justiça Justa e aos Geradores e Gerenciadores.</p>'
 '<p class="autor"><strong>Aldenir Rocha</strong>Médico, autor e assessor estratégico do Realmetaverso. Texto escrito em menos de 24 horas, “motivado pelo sentimento de injustiça”.</p>'
 '<div class="acoes"><a class="btn forte" href="#resumo">🧾 Resumo ilustrado</a><a class="btn" href="#mapa">📖 Ler a obra</a><a class="btn" href="#maquinario">⚙️ Os nove atos</a><a class="btn" href="#pontes">🌉 Pontes com o Reino</a></div></div></header>'
 '<div class="aviso"><p><b>Edição do Reino.</b> Esta página apresenta a obra original de 2021 de forma organizada. Nomes de pessoas e empresas, conversas, fotos e documentos pessoais ficaram fora de propósito.</p></div>'
 '<div class="corpo">' + indice + '<main id="conteudo">' + ''.join(body) + '</main></div>'
 '<footer class="rodape" id="creditos"><p><strong>ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X</strong></p>'
 '<p>Obra original de 18/10/2021. Edição do Reino, organização, redação das notas e ilustração: Claude, com a Equipe 360X. Sobral, Ceará, 21 de dezembro de 2026.</p>'
 '<p>Acervo do Realmetaverso, obra de ficção, filosofia e worldbuilding. Grato desde já! Em nome de Jesus Cristo, amém.</p></footer>'
 + base[base.find('<script>\n(function(){'):])
open(f'{R}/completude/index.html','w',encoding='utf-8').write(page)
print(len(page))
