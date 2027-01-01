"""Gera honra-acima-do-poder/index.html e a edição em inglês (Axioma 360X, 23/12/2026).
Usa o <head>, os estilos e o script de completude/index.html como casca. Rodar da raiz do repo."""
import re
import sys
from pathlib import Path

R = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SITE = 'https://aldenirfilho.github.io/realmetaverso/'
CAMINHO = 'honra-acima-do-poder/'
base = (R / 'completude/index.html').read_text(encoding='utf-8')

CSS = '''
.hier{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:8px;max-width:76ch}
.hier li{display:grid;grid-template-columns:2.6em 2em minmax(0,1fr);gap:4px 10px;align-items:center;padding:12px 16px;border:1px solid var(--linha2);border-left:4px solid var(--ouro);border-radius:12px;background:var(--painel)}
.hier li.meio{border-left-color:var(--ciano)}
.hier .n{font-family:var(--f-display);font-weight:700;color:var(--ouro2);font-size:1.15rem;font-variant-numeric:tabular-nums}
.hier .em{font-size:1.4rem;line-height:1}
.hier strong{display:block;color:var(--ouro2)}
.hier .faixa{display:block;border:0;background:none;padding:8px 0 0;color:var(--tinta2);font-size:.92rem}
.maxima{font-family:var(--f-display);font-size:clamp(1.15rem,2.6vw,1.5rem);line-height:1.5;color:var(--ouro2);max-width:34em;margin:0 0 14px}
.apl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:82ch}
.apl li{padding:14px 16px;border:1px solid var(--linha2);border-radius:12px;background:var(--painel)}
.apl h3{margin:0 0 4px;font-size:1.05rem;color:var(--ouro2)}
.apl p{margin:0 0 6px}
.apl .perg{font-style:italic;margin:0}
.indice .n{width:1.7em}
@media (max-width:700px){.apl{grid-template-columns:minmax(0,1fr)}}
'''

PT = dict(
    lang='pt-BR', saida=CAMINHO, par='en/' + CAMINHO, sobe='../', locale='pt_BR',
    titulo='A honra acima do poder · Axioma 360X · Realmetaverso',
    desc='Axioma 360X de Aldenir Rocha: o dinheiro como recurso, o poder como responsabilidade, a honra como princípio, '
         'o amor como prioridade e a humanidade como propósito. A hierarquia dos seis valores e a aplicação em seis projetos.',
    pular='Pular para o axioma', selo='Axioma 360X', pele='Pergaminho', pele_l='Pele de pergaminho', fonte='Fonte de leitura',
    outra='English', lema='Honra acima do poder', data='Axioma 360X · 23 de dezembro de 2026',
    h1='A honra acima do poder', ato='Princípio filosófico do Ecossistema 360X',
    ementa='Estabelece uma hierarquia moral: a honra acima do poder, e o dinheiro a serviço da humanidade.',
    cargo='Médico, autor e assessor estratégico do Realmetaverso.',
    b1='⚖️ Ler o axioma', b2='🏛️ Os seis valores', b3='🧭 Nos projetos',
    ind='Índice', secs=[('axioma', '⚖️', 'O axioma'), ('hierarquia', '🏛️', 'Hierarquia de valores'), ('maxima', '💎', 'Máxima central'),
                        ('mesquinhez', '🤲', 'A mesquinhez e a grandeza de espírito'),
                        ('mesquinhez-civilizatoria', '⚖️', 'A Mesquinhez Civilizatória'),
                        ('corolario-ii', '🌱', 'II · Riqueza e responsabilidade moral'),
                        ('honra-seletiva', '⚖️', 'Corolário III · O Paradoxo da Honra Seletiva'),
                        ('prosperidade-honrada', '🏅', 'Axioma da Prosperidade Honrada'),
                        ('projetos', '🧭', 'Aplicação nos projetos'), ('raizes', '🌳', 'Raízes no Códice'),
                        ('curiosidades', '🤓', 'Curiosidades'), ('natureza', '✍️', 'Sobre este axioma')],
    axioma=['Enquanto os seres humanos fizerem da disputa por bens materiais, dinheiro e poder o propósito central de sua existência, as desigualdades tenderão a se perpetuar e aumentar.',
            'Uma humanidade mais justa somente poderá ser construída quando seus integrantes compreenderem o que verdadeiramente importa e atribuírem maior valor à honra, ao amor, à família, à dignidade humana e à preservação da vida do que à acumulação de riquezas e poder.',
            'Isso não significa defender o comunismo, condenar a propriedade privada ou rejeitar a prosperidade individual. Significa estabelecer uma hierarquia moral na qual a honra esteja acima do poder, e o dinheiro seja um instrumento a serviço da humanidade, não a finalidade da existência.'],
    cite='Aldenir Rocha, 23/12/2026',
    limite='<b>É um princípio filosófico e moral, não uma lei econômica comprovada.</b> A desigualdade também depende de instituições, oportunidades, educação e políticas públicas.',
    fins='O que se busca', meios='O que se usa para servir',
    valores=[('🏅', 'Honra e integridade', 'Fundamentos das decisões humanas.'), ('❤️', 'Amor e família', 'Vínculos que dão significado à existência.'),
             ('🤝', 'Humanidade e dignidade', 'Respeito à vida e ao próximo.'), ('📚', 'Conhecimento e trabalho', 'Instrumentos de desenvolvimento.'),
             ('🪙', 'Dinheiro e patrimônio', 'Recursos para segurança e prosperidade.'), ('👑', 'Poder e influência', 'Responsabilidades a serem exercidas com ética.')],
    leitura='Quando dois valores entram em conflito, a lista ajuda a perguntar qual deles está sendo sacrificado. A divisão em dois grupos é leitura do redator.',
    maxima='Que o dinheiro seja um recurso, o poder uma responsabilidade, a honra um princípio, o amor uma prioridade e a humanidade um propósito.',
    lema4='Prosperar sem explorar. Liderar sem oprimir. Conquistar sem destruir. Evoluir sem perder a humanidade.',
    reflexao=(
        'A mesquinhez é a pobreza de espírito que pode habitar até mesmo os homens mais ricos. A verdadeira grandeza humana revela-se na capacidade de prosperar sem desejar a escassez do próximo, de crescer sem impedir o crescimento alheio e de possuir sem perder a capacidade de compartilhar.',
        'Às vezes, o que custa dividir é o mérito. Quem apresenta o trabalho de uma equipe tem o poder de omitir um nome. A honra se manifesta quando essa pessoa faz questão de dizer de quem partiu a ideia, sobretudo se o colega está ausente.',
        'A generosidade também exige discernimento. É possível recusar um pedido, proteger o sustento da família e ainda tratar com respeito quem pediu ajuda.',
        'Quando tenho o poder de abrir uma porta para alguém, o que me faz hesitar?',
    ),
    corolario=(
        'Enquanto a humanidade continuar escolhendo seus líderes predominantemente pela riqueza, pela influência e pela capacidade de conquistar poder, correrá o risco de ser governada por indivíduos moralmente pequenos, mas materialmente gigantes.',
        'A mesquinhez individual torna-se uma tragédia coletiva quando aquele que deveria servir à humanidade utiliza a humanidade para servir a si próprio.',
        'Uma civilização verdadeiramente evoluída deverá desenvolver mecanismos capazes de reconhecer, valorizar e selecionar seus líderes pela honra, pela competência, pela integridade, pela generosidade e pela capacidade de preservar a vida.',
        'Pois quanto maior o poder concedido a um indivíduo, maior deverá ser a grandeza de espírito exigida dele.',
    ),
    principios=['Honra acima do poder.', 'Competência acima da influência.', 'Integridade acima da riqueza.', 'Responsabilidade acima dos privilégios.', 'Humanidade acima dos interesses individuais.'],
    segundo='''<p><strong>Corolário II · A Proporcionalidade da Grandeza de Espírito</strong></p>
<p>Quanto maior a riqueza de um indivíduo, maior deverá ser a sua grandeza de espírito, sua humanidade, sua generosidade e seu compromisso com a honra.</p>
<p>Quanto maior sua capacidade de transformar a realidade, maior deverá ser sua responsabilidade perante aqueles que compartilham essa realidade.</p>
<p>A prosperidade individual é legítima e desejável. Entretanto, a evolução patrimonial deveria ser acompanhada de uma evolução moral proporcional.</p>
<p>Que nenhum indivíduo se torne tão rico materialmente a ponto de se tornar miserável espiritualmente.</p>
<h3>Cinco princípios da prosperidade honrada</h3>
<ul><li>Quanto maior a riqueza, maior a generosidade.</li><li>Quanto maior o poder, maior a responsabilidade.</li><li>Quanto maior a influência, maior a integridade.</li><li>Quanto maior o conhecimento, maior a humildade.</li><li>Quanto maior a capacidade de transformação, maior o compromisso com a humanidade.</li></ul>
<p>Esse princípio preserva a liberdade de prosperar, a propriedade privada e o cuidado com a família. Cada pessoa decide como contribuir sem comprometer o próprio sustento. O valor de uma doação jamais mede a dignidade de alguém.</p>
<h3>O paradoxo da riqueza e da pobreza espiritual</h3>
<p>A maior contradição da prosperidade humana ocorre quando um indivíduo enriquece materialmente enquanto empobrece moralmente.</p>
<p class="maxima">Quanto mais um homem possuir, maior deverá ser sua grandeza de espírito. Que sua honra cresça mais rapidamente que sua fortuna, sua humanidade mais rapidamente que seu poder e sua generosidade mais rapidamente que sua capacidade de acumular.</p>
<p>Na tradição cristã, Lucas 12,48 associa o que recebemos à responsabilidade que assumimos.</p>''',
    terceiro=(
        'Aquele que protege sua família enquanto destrói outras famílias pratica uma lealdade limitada.',
        'Aquele que enriquece seus aliados mediante a exploração dos demais transforma a solidariedade em privilégio.',
        'Aquele que ama os seus, mas despreza a dignidade dos desconhecidos, ainda possui uma humanidade a desenvolver.',
        'A honra alcança sua maior expressão quando o indivíduo possui o poder de prejudicar alguém, poderia fazê-lo impunemente e, ainda assim, escolhe preservar sua dignidade.',
        'Que o amor aos nossos jamais se transforme em autorização para destruir os outros.',
    ),
    ensaio_gta='Leia o ensaio sobre GTA 6 e a honra seletiva',
    prosperidade=(
        'Quanto maior for a capacidade econômica, intelectual, tecnológica e produtiva de uma organização, maior deverá ser sua responsabilidade perante a humanidade.',
        'O mérito de uma empresa será reconhecido pela excelência de suas realizações, pela dignidade proporcionada aos seus trabalhadores, pelos benefícios entregues à sociedade e pela preservação da vida.',
        'A maior honra de um campeão será também contribuir para que os demais se tornem melhores.',
    ),
    intro_apl='O autor propõe o axioma como princípio transversal a seis projetos. Cada um recebe uma pergunta para usar na prática.',
    apl=[('🛰️ Radar 360X', None, 'Reflexão ética ao final dos boletins, separada das notícias.', 'Quem ganha e quem perde com a notícia de hoje?'),
         ('🏰 Realmetaverso', 'sete-livros/#art-6', 'Fundamento do Código de Honra.', 'Eu manteria esta decisão se ela me custasse poder?'),
         ('🤖 NEXUS 360X', 'nexus-360x/', 'Tecnologia a serviço da humanidade.', 'Quem se beneficia desta tecnologia, e quem pode contestar o que ela decide?'),
         ('⚖️ Paradoxos Inexoráveis', 'paradoxos/#acumulacao', 'Paradoxo da acumulação de riqueza e poder.', 'Como uma sociedade enriquece enquanto parte dela perde oportunidades?'),
         ('🌍 SENTINELA 360X', None, 'Avaliação dos impactos humanos do progresso tecnológico.', 'Que dano o indicador de eficiência deixou de fora?'),
         ('🤝 Bolsa de Ajuda 360°', 'constituicao-arcana/#art-21', 'Solidariedade e responsabilidade social.', 'A prestação de contas preserva a dignidade de quem recebeu?')],
    raizes=[('sete-livros/#art-6', 'Ato nº 97, Dez Pilares da Honra', 'o quinto pilar, Humanidade, já dizia “humanidade antes do poder”.'),
            ('sete-livros/#art-5', 'Ato nº 97, axiomas fundadores', '“O poder só é legítimo quando exercido com responsabilidade e em benefício da humanidade.”'),
            ('constituicao/', 'Ato nº 95, Constituição Ética', 'os Sete Pilares e o Juramento do Guardião.'),
            ('justica/', 'Ato nº 94, Justiça Justa', 'o V da Honra pesa o benefício a si e o benefício ao próximo.')],
    cur=['<b>Aristóteles</b> já separava fins e meios. No Livro I da <i>Ética a Nicômaco</i>, a riqueza não é o bem buscado, porque serve apenas para obter outra coisa.',
         '<b>Mateus 6:24</b> trata do mesmo conflito: ninguém pode servir a dois senhores, a Deus e às riquezas.',
         '<b>O índice de Gini</b> mede a desigualdade de renda: 0 é igualdade total e 1 é tudo nas mãos de uma só pessoa. Ele não mede honra, e por isso o axioma não se prova com ele.'],
    nat=[('Palavra do autor', 'O axioma, a hierarquia, a máxima e a coluna de aplicações são de Aldenir Rocha, 23/12/2026.'),
         ('Redação do redator', 'A reflexão sobre a mesquinhez, os três corolários, as perguntas dos projetos, as raízes no Códice e as curiosidades foram escritas com apoio de IA. ChatGPT e Claude auxiliaram na redação original. O autor pode ajustar ou retirar qualquer uma.'),
         ('Natureza', 'Não é Ato nem Diário Oficial. Não cria norma, não dá XP e não altera a Carta das Pétreas.')],
    rodape='Obra de ficção, filosofia e worldbuilding. Em nome de Jesus Cristo, amém.',
    equipe='Edição original da Equipe 360X, com Claude. Sobral, Ceará, 23 de dezembro de 2026. A edição de 31 de dezembro de 2026 acrescentou o Corolário III com apoio de IA (ChatGPT).')

EN = dict(
    lang='en', saida='en/' + CAMINHO, par=CAMINHO, sobe='../../', locale='en_US',
    titulo='Honor above power · 360X Axiom · Realmetaverso',
    desc='A 360X Axiom by Aldenir Rocha: money as a resource, power as a responsibility, honor as a principle, love as a priority '
         'and humanity as a purpose. The hierarchy of six values and how it applies to six projects.',
    pular='Skip to the axiom', selo='360X Axiom', pele='Parchment', pele_l='Parchment theme', fonte='Reading font',
    outra='Português', lema='Honor above power', data='360X Axiom · December 23, 2026',
    h1='Honor above power', ato='A philosophical principle of the 360X Ecosystem',
    ementa='Sets a moral hierarchy: honor above power, and money in the service of humanity.',
    cargo='Physician, author and strategic adviser to the Realmetaverso.',
    b1='⚖️ Read the axiom', b2='🏛️ The six values', b3='🧭 In the projects',
    ind='Contents', secs=[('axioma', '⚖️', 'The axiom'), ('hierarquia', '🏛️', 'Hierarchy of values'), ('maxima', '💎', 'Central maxim'),
                          ('mesquinhez', '🤲', 'Pettiness and generosity of spirit'),
                          ('mesquinhez-civilizatoria', '⚖️', 'Pettiness on a Civilizational Scale'),
                          ('corolario-ii', '🌱', 'II · Wealth and moral responsibility'),
                          ('honra-seletiva', '⚖️', 'Corollary III · The Paradox of Selective Honor'),
                          ('prosperidade-honrada', '🏅', 'Axiom of Honorable Prosperity'),
                          ('projetos', '🧭', 'In the projects'), ('raizes', '🌳', 'Roots in the Codex'),
                          ('curiosidades', '🤓', 'Curiosities'), ('natureza', '✍️', 'About this axiom')],
    axioma=['As long as human beings make the contest for material goods, money and power the central purpose of their existence, inequalities will tend to persist and grow.',
            'A fairer humanity can only be built when its members understand what truly matters and give greater value to honor, love, family, human dignity and the preservation of life than to the accumulation of wealth and power.',
            'This does not mean defending communism, condemning private property or rejecting individual prosperity. It means establishing a moral hierarchy in which honor stands above power, and money is an instrument in the service of humanity, not the purpose of existence.'],
    cite='Aldenir Rocha, December 23, 2026 (translated from Portuguese)',
    limite='<b>This is a philosophical and moral principle, not a proven economic law.</b> Inequality also depends on institutions, opportunities, education and public policy.',
    fins='What we seek', meios='What we use in order to serve',
    valores=[('🏅', 'Honor and integrity', 'The foundations of human decisions.'), ('❤️', 'Love and family', 'Bonds that give meaning to existence.'),
             ('🤝', 'Humanity and dignity', 'Respect for life and for others.'), ('📚', 'Knowledge and work', 'Instruments of development.'),
             ('🪙', 'Money and assets', 'Resources for security and prosperity.'), ('👑', 'Power and influence', 'Responsibilities to be exercised ethically.')],
    leitura='When two values conflict, the list helps us ask which one is being sacrificed. The split into two groups is the editor’s reading.',
    maxima='May money be a resource, power a responsibility, honor a principle, love a priority and humanity a purpose.',
    lema4='Prosper without exploiting. Lead without oppressing. Achieve without destroying. Evolve without losing our humanity.',
    reflexao=(
        'Even the wealthiest among us can be poor in spirit. True greatness lies in prospering without wishing others to go without, in growing while leaving room for others to grow, and in owning things without losing the ability to share.',
        'Sometimes the hardest thing to share is credit. Whoever presents a team’s work has the power to leave out a name. Honor means making a point of saying whose idea it was, especially when that colleague is absent.',
        'Generosity also calls for discernment. We can decline a request, protect our family’s livelihood and still treat the person asking for help with respect.',
        'When I have the power to open a door for someone, what makes me hesitate?',
    ),
    corolario=(
        'As long as humanity chooses its leaders chiefly for their wealth, influence and ability to gain power, it risks being governed by people of vast means and little moral stature.',
        'Individual pettiness becomes a collective tragedy when those entrusted with serving humanity use humanity to serve themselves.',
        'A truly advanced civilization must find ways to recognize, value and choose leaders for their honor, competence, integrity, generosity and ability to protect life.',
        'The more power we entrust to a person, the greater the generosity of spirit we should expect of them.',
    ),
    principios=['Honor above power.', 'Competence above influence.', 'Integrity above wealth.', 'Responsibility above privilege.', 'Humanity above self-interest.'],
    segundo='''<p><strong>Corollary II · How generosity of spirit should grow with wealth</strong></p>
<p>The greater a person’s wealth, the greater their generosity of spirit, humanity, willingness to give and commitment to honor should be.</p>
<p>The more power we have to change the world, the more responsibility we bear toward those who share it with us.</p>
<p>Personal prosperity is legitimate and desirable. Our moral growth should keep pace with the growth of our assets.</p>
<p>May none of us become so materially rich that we find ourselves spiritually impoverished.</p>
<h3>Five principles of honorable prosperity</h3>
<ul><li>Greater wealth calls for greater generosity.</li><li>Greater power calls for greater responsibility.</li><li>Greater influence calls for greater integrity.</li><li>Greater knowledge calls for greater humility.</li><li>Greater ability to bring about change calls for greater commitment to humanity.</li></ul>
<p>This principle respects private property, the freedom to prosper and the duty to care for one’s family. Each person decides how to help while protecting their livelihood. The size of a gift can never measure a person’s worth.</p>
<h3>The paradox of wealth and spiritual poverty</h3>
<p>The deepest contradiction of prosperity arises when a person grows materially richer while becoming morally poorer.</p>
<p class="maxima">The more we own, the more generous in spirit we should become. May our honor grow faster than our fortune, our humanity faster than our power and our generosity faster than our capacity to accumulate wealth.</p>
<p>In the Christian tradition, Luke 12:48 connects what we receive with the responsibility we bear.</p>''',
    terceiro=(
        'Those who protect their own family while destroying other families practice a limited form of loyalty.',
        'Those who enrich their allies by exploiting others turn solidarity into privilege.',
        'Those who love their own but disregard the dignity of strangers have yet to develop their full humanity.',
        'Honor finds its highest expression when someone has the power to harm another person with impunity and still chooses to protect that person’s dignity.',
        'May our love for our own never become a license to destroy others.',
    ),
    ensaio_gta='Read the essay on GTA 6 and selective honor',
    prosperidade=(
        'The greater an organization’s economic, intellectual, technological and productive capacity, the greater its responsibility to humanity should be.',
        'A company will earn recognition for the excellence of its work, the dignity it affords its workers, the benefits it brings to society and its protection of life.',
        'A champion’s greatest honor will also be to help others become better.',
    ),
    intro_apl='The author proposes the axiom as a principle shared by six projects. Each one receives a question to use in practice.',
    apl=[('🛰️ Radar 360X', None, 'An ethical reflection at the end of each bulletin, kept apart from the news.', 'Who gains and who loses from today’s news?'),
         ('🏰 Realmetaverso', 'sete-livros/#art-6', 'Foundation of the Code of Honor.', 'Would I keep this decision if it cost me power?'),
         ('🤖 NEXUS 360X', 'en/nexus-360x/', 'Technology in the service of humanity.', 'Who benefits from this technology, and who can challenge what it decides?'),
         ('⚖️ Inexorable Paradoxes', 'en/paradoxos/#acumulacao', 'The paradox of accumulating wealth and power.', 'How does a society grow richer while part of it loses opportunities?'),
         ('🌍 SENTINELA 360X', None, 'Assessing the human impact of technological progress.', 'What harm did the efficiency indicator leave out?'),
         ('🤝 Bolsa de Ajuda 360°', 'constituicao-arcana/#art-21', 'Solidarity and social responsibility.', 'Does the accounting preserve the dignity of those who were helped?')],
    raizes=[('sete-livros/#art-6', 'Act No. 97, Ten Pillars of Honor', 'the fifth pillar, Humanity, already said “humanity before power”.'),
            ('sete-livros/#art-5', 'Act No. 97, founding axioms', '“Power is legitimate only when exercised responsibly and for the benefit of humanity.”'),
            ('constituicao/', 'Act No. 95, Ethical Constitution', 'the Seven Pillars and the Guardian’s Oath.'),
            ('justica/', 'Act No. 94, Fair Justice', 'the V of Honor weighs benefit to oneself and benefit to others.')],
    cur=['<b>Aristotle</b> already separated ends from means. In Book I of the <i>Nicomachean Ethics</i>, wealth is not the good we seek, because it is only useful for obtaining something else.',
         '<b>Matthew 6:24</b> addresses the same conflict: no one can serve two masters, God and riches.',
         '<b>The Gini index</b> measures income inequality: 0 is complete equality and 1 is everything in one person’s hands. It does not measure honor, so it cannot prove the axiom.'],
    nat=[('The author’s words', 'The axiom, the hierarchy, the maxim and the list of applications are by Aldenir Rocha, December 23, 2026.'),
         ('Editor’s text', 'The reflection on pettiness, all three corollaries, the project questions, the roots in the Codex and the curiosities were written with AI support. ChatGPT and Claude assisted with the original text. The author may adjust or remove any of them.'),
         ('Nature', 'It is neither an Act nor an Official Gazette. It creates no rule, grants no XP and does not alter the Charter of Entrenched Clauses.')],
    rodape='A work of fiction, philosophy and worldbuilding. In the name of Jesus Christ, amen.',
    equipe='Original edition by Equipe 360X, with Claude. Sobral, Ceará, December 23, 2026. The December 31, 2026 edition added Corollary III with AI support (ChatGPT).')


def cabeca(t):
    h = base[:base.find('</style>')]
    meta = lambda k, v: lambda h: re.sub(rf'(<meta (?:name|property)="{k}" content=")[^"]*', lambda m: m[1] + v, h, count=1)
    h = re.sub(r'<title>.*?</title>', f'<title>{t["titulo"]}</title>', h, count=1)
    for k, v in (('description', t['desc']), ('og:title', t['titulo']), ('og:description', t['desc']), ('og:locale', t['locale']),
                 ('og:image', SITE + 'codice/assets/rmv-sete-livros-1672.webp')):
        h = meta(k, v)(h)
    h = h.replace(SITE + 'completude/', SITE + t['saida'])
    h = h.replace('<html lang="pt-BR"', f'<html lang="{t["lang"]}" data-language-peer="/realmetaverso/{t["par"]}"', 1)
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{u}">'
                  for l, u in (('pt-BR', CAMINHO), ('en', 'en/' + CAMINHO), ('x-default', CAMINHO)))
    h = h.replace('<link rel="manifest"', alt + '\n<link rel="manifest"', 1)
    if t['lang'] == 'en':
        h = h.replace('../manifest.webmanifest', '../manifest-en.webmanifest')
        h = re.sub(r'(["(])\.\./', r'\1../../', h)
    assert SITE + t['saida'] in h and 'completude' not in h
    return h + CSS + '</style></head>'


def pagina(t):
    s, sec = t['sobe'], dict((i, (e, n)) for i, e, n in t['secs'])
    en = t['lang'] == 'en'

    def link(u, txt):
        so_pt = ' hreflang="pt-BR"' if en and not u.startswith('en/') else ''
        return f'<a href="{s}{u}"{so_pt}>{txt}</a>'

    def S(i, corpo):
        e, n = sec[i]
        return f'<section class="sec" id="{i}"><h2><span aria-hidden="true">{e}</span>{n}</h2>{corpo}</section>\n'

    brasao = re.search(r'<div class="brasao">(<svg.*?</svg>)', (R / 'index.html').read_text(encoding='utf-8'), re.S)[1]
    brasao = re.sub(r' role="img" aria-label="[^"]*"', ' aria-hidden="true"', brasao)
    itens = ''
    for n, (e, nome, d) in enumerate(t['valores'], 1):
        if n in (1, 4):
            itens += f'<li class="faixa">{t["fins"] if n == 1 else t["meios"]}</li>'
        itens += f'<li{" class=meio" if n > 3 else ""}><span class="n">{n:02d}</span><span class="em" aria-hidden="true">{e}</span><span><strong>{nome}</strong>{d}</span></li>'
    corpo = S('axioma', '<blockquote class="palavra">' + '<br><br>'.join(t['axioma']).join(('<p>', '</p>')) + f'<cite>{t["cite"]}</cite></blockquote><div class="caixa"><p>{t["limite"]}</p></div>')
    corpo += S('hierarquia', f'<ul class="hier">{itens}</ul><p>{t["leitura"]}</p>')
    corpo += S('maxima', f'<p class="maxima">{t["maxima"]}</p><p>{t["lema4"]}</p>')
    maxima, exemplo, limite, pergunta = t['reflexao']
    corpo += S('mesquinhez', f'<p class="maxima">{maxima}</p><p>{exemplo}</p>'
               f'<p>{limite}</p><div class="caixa"><p>{pergunta}</p></div>')
    rotulo = 'Corollary to the axiom' if en else 'Corolário do axioma'
    subtitulo = 'Five principles for NEXUS 360X' if en else 'Cinco princípios para o NEXUS 360X'
    destino_nexus = ('en/' if en else '') + 'nexus-360x/#mesquinhez-civilizatoria'
    chamada = 'Who decides who gets the last place? Explore the NEXUS 360X case' if en else 'Quem decide a última vaga? Veja o caso no NEXUS 360X'
    corpo += S('mesquinhez-civilizatoria',
               f'<p><strong>{rotulo}</strong></p>'
               + ''.join(f'<p>{p}</p>' for p in t['corolario'][:-1])
               + f'<p class="maxima">{t["corolario"][-1]}</p><h3>{subtitulo}</h3><ul>'
               + ''.join(f'<li>{p}</li>' for p in t['principios'])
               + f'</ul><div class="caixa"><p>{link(destino_nexus, chamada)}</p></div>')
    oficina = ('en/' if en else '') + 'nexus-360x/#riqueza-e-responsabilidade'
    caso = 'NEXUS 360X · Who chooses the apprentices?' if en else 'NEXUS 360X · Quem escolhe os aprendizes?'
    bolsa = 'Bolsa de Ajuda 360° · Article 21 (Portuguese)' if en else 'Bolsa de Ajuda 360° · Artigo 21'
    corpo += S('corolario-ii', t['segundo'] + f'<div class="caixa"><p>{link(oficina, caso)}</p>'
               + f'<p>{link("constituicao-arcana/#art-21", bolsa)}</p></div>')
    gta = ('en/' if en else '') + 'gta-6/'
    corpo += S('honra-seletiva',
               ''.join(f'<p>{p}</p>' for p in t['terceiro'][:-1])
               + f'<p class="maxima">{t["terceiro"][-1]}</p>'
               + f'<div class="caixa"><p>{link(gta, t["ensaio_gta"])}</p></div>')
    liga = ('en/' if en else '') + 'nexus-360x/liga-nacional-do-merito/'
    chamada_liga = '360X National Merit League' if en else 'Liga Nacional do Mérito 360X'
    credito = 'Project 360X · December 23, 2026' if en else 'Projeto 360X · 23 de dezembro de 2026'
    exemplo = ('The second corollary addresses personal wealth. This axiom applies that responsibility to organizations. '
               'How does a team share what it has learned with another team?' if en else
               'O segundo corolário trata da riqueza pessoal. Este axioma estende a responsabilidade às organizações. '
               'Como uma equipe pode compartilhar o que aprendeu com outra?')
    corpo += S('prosperidade-honrada', '<blockquote class="palavra">'
               + ''.join(f'<p>{p}</p>' for p in t['prosperidade'])
               + f'<cite>{credito}</cite></blockquote><div class="caixa"><p>{exemplo}</p>'
               + f'<p>NEXUS 360X · {link(liga, chamada_liga)}</p>'
               + f'<p>Dignitas 360X · {link(("en/" if en else "") + "dignitas-360x/", "Dignity and opportunity for all" if en else "Dignidade e oportunidade para todos")}</p></div>')
    corpo += S('projetos', f'<p>{t["intro_apl"]}</p><ul class="apl">' + ''.join(
        f'<li><h3>{link(u, n) if u else n}</h3><p>{d}</p><p class="perg">{"“" + q + "”"}</p></li>' for n, u, d, q in t['apl']) + '</ul>')
    corpo += S('raizes', '<ul class="gestos">' + ''.join(f'<li><span aria-hidden="true">📜</span><span><b>{link(u, n)}</b>: {d}</span></li>' for u, n, d in t['raizes']) + '</ul>')
    corpo += S('curiosidades', '<ul class="gestos">' + ''.join(f'<li><span aria-hidden="true">🔎</span><span>{c}</span></li>' for c in t['cur']) + '</ul>')
    corpo += S('natureza', '<dl class="vig larga">' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in t['nat']) + '</dl>')
    indice = ''.join(f'<a href="#{i}"><span class="n" aria-hidden="true">{e}</span>{n}</a>' for i, e, n in t['secs'])
    inicio = s + ('en/' if en else '')
    script = base[base.rfind('<script>\n(function'):].replace('../codice/', s + 'codice/')
    # Sem preferência salva, a página abre em pergaminho com a fonte de leitura, como a página inicial.
    script = script.replace("pref('rm-pele')==='1'", "pref('rm-pele')!=='0'").replace("pref('rm-fonte')==='1'", "pref('rm-fonte')!=='0'")
    if en:
        script = script.replace(s + 'codice/assets/aplicativo.js', '../codice/assets/aplicativo.js')
    return cabeca(t) + f'''<body><a class="pular" href="#axioma">{t["pular"]}</a><div class="topo"><a class="marca" href="{inicio}">Realmetaverso<span>{t["selo"]}</span></a><button class="btn" id="b-pele" type="button" aria-pressed="false" aria-label="{t["pele_l"]}">📜 <span class="rot">{t["pele"]}</span></button><button class="btn" id="b-fonte" type="button" aria-pressed="false" aria-label="{t["fonte"]}">🔤 <span class="rot">{t["fonte"]}</span></button><a class="btn forte" href="{s}{t["par"]}" hreflang="{"pt-BR" if en else "en"}">{t["outra"]}</a></div>
<header class="capa" id="inicio"><div class="emblema"><div class="brasao">{brasao}</div><p class="lema">{t["lema"]}</p></div><div><p class="edicao">{t["data"]}</p><h1>{t["h1"]}</h1><p class="ato">{t["ato"]}</p><p class="ementa">{t["ementa"]}</p><p class="autor"><strong>Aldenir Rocha</strong>{t["cargo"]}</p><div class="acoes"><a class="btn forte" href="#axioma">{t["b1"]}</a><a class="btn" href="#hierarquia">{t["b2"]}</a><a class="btn" href="#projetos">{t["b3"]}</a></div></div></header>
<div class="corpo"><aside class="indice"><details id="indice" open><summary>{t["ind"]}</summary><nav aria-label="{t["ind"]}">{indice}</nav></details></aside><main id="conteudo">
{corpo}</main></div><footer class="rodape" id="creditos"><p><strong>ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X</strong></p><p>{t["equipe"]}</p><p>{t["rodape"]}</p></footer>{script}'''


for t in (PT, EN):
    destino = R / t['saida'] / 'index.html'
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(pagina(t).rstrip() + '\n', encoding='utf-8')
    print(destino)
