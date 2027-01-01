"""Gera a ÉGIDE 360X (PT e EN), a matriz pública em JSON e o manifesto de integridade.

Rodar na raiz do repositório: python scripts/gerar_egide.py
Os textos e as notas da matriz ficam só aqui; as páginas são geradas.
"""

import hashlib
import html
import json
import math
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
BASE = 'https://aldenirfilho.github.io/realmetaverso/'
AUTOR = 'ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X'
DATA = '2027-01-01'

BALUARTES = [
    ('I', '🛡️', 'antigolpe', 'Antigolpe', 'Anti-scam'),
    ('II', '📜', 'constituicao', 'Regras e princípios', 'Rules and principles'),
    ('III', '🧬', 'legado', 'Legado de 100 anos', '100-year legacy'),
    ('IV', '🤖', 'conselho', 'Conselho das IAs', 'AI council'),
    ('V', '📊', 'observatorio', 'Observatório', 'Observatory'),
]

PRINCIPIOS = [
    ('❤️', 'Amor e dignidade humana', 'Love and human dignity', [5, 6, 13]),
    ('✝️', 'Fé em Deus, responsabilidade e liberdade de consciência',
     'Faith in God, responsibility and freedom of conscience', [5, 6]),
    ('⚖️', 'Honra, justiça e mérito', 'Honor, justice and merit', [1, 4, 9]),
    ('🧠', 'Conhecimento científico e liberdade intelectual', 'Science and intellectual freedom', [5, 10, 11]),
    ('🏥', 'Medicina humanizada e orientada por evidências', 'Humane, evidence-based medicine', [10, 11, 13]),
    ('👨‍👩‍👦', 'Família e proteção dos vulneráveis', 'Family and protection of the vulnerable', [1, 2, 13]),
    ('🌳', 'Preservação da natureza e das futuras gerações', 'Nature and future generations', [7, 8]),
    ('🤖', 'Tecnologia subordinada à vida e à decisão humana', 'Technology under human decision', [2, 10, 11]),
    ('📖', 'Conhecimento gratuito e acessível', 'Free and accessible knowledge', [4, 8, 9]),
    ('🕊️', 'Paz, diálogo e respeito ao contraditório', 'Peace, dialogue and respect for dissent', [5, 6, 12]),
]

# (baluarte, probabilidade 1–5, impacto 1–5, PT(nome, como ataca, sinal, defesa), EN(idem))
AMEACAS = [
    (0, 4, 5,
     ('Golpes em nome do 360X', 'Alguém cobra por título, XP, amuleto, curso ou acesso que é gratuito, ou pede Pix para uma causa falsa.',
      'Pressa, segredo, chave Pix enviada por mensagem.', 'Conferir o endereço oficial e recusar cobrança que só existe em mensagem.'),
     ('Scams in the name of 360X', 'Someone charges for a title, XP, amulet, course or access that is free, or asks for a transfer to a fake cause.',
      'Urgency, secrecy, payment details sent by message.', 'Check the official address and refuse charges that exist only in a message.')),
    (0, 4, 4,
     ('Clonagem do site, da voz ou do rosto', 'Uma cópia do site ou um vídeo sintético fala como se fosse o autor.',
      'Endereço parecido, vídeo que não aparece em nenhum canal oficial.', 'Confirmar por outro canal já conhecido; denunciar a cópia à plataforma.'),
     ('Cloned site, voice or face', 'A copy of the site or a synthetic video speaks as if it were the author.',
      'A lookalike address, or a video found on no official channel.', 'Confirm through another known channel; report the copy to the platform.')),
    (0, 3, 5,
     ('Tomada de contas', 'Quem controla a conta publica, apaga e cobra com a identidade verdadeira.',
      'Aviso de login desconhecido, publicação que ninguém reconhece.', 'Chave de acesso ou segundo fator, códigos de recuperação fora da nuvem, acesso mínimo para cada ferramenta.'),
     ('Account takeover', 'Whoever controls the account can publish, delete and charge under the real identity.',
      'An unknown login alert, or a post nobody recognizes.', 'Passkey or second factor, recovery codes kept offline, minimum access for each tool.')),
    (1, 3, 4,
     ('Captura comercial', 'Patrocínio ou venda passa a decidir o que se publica e fecha o que era aberto.',
      'Conteúdo elogioso sem aviso de interesse; parte do acervo vira paga.', 'Declarar o interesse no próprio texto e manter a leitura gratuita.'),
     ('Commercial capture', 'Sponsorship or sales start deciding what gets published and close what was open.',
      'Flattering content with no disclosure; part of the collection goes behind a paywall.', 'Disclose the interest in the text itself and keep reading free.')),
    (1, 2, 5,
     ('Culto à personalidade e censura da crítica', 'Discordar vira ofensa e o projeto perde quem aponta os erros.',
      'Crítica apagada sem resposta; autoridade usada no lugar do argumento.', 'Responder ao mérito, registrar a correção e garantir saída livre.'),
     ('Personality cult and silenced criticism', 'Disagreement becomes an offense and the project loses the people who point out errors.',
      'Criticism deleted without an answer; authority used instead of argument.', 'Answer on the merits, record the correction and keep the exit open.')),
    (1, 3, 4,
     ('Uso dos princípios para excluir', 'Fé, honra ou mérito são citados para humilhar ou perseguir alguém.',
      'Texto que divide pessoas em dignas e indignas.', 'Aplicar a regra da dignidade antes de publicar e retirar o que fere pessoas.'),
     ('Principles used to exclude', 'Faith, honor or merit are quoted to humiliate or persecute someone.',
      'Text that sorts people into worthy and unworthy.', 'Apply the dignity rule before publishing and withdraw what harms people.')),
    (2, 4, 5,
     ('Dependência de uma só pessoa', 'Uma ausência do autor interrompe publicação, renovação e resposta a incidentes.',
      'Só uma pessoa sabe entrar, publicar ou restaurar.', 'Nomear dois guardiões, escrever o roteiro de sucessão e ensaiar uma restauração.'),
     ('Reliance on a single person', 'If the author is away, publishing, renewals and incident response stop.',
      'Only one person can log in, publish or restore.', 'Name two custodians, write the succession guide and rehearse a restoration.')),
    (2, 3, 4,
     ('Perda do acervo', 'Uma plataforma encerra, um endereço expira ou um arquivo é sobrescrito.',
      'Link quebrado, hospedagem temporária, cópia que nunca foi testada.', 'Três cópias em dois meios, uma fora do local, e teste anual de restauração.'),
     ('Loss of the collection', 'A platform shuts down, an address expires or a file is overwritten.',
      'Broken link, temporary hosting, a backup nobody has tested.', 'Three copies on two media, one off site, and a yearly restoration test.')),
    (2, 3, 4,
     ('Plágio e direitos de terceiros', 'A obra é copiada sem crédito, ou o próprio acervo usa marca e imagem alheias sem permissão.',
      'Arquivo sem autor, fonte ou licença.', 'Escolher uma licença, registrar a autoria e revisar imagens e marcas de terceiros.'),
     ('Plagiarism and third-party rights', 'The work is copied without credit, or the collection itself uses others’ marks and images without permission.',
      'A file with no author, source or license.', 'Choose a license, record authorship and review third-party images and marks.')),
    (3, 4, 4,
     ('Erro de IA aceito como fato', 'Uma IA inventa fonte ou número, e outra repete o mesmo erro.',
      'Citação sem endereço; várias IAs concordam, mas ninguém abriu a fonte.', 'Abrir a fonte primária. O acordo entre IAs não conta como prova.'),
     ('AI error accepted as fact', 'One AI invents a source or a figure and another repeats the same mistake.',
      'A citation with no address; several AIs agree, yet nobody opened the source.', 'Open the primary source. Agreement between AIs does not count as proof.')),
    (3, 3, 5,
     ('Conteúdo médico errado ou vencido', 'Uma dose, um critério ou uma conduta desatualizada chega a quem está decidindo.',
      'Página clínica sem data de revisão ou sem diretriz citada.', 'Revisão por médico, data de validade visível e retirada imediata diante de dúvida de segurança.'),
     ('Wrong or outdated medical content', 'An outdated dose, criterion or recommendation reaches someone making a decision.',
      'A clinical page with no review date or cited guideline.', 'Review by a physician, a visible expiry date and immediate withdrawal if safety is in doubt.')),
    (3, 3, 4,
     ('Ficção lida como lei, ciência ou medicina', 'Uma norma do Realmetaverso é tomada como conselho jurídico ou de saúde.',
      'Trecho compartilhado sem o aviso de ficção.', 'Aviso no início de cada obra e separação entre ficção, axioma, hipótese e evidência.'),
     ('Fiction read as law, science or medicine', 'A Realmetaverso rule is taken as legal or health advice.',
      'An excerpt shared without the fiction notice.', 'A notice at the top of each work, keeping fiction, axiom, hypothesis and evidence apart.')),
    (4, 3, 5,
     ('Exposição de dados pessoais', 'Dados de paciente, família ou processo entram em página, imagem ou arquivo público.',
      'Nome, rosto, prontuário, endereço ou metadado em material publicado.', 'Anonimizar antes de escrever, revisar imagens e metadados, retirar e registrar se algo escapar.'),
     ('Exposure of personal data', 'Patient, family or court data ends up in a public page, image or file.',
      'A name, face, medical record, address or metadata in published material.', 'Anonymize before writing, review images and metadata, withdraw and record if anything slips through.')),
    (4, 5, 3,
     ('Dispersão de projetos', 'Muitas frentes abertas deixam páginas repetidas, sem dono e sem revisão.',
      'Projeto novo criado antes de encerrar o anterior.', 'Regra da Fase Raízes: um projeto-bandeira por vez e até dois em preparação.'),
     ('Scattered projects', 'Too many open fronts leave duplicate pages with no owner and no review.',
      'A new project begins before the previous one is closed.', 'The Roots Phase rule: one flagship project at a time and up to two in preparation.')),
    (4, 3, 3,
     ('Mudança de lei ou de plataforma', 'Uma regra nova torna inadequado o que antes era permitido.',
      'Aviso de mudança de termos; norma nova de saúde, dados ou IA.', 'Revisão trimestral das regras que atingem o acervo, com data e fonte.'),
     ('Changes in law or platform rules', 'A new rule makes something previously allowed inappropriate.',
      'A terms-of-service notice; a new health, data or AI regulation.', 'A quarterly review of rules affecting the collection, with date and source.')),
]

ARTIGOS = [
    ('Da finalidade', 'A proteção serve a pessoas e princípios. A imagem do autor e o patrimônio do projeto vêm depois.',
     'Purpose', 'Protection serves people and principles. The author’s image and the project’s assets come second.'),
    ('Dos dez princípios', 'São protegidos os dez princípios desta página. Quando dois deles entram em conflito, prevalecem a vida e a dignidade humana.',
     'The ten principles', 'The ten principles on this page are protected. When two of them conflict, life and human dignity prevail.'),
    ('Da crítica', 'Crítica, pergunta, sátira e discordância não são ameaças. Nenhuma defesa pode ser usada para silenciá-las.',
     'Criticism', 'Criticism, questions, satire and disagreement are not threats. No defense may be used to silence them.'),
    ('Da verdade e da correção', 'Toda afirmação de fato indica a fonte. O erro confirmado é corrigido com data e explicação, sem apagar o registro.',
     'Truth and correction', 'Every factual claim states its source. A confirmed error is corrected with a date and an explanation, and the record is kept.'),
    ('Da decisão humana', 'Nenhuma IA ratifica, acusa, diagnostica ou pune. Ela sugere; uma pessoa identificada decide e responde.',
     'Human decision', 'No AI ratifies, accuses, diagnoses or punishes. It suggests; an identified person decides and answers for it.'),
    ('Da gratuidade', 'Ler o acervo é gratuito. Título, XP, honra, sorte e amuleto não se vendem. Doação é voluntária e presta contas.',
     'Free access', 'Reading the collection is free. Titles, XP, honor, luck and amulets are not for sale. Donations are voluntary and accounted for.'),
    ('Da privacidade', 'Não se publica dado de paciente, de criança ou de vida privada. A denúncia segue a mesma regra.',
     'Privacy', 'No patient, child or private-life data is published. Reports follow the same rule.'),
    ('Da consciência', 'A fé do autor inspira a obra e não é exigida de ninguém. Quem crê, quem crê diferente e quem não crê têm o mesmo lugar.',
     'Conscience', 'The author’s faith inspires the work and is required of no one. Believers, people of other faiths and nonbelievers have equal standing.'),
    ('Da defesa lícita', 'A defesa usa registro, correção, denúncia à plataforma e às autoridades e ação judicial. São vedados o ataque, a invasão, a perseguição e a exposição de pessoas.',
     'Lawful defense', 'Defense means keeping records, correcting, reporting to platforms and authorities, and legal action. Attacks, intrusion, harassment and exposing individuals are forbidden.'),
    ('Do direito de resposta', 'Quem for citado em um alerta pode responder. Sem prova, o alerta descreve o golpe e não nomeia o suspeito.',
     'Right of reply', 'Anyone mentioned in an alert may reply. Without proof, an alert describes the scam and does not name a suspect.'),
    ('Da sucessão', 'Dois guardiões escolhidos pelo autor recebem o roteiro para manter o acervo. Eles preservam a obra e não falam em nome dele.',
     'Succession', 'Two custodians chosen by the author receive the guide to maintaining the collection. They preserve the work and do not speak for him.'),
    ('Da emenda', 'Mudanças exigem texto público, motivo, prazo para objeções e ratificação do autor. Os artigos 3º, 5º e 9º só podem ser ampliados.',
     'Amendment', 'Changes require a public text, a reason, time for objections and the author’s ratification. Articles 3, 5 and 9 may only be strengthened.'),
]

MARCOS = [
    ('2027', 'Escolher a licença, arquivar o código em acervo público e nomear dois guardiões.',
     'Choose the license, archive the code in a public repository and name two custodians.'),
    ('2030', 'Três restaurações anuais feitas e documentadas. Formatos revistos.', 'Three yearly restorations done and documented. Formats reviewed.'),
    ('2037', 'Acervo mantido por uma equipe ou instituição, e não por uma única conta.', 'The collection is kept by a team or institution, not by a single account.'),
    ('2052', 'Migração completa de meios e formatos, com comparação das somas de verificação.', 'Full migration of media and formats, with checksums compared.'),
    ('2077', 'Revisão histórica: o que envelheceu, o que errou e o que ainda serve.', 'Historical review: what aged, what was wrong and what still serves.'),
    ('2127', 'Abertura da cápsula e decisão da geração seguinte sobre os próximos 100 anos.', 'The capsule is opened and the next generation decides on the following 100 years.'),
]

ETAPAS = [
    ('Redação', 'A primeira IA escreve e marca o que é fato, hipótese, axioma ou ficção.',
     'Draft', 'The first AI writes and labels what is fact, hypothesis, axiom or fiction.'),
    ('Contraprova', 'Uma IA de outro fornecedor recebe só o texto e procura erros. Ela não vê a defesa da primeira.',
     'Counter-check', 'An AI from another provider gets only the text and looks for errors. It does not see the first one’s reasoning.'),
    ('Fonte aberta', 'Cada número, lei ou citação é conferido na página original.',
     'Open the source', 'Every figure, law or quotation is checked against the original page.'),
    ('Advogado do contraditório', 'Uma terceira revisão escreve a melhor objeção possível. A objeção fica registrada, mesmo se vencida.',
     'Devil’s advocate', 'A third review writes the strongest possible objection. It stays on record even if overruled.'),
    ('Ratificação', 'O autor aprova, devolve ou arquiva. Em texto clínico, a revisão médica é obrigatória.',
     'Ratification', 'The author approves, returns or archives it. Clinical text requires review by a physician.'),
]

RISCO_IA = [
    ('Baixo', 'Ficção, arte, organização', 'Etapas 1 e 5', 'Low', 'Fiction, art, organization', 'Steps 1 and 5'),
    ('Médio', 'História, finanças, leis, religião, empresas', 'Etapas 1 a 5', 'Medium', 'History, finance, law, religion, companies', 'Steps 1 to 5'),
    ('Alto', 'Saúde, acusação contra alguém, segurança', 'Etapas 1 a 5 e um especialista humano', 'High', 'Health, accusations, security', 'Steps 1 to 5 plus a human expert'),
]

PLANO = [
    ('Até 31/01', 'By Jan 31', [
        ('Ativar chave de acesso ou segundo fator nas contas que publicam.', 'Turn on a passkey or second factor for every publishing account.'),
        ('Proteger a versão publicada do site contra gravação direta.', 'Protect the published version of the site from direct writes.'),
        ('Decidir quais artigos complementares entram na Constituição de Proteção 1.0.', 'Decide which complementary articles join Protection Constitution 1.0.')]),
    ('Até 31/03', 'By Mar 31', [
        ('Escolher a licença do acervo.', 'Choose a license for the collection.'),
        ('Nomear dois guardiões e escrever o roteiro de sucessão.', 'Name two custodians and write the succession guide.'),
        ('Levar para o site o que ainda depende de hospedagem temporária.', 'Move anything still on temporary hosting into the site.')]),
    ('Até 31/12', 'By Dec 31', [
        ('Restaurar o site inteiro a partir de uma cópia e publicar o resultado.', 'Restore the whole site from a backup and publish the result.'),
        ('Pôr data de validade em todas as páginas clínicas.', 'Put an expiry date on every clinical page.'),
        ('Reavaliar as 15 notas desta matriz.', 'Score the 15 threats in this matrix again.')]),
]

IDEIAS = [
    ('🔥', 'Dia da Crítica', 'Uma vez por ano, leitores são convidados a apontar o maior erro do 360X. As melhores objeções são publicadas.',
     'Criticism Day', 'Once a year, readers are invited to point out 360X’s biggest mistake. The best objections are published.'),
    ('⏳', 'Validade clínica', 'Páginas médicas mudam de cor quando passa a data da revisão.',
     'Clinical expiry', 'Medical pages change color once the review date passes.'),
    ('🏺', 'Cápsula 2127', 'Uma carta, os dez princípios e uma lista dos erros conhecidos, para abrir em 100 anos.',
     'Capsule 2127', 'A letter, the ten principles and a list of known errors, to be opened in 100 years.'),
    ('🎓', 'Oficina antigolpe', 'Aula curta para idosos, famílias e estudantes, com mensagens fictícias para treinar.',
     'Anti-scam workshop', 'A short class for older adults, families and students, using fictional messages for practice.'),
    ('🔏', 'Credencial de conteúdo', 'Estudar o padrão aberto C2PA para registrar a origem de imagens e vídeos.',
     'Content credentials', 'Explore the open C2PA standard for recording where images and videos come from.'),
]

FONTES = [
    ('Banco Central · Pix tem botão de contestação (Agência Gov)', 'https://agenciagov.ebc.com.br/noticias/202509/pix-tera-botao-de-contestacao'),
    ('O Povo · Prazos de 80 dias do MED (01/09/2026)', 'https://www.opovo.com.br/noticias/economia/2026/09/01/nova-regra-do-pix-amplia-prazo-para-contestar-golpe.html'),
    ('Lei nº 14.155/2021 · Fraude eletrônica', 'https://www.planalto.gov.br/ccivil_03/_Ato2019-2022/2021/Lei/L14155.htm'),
    ('Lei nº 9.610/1998 · Direitos autorais', 'https://www.planalto.gov.br/ccivil_03/leis/l9610.htm'),
    ('Resolução CFM nº 2.454/2026 · IA na medicina', 'https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2026/2454_2026.pdf'),
    ('Kim et al., ICML 2025 · Correlated Errors in Large Language Models', 'https://arxiv.org/abs/2506.07962'),
    ('Software Heritage · Save Code Now', 'https://archive.softwareheritage.org/save/'),
    ('GitHub · Archive Program', 'https://docs.github.com/en/repositories/archiving-a-github-repository/about-archiving-content-and-data-on-github'),
    ('C2PA · Content credentials', 'https://c2pa.org/'),
]


def nota(a):
    return a[1] * a[2]


def faixa(n):
    return 'alta' if n >= 15 else 'media' if n >= 10 else 'baixa'


def cod(i):
    return f'A{i:02d}'


def mapa(t):
    """Planta de um forte de cinco baluartes vista de cima. A ordem dos baluartes segue BALUARTES."""
    cx, cy = 500, 500

    def pt(r, graus):
        a = math.radians(graus)
        return cx + r * math.cos(a), cy + r * math.sin(a)

    def pts(lista):
        return ' '.join(f'{x:.1f},{y:.1f}' for x, y in lista)

    def estrela(ponta, ombro, flanco, abre, fecha):
        saida = []
        for k in range(5):
            g = -90 + 72 * k
            saida += [pt(flanco, g - fecha), pt(ombro, g - abre), pt(ponta, g), pt(ombro, g + abre), pt(flanco, g + fecha)]
        return pts(saida)

    s = [f'<svg class="forte" viewBox="0 0 1000 1000" role="img" aria-labelledby="mapa-t mapa-d">'
         f'<title id="mapa-t">{t("Mapa das ameaças e defesas", "Map of threats and defenses")}</title>'
         f'<desc id="mapa-d">{t("Forte de cinco baluartes visto de cima. No centro, os dez princípios. Fora do fosso, quinze ameaças numeradas, três diante de cada baluarte. A lista completa está logo abaixo do mapa.", "A five-bastion fort seen from above. The ten principles are at the center. Outside the moat stand fifteen numbered threats, three facing each bastion. The full list is right below the map.")}</desc>']
    # curvas de nível do terreno
    for r, op in ((482, .25), (462, .4)):
        s.append(f'<circle cx="500" cy="500" r="{r}" class="nivel" opacity="{op}"/>')
    for k in range(72):
        x1, y1 = pt(482, k * 5)
        x2, y2 = pt(490 if k % 2 else 497, k * 5)
        s.append(f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" class="nivel" opacity=".5"/>')
    s.append(f'<polygon points="{estrela(372, 318, 232, 17, 24)}" class="fosso"/>')
    s.append(f'<polygon points="{estrela(356, 303, 219, 16.5, 24)}" class="agua"/>')
    s.append(f'<polygon points="{estrela(330, 278, 196, 15.5, 24)}" class="muralha"/>')
    s.append(f'<polygon points="{estrela(308, 262, 181, 14, 24)}" class="muralha-i"/>')
    # ruas entre a cidadela e os baluartes
    for k in range(5):
        x1, y1 = pt(118, -90 + 72 * k)
        x2, y2 = pt(196, -90 + 72 * k)
        s.append(f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" class="rua"/>')
    # dez torres, uma por princípio
    s.append('<circle cx="500" cy="500" r="116" class="cidadela"/>')
    for k in range(10):
        x, y = pt(116, -90 + 36 * k)
        s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="11" class="torre"/>')
    s.append(f'<text x="500" y="506" class="n-centro">10</text><text x="500" y="542" class="t-centro">{t("princípios", "principles")}</text>')
    for k, (rom, _e, chave, pt_n, en_n) in enumerate(BALUARTES):
        x, y = pt(246, -90 + 72 * k)
        s.append(f'<a href="#{chave}" aria-label="{t("Baluarte", "Bastion")} {rom}: {html.escape(t(pt_n, en_n))}">'
                 f'<circle cx="{x:.1f}" cy="{y:.1f}" r="37" class="selo"/><text x="{x:.1f}" y="{y + 12:.1f}" class="n-selo">{rom}</text></a>')
    vistos = [0] * 5
    for i, a in enumerate(AMEACAS, 1):
        b = a[0]
        g = -90 + 72 * b + (-21, 0, 21)[vistos[b]]
        vistos[b] += 1
        n = nota(a)
        raio = 20 + n * .65
        x, y = pt(428, g)
        # seta que aponta para o forte
        sx, sy = pt(428 - raio - 5, g)
        fx, fy = pt(428 - raio - 25, g)
        e1, e2 = pt(428 - raio - 9, g - 1.7), pt(428 - raio - 9, g + 1.7)
        s.append(f'<path d="M{sx:.1f} {sy:.1f}L{fx:.1f} {fy:.1f}" class="lanca"/><polygon points="{pts([e1, (fx, fy), e2])}" class="ponta {faixa(n)}"/>')
        nome = html.escape(t(a[3][0], a[4][0]))
        s.append(f'<a href="#{cod(i).lower()}" aria-label="{cod(i)}: {nome}, {n}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{raio:.1f}" class="ameaca {faixa(n)}"/>'
                 f'<text x="{x:.1f}" y="{y + 10:.1f}" class="n-ameaca">{i}</text></a>')
    s.append('</svg>')
    return ''.join(s)


def pagina(en):
    def t(pt, eng):
        return eng if en else pt

    e = html.escape
    p = '../../' if en else '../'
    caminho = 'en/egide-360x/' if en else 'egide-360x/'
    titulo = t('ÉGIDE 360X · Ameaças, defesas e legado · Realmetaverso', 'ÉGIDE 360X · Threats, defenses and legacy · Realmetaverso')
    desc = t('Projeto de proteção do ecossistema 360X: mapa de 15 ameaças, sistema antigolpe, artigos complementares, conselho de IAs, observatório e legado de 100 anos.',
             'A protection plan for the 360X ecosystem: a map of 15 threats, an anti-scam system, complementary articles, an AI council, an observatory and a 100-year legacy.')
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', 'name': titulo, 'description': desc, 'url': BASE + caminho,
                     'inLanguage': t('pt-BR', 'en'), 'isAccessibleForFree': True, 'datePublished': DATA,
                     'author': {'@type': 'Person', 'name': 'Aldenir Rocha de Oliveira Filho'},
                     'isPartOf': {'@id': BASE + '#website'}}, ensure_ascii=False)

    def linha(i, a):
        d = t(a[3], a[4])
        n = nota(a)
        rom, emo, chave, pn, enn = BALUARTES[a[0]]
        return (f'<article class="ficha" id="{cod(i).lower()}" data-baluarte="{chave}" data-nota="{n}"><div class="ficha-n {faixa(n)}"><b>{n}</b><span>{a[1]} × {a[2]}</span></div>'
                f'<div><h3><span class="cod">{i}</span> {e(d[0])}</h3><p>{e(d[1])}</p>'
                f'<dl><div><dt>{t("Sinal", "Signal")}</dt><dd>{e(d[2])}</dd></div><div><dt>{t("Defesa", "Defense")}</dt><dd>{e(d[3])}</dd></div></dl>'
                f'<a class="bal" href="#{chave}">{emo} {rom} · {e(t(pn, enn))}</a></div></article>')

    fichas = ''.join(linha(i, a) for i, a in sorted(enumerate(AMEACAS, 1), key=lambda x: (-nota(x[1]), x[0])))
    legenda = ''
    for k, (rom, emo, chave, pn, enn) in enumerate(BALUARTES):
        itens = ''.join(f'<li><a href="#{cod(i).lower()}"><span class="cod">{i}</span>{e(t(a[3][0], a[4][0]))}</a></li>'
                        for i, a in enumerate(AMEACAS, 1) if a[0] == k)
        legenda += f'<div><h3><a href="#{chave}">{rom} · {emo} {e(t(pn, enn))}</a></h3><ul>{itens}</ul></div>'
    princ = ''.join(
        f'<li><span aria-hidden="true">{emo}</span><div><strong>{e(t(a, b))}</strong><span class="alvos">{t("Ameaças", "Threats")}: '
        + ' '.join(f'<a href="#{cod(i).lower()}" aria-label="{t("Ameaça", "Threat")} {i}">{i}</a>' for i in alvo) + '</span></div></li>'
        for emo, a, b, alvo in PRINCIPIOS)
    artigos = ''.join(f'<li id="art-{i}"><h3>Art. {i}{t("º" if i < 10 else "", "")} · {e(t(a, c))}</h3><p>{e(t(b, d))}</p></li>'
                      for i, (a, b, c, d) in enumerate(ARTIGOS, 1))
    marcos = ''.join(f'<li><b>{ano}</b><span>{e(t(a, b))}</span></li>' for ano, a, b in MARCOS)
    etapas = ''.join(f'<li><h3>{e(t(a, c))}</h3><p>{e(t(b, d))}</p></li>' for a, b, c, d in ETAPAS)
    risco = ''.join(f'<tr><th scope="row">{e(t(r[0], r[3]))}</th><td>{e(t(r[1], r[4]))}</td><td>{e(t(r[2], r[5]))}</td></tr>' for r in RISCO_IA)
    plano = ''.join(f'<div><h3>{t(a, b)}/2027</h3><ul>' .replace('/2027', t('/2027', ', 2027')) + ''.join(f'<li>{e(t(x, y))}</li>' for x, y in its) + '</ul></div>'
                    for a, b, its in PLANO)
    ideias = ''.join(f'<li><span aria-hidden="true">{emo}</span><div><strong>{e(t(a, c))}</strong><p>{e(t(b, d))}</p></div></li>' for emo, a, b, c, d in IDEIAS)
    fontes = ''.join(f'<li><a href="{u}" rel="noopener">{e(n)}</a></li>' for n, u in FONTES)
    filtros = f'<button type="button" class="btn" data-filtro="" aria-pressed="true">{t("Todas", "All")}</button>' + ''.join(
        f'<button type="button" class="btn" data-filtro="{c}" aria-pressed="false">{emo} {e(t(a, b))}</button>' for _r, emo, c, a, b in BALUARTES)
    nav = [('mapa', '🎨', t('Mapa', 'Map')), ('ameacas', '⚔️', t('Ameaças', 'Threats'))] + [(c, m, t(a, b)) for _r, m, c, a, b in BALUARTES] + [
        ('plano', '🗓️', t('Plano 2027', '2027 plan')), ('fontes', '📚', t('Fontes', 'Sources'))]
    menu = ''.join(f'<a href="#{c}">{m} {e(n)}</a>' for c, m, n in nav)
    issue = 'https://github.com/aldenirfilho/realmetaverso/issues/new?template=falsificacao.yml'
    pdf = f'{p}egide-360x/Egide-360X.pdf'

    return f'''<!doctype html>
<html lang="{t('pt-BR', 'en')}" data-language-peer="/realmetaverso/{t('en/egide-360x/', 'egide-360x/')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<meta name="author" content="{AUTOR}">
<meta name="theme-color" content="#0a0d16">
<meta property="og:type" content="article">
<meta property="og:locale" content="{t('pt_BR', 'en_US')}">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{BASE}{caminho}">
<meta property="og:image" content="{BASE}egide-360x/mapa.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{BASE}{caminho}">
<link rel="alternate" hreflang="pt-BR" href="{BASE}egide-360x/">
<link rel="alternate" hreflang="en" href="{BASE}en/egide-360x/">
<link rel="alternate" hreflang="x-default" href="{BASE}egide-360x/">
<link rel="icon" href="{p}assets/brasao-oraculo.svg" type="image/svg+xml">
<link rel="stylesheet" href="{p}egide-360x/egide.css">
<script type="application/ld+json">{ld}</script>
<script src="{p}egide-360x/egide.js" defer></script>
</head>
<body>
<a class="pular" href="#conteudo">{t('Ir ao conteúdo', 'Skip to content')}</a>
<header class="topo"><a class="marca" href="../">Realmetaverso</a>
<button class="btn" type="button" id="b-pele" aria-pressed="false">📜 {t('Pergaminho', 'Parchment')}</button>
<button class="btn" type="button" id="b-fonte" aria-pressed="false">🔤 {t('Fonte de leitura', 'Reading font')}</button>
<a class="btn" href="{t('../en/egide-360x/', '../../egide-360x/')}" hreflang="{t('en', 'pt-BR')}" lang="{t('en', 'pt-BR')}">{t('English', 'Português')}</a></header>
<main id="conteudo">
<section class="capa"><div><h1>ÉGIDE 360X</h1>
<p class="lema">{t('Quinze ameaças, cinco baluartes e dez princípios no centro.', 'Fifteen threats, five bastions and ten principles at the center.')}</p>
<p>{t('Este é o projeto de proteção do ecossistema 360X. Ele mostra o que pode ferir os princípios, como perceber cedo e o que fazer.', 'This is the protection plan for the 360X ecosystem. It shows what could harm its principles, how to notice early and what to do.')} {t('Os exercícios para o leitor ficam no guia', 'Hands-on exercises for readers are in the')} <a href="../protecao/">{t('Proteção 360X', '360X Protection guide')}</a>.</p>
<p class="regra">🕊️ {t('Crítica legítima não é ameaça. Uma proteção que a silencie fere o que pretende defender.', 'Legitimate criticism is not a threat. A defense that silences it harms what it means to protect.')}</p>
<div class="acoes"><a class="btn forte" href="#conferir">{t('Conferir um endereço', 'Check an address')}</a><a class="btn" href="#socorro">{t('Caí em um golpe', 'I was scammed')}</a><a class="btn" href="{pdf}" download>{t('Baixar PDF', 'Download PDF (Portuguese)')}</a></div>
<p class="autor"><strong>{AUTOR}</strong>{t('Autor e idealizador. Redação, organização e ilustração: Claude, com a Equipe 360X. Sobral, Ceará, 01/01/2027.', 'Author and creator. Writing, organization and illustration: Claude, with the 360X Team. Sobral, Ceará, January 1, 2027.')}</p></div>
<figure id="mapa">{mapa(t)}<figcaption>{t('Quanto maior o círculo, maior a nota da ameaça. Toque em um número.', 'The larger the circle, the higher the threat’s score. Tap a number.')}</figcaption></figure></section>
<nav class="menu" aria-label="{t('Seções', 'Sections')}">{menu}</nav>

<section class="sec"><h2>🎨 {t('Legenda do mapa', 'Map key')}</h2><div class="legenda">{legenda}</div>
<h3 class="sub">{t('Os dez princípios protegidos e o que mais os atinge', 'The ten protected principles and what threatens them most')}</h3><ul class="principios">{princ}</ul></section>

<section class="sec" id="ameacas"><h2>⚔️ {t('As quinze ameaças', 'The fifteen threats')}</h2>
<p>{t('A nota multiplica probabilidade por impacto, de 1 a 5 cada. É uma estimativa editorial feita em 01/01/2027, sem base estatística, para decidir o que tratar primeiro.', 'The score multiplies likelihood by impact, each from 1 to 5. It is an editorial estimate made on January 1, 2027, with no statistical basis, used to decide what to handle first.')}</p>
<div class="filtros" hidden>{filtros}</div><p class="conta" role="status" aria-live="polite"></p><div class="fichas">{fichas}</div></section>

<section class="sec" id="antigolpe"><h2>🛡️ I · {t('Sistema antigolpe', 'Anti-scam system')}</h2>
<div class="duas"><div id="conferir" class="caixa"><h3>{t('Este endereço é do 360X?', 'Is this a 360X address?')}</h3>
<form id="f-conferir"><label for="endereco">{t('Cole o endereço completo', 'Paste the full address')}</label><div class="campo"><input id="endereco" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://"><button class="btn forte" type="submit">{t('Conferir', 'Check')}</button></div></form>
<p id="veredito" role="status" aria-live="polite"></p>
<noscript><p>{t('Sem JavaScript, compare com a lista abaixo.', 'Without JavaScript, compare it with the list below.')}</p></noscript>
<p class="nota">{t('A conferência acontece no seu aparelho. Nada é enviado.', 'The check runs on your device. Nothing is sent.')}</p></div>
<div><h3>{t('Endereços reconhecidos', 'Recognized addresses')}</h3><ul class="oficiais"><li><code>aldenirfilho.github.io</code></li><li><code>github.com/aldenirfilho</code></li><li><code>*.aldenirmed.chatgpt.site</code> {t('(hospedagem temporária)', '(temporary hosting)')}</li><li><code>passagem-plantao-uti.vercel.app</code></li></ul>
<p>{t('Perfis em redes sociais só contam quando uma dessas páginas aponta para eles.', 'Social media profiles count only when one of these pages links to them.')}</p></div></div>
<h3 class="sub">{t('Cinco perguntas antes de pagar ou enviar dados', 'Five questions before paying or sending data')}</h3>
<ol class="perguntas"><li>{t('O pedido também está em uma página reconhecida?', 'Does the request also appear on a recognized page?')}</li><li>{t('Há pressa, ameaça ou pedido de segredo?', 'Is there urgency, a threat or a request for secrecy?')}</li><li>{t('O nome de quem recebe é o mesmo que a página informa?', 'Does the recipient’s name match the one on the page?')}</li><li>{t('Pedem senha, código, documento ou acesso remoto?', 'Do they ask for a password, code, ID document or remote access?')}</li><li>{t('Alguém de confiança leu a mensagem com você?', 'Has someone you trust read the message with you?')}</li></ol>
<p class="regra">{t('Ler o acervo é gratuito. Ninguém vende título, XP, honra, sorte ou amuleto do 360X. Serviço contratado ou doação só valem quando descritos em página reconhecida.', 'Reading the collection is free. Nobody sells 360X titles, XP, honor, luck or amulets. Paid services and donations are valid only when described on a recognized page.')}</p>
<div id="socorro" class="caixa alerta"><h3>🚨 {t('Se o dinheiro já saiu', 'If the money is already gone')}</h3><ol>
<li>{t('Abra agora o aplicativo do seu banco e conteste o Pix. O prazo do MED é de até 80 dias, mas a chance de bloqueio é maior nas primeiras horas.', 'In Brazil, open your bank’s app now and dispute the Pix transfer. The MED refund process accepts claims for up to 80 days, but blocking is more likely in the first hours.')}</li>
<li>{t('Guarde conversa, comprovante, número e endereço. Não apague nada.', 'Keep the conversation, receipt, number and address. Delete nothing.')}</li>
<li>{t('Registre boletim de ocorrência na polícia do seu estado.', 'File a police report.')}</li>
<li>{t('Troque as senhas que informou e avise sua família.', 'Change any password you shared and warn your family.')}</li>
<li>{t('Desconfie de quem oferecer recuperar o valor mediante taxa. É um segundo golpe comum.', 'Be wary of anyone offering to recover the money for a fee. This is a common second scam.')}</li></ol></div>
<p><a class="btn" href="{issue}" rel="noopener">{t('Denunciar uma falsificação no GitHub', 'Report a fake on GitHub')}</a></p><p class="nota">{t('A denúncia fica pública e exige conta no GitHub. Não inclua documento, telefone, dado bancário nem nome de suspeito.', 'Reports are public and require a GitHub account. Do not include ID documents, phone numbers, bank details or a suspect’s name.')}</p></section>

<section class="sec" id="constituicao"><h2>📜 II · {t('Artigos complementares de proteção', 'Complementary protection articles')}</h2>
<p class="estado">{t('Minuta, sem número de Ato e sem vigência. O texto publicado é a', 'Draft, with no Act number and not in force. The published text is the')} <a href="../protecao/#constituicao">{t('Constituição de Proteção 360X 1.0', '360X Protection Constitution 1.0')}</a>. {t('Estes doze artigos são sugestões para o autor fundir a ela ou recusar.', 'These twelve articles are suggestions for the author to merge into it or reject.')}</p>
<ol class="artigos">{artigos}</ol></section>

<section class="sec" id="legado"><h2>🧬 III · {t('Legado de 100 anos', '100-year legacy')}</h2>
<p>{t('Nenhuma tecnologia atual garante um século. O que dura é o hábito de copiar, testar e passar adiante.', 'No current technology guarantees a century. What lasts is the habit of copying, testing and handing on.')}</p>
<ol class="marcos">{marcos}</ol>
<div class="duas"><div><h3>{t('Como guardar', 'How to store it')}</h3><ul><li>{t('Três cópias, em dois meios diferentes, uma delas fora do local.', 'Three copies, on two different media, one of them off site.')}</li><li>{t('Formatos abertos: HTML, Markdown, PDF, PNG e CSV.', 'Open formats: HTML, Markdown, PDF, PNG and CSV.')}</li><li>{t('Código arquivado no Software Heritage, que recebe repositórios públicos.', 'Code archived in Software Heritage, which accepts public repositories.')}</li><li>{t('Obras essenciais também em papel.', 'Essential works on paper as well.')}</li></ul></div>
<div><h3>{t('Como provar que não mudou', 'How to prove nothing changed')}</h3><p>{t('O', 'The')} <a href="{p}egide-360x/manifesto-sha256.txt">{t('manifesto de integridade', 'integrity manifest')}</a> {t('traz a impressão digital SHA-256 dos Diários Oficiais em PDF desta pasta. Se um byte mudar, o código muda.', 'lists the SHA-256 fingerprint of the Official Gazette PDFs in this folder. If one byte changes, the code changes.')}</p><p>{t('No Brasil, os direitos patrimoniais duram a vida do autor e mais 70 anos. A licença diz desde já o que os leitores podem fazer.', 'In Brazil, economic rights last for the author’s life plus 70 years. A license tells readers today what they may do.')}</p></div></div></section>

<section class="sec" id="conselho"><h2>🤖 IV · {t('Conselho de revisão entre IAs', 'Cross-AI review council')}</h2>
<p>{t('Várias IAs concordando não formam uma prova. Um estudo com mais de 350 modelos viu que, em um dos testes, dois modelos que erravam davam a mesma resposta errada em 60% das vezes. Por isso o conselho termina na fonte e em uma pessoa.', 'Several AIs agreeing is not proof. A study of more than 350 models found that, on one benchmark, two models that were both wrong gave the same wrong answer 60% of the time. That is why this council ends with the source and a person.')}</p>
<ol class="etapas">{etapas}</ol>
<div class="rolo"><table><thead><tr><th scope="col">{t('Risco', 'Risk')}</th><th scope="col">{t('Assunto', 'Subject')}</th><th scope="col">{t('Revisão exigida', 'Required review')}</th></tr></thead><tbody>{risco}</tbody></table></div>
<p>{t('Na medicina brasileira, a Resolução CFM nº 2.454/2026 mantém a decisão final com o médico.', 'In Brazilian medicine, CFM Resolution 2,454/2026 keeps the final decision with the physician.')}</p>
<div class="caixa"><h3>{t('Pedido pronto para a IA revisora', 'Ready-made prompt for the reviewing AI')}</h3><p>{t('Para registrar dois pareceres e baixar a ata, use o', 'To record two opinions and download the minutes, use the')} <a href="../protecao/#conselho">{t('formulário do conselho', 'council form')}</a>.</p><p id="pedido">{t('Revise o texto a seguir sem presumir que está certo. Liste cada afirmação de fato, diga qual fonte primária a confirma e marque as que você não conseguiu verificar. Depois escreva a objeção mais forte ao argumento central. Não reescreva o texto.', 'Review the following text without assuming it is right. List each factual claim, name the primary source that confirms it and mark the ones you could not verify. Then write the strongest objection to the main argument. Do not rewrite the text.')}</p><button class="btn" type="button" id="copiar" hidden data-ok="{t('Copiado', 'Copied')}" data-erro="{t('Selecione o texto e copie', 'Select the text and copy it')}">{t('Copiar pedido', 'Copy prompt')}</button></div></section>

<section class="sec" id="observatorio"><h2>📊 V · {t('Observatório de ameaças', 'Threat observatory')}</h2>
<p>{t('Retrato do site em 01/01/2027, antes das páginas de proteção entrarem. O observatório depende de revisão humana e não vigia em tempo real.', 'Snapshot of the site on January 1, 2027, before the protection pages were added. The observatory relies on human review and does not monitor in real time.')}</p>
<dl class="retrato"><div><dt>{t('Páginas conferidas', 'Pages checked')}</dt><dd>208</dd></div><div><dt>{t('Links internos', 'Internal links')}</dt><dd>{t('8.696', '8,696')}</dd></div><div><dt>{t('Erros encontrados', 'Errors found')}</dt><dd>0</dd></div><div class="pend"><dt>{t('Páginas que citam hospedagem temporária', 'Pages citing temporary hosting')}</dt><dd>@@TEMP@@</dd></div><div class="pend"><dt>{t('Licença do repositório', 'Repository license')}</dt><dd>{t('falta', 'missing')}</dd></div></dl>
<div class="duas"><div><h3>{t('Ritmo', 'Rhythm')}</h3><ul><li><b>{t('A cada publicação:', 'With each release:')}</b> {t('testes, links e dados pessoais.', 'tests, links and personal data.')}</li><li><b>{t('Todo mês:', 'Every month:')}</b> {t('busca por cópias e cobranças falsas.', 'a search for copies and fake charges.')}</li><li><b>{t('Todo trimestre:', 'Every quarter:')}</b> {t('notas da matriz, leis e regras das plataformas.', 'matrix scores, laws and platform rules.')}</li><li><b>{t('Todo ano:', 'Every year:')}</b> {t('ensaio de restauração e Dia da Crítica.', 'restoration rehearsal and Criticism Day.')}</li></ul></div>
<div><h3>{t('Quando um alerta vira ação', 'When an alert becomes action')}</h3><ol><li>{t('Registrar o que foi visto, com data e endereço.', 'Record what was seen, with date and address.')}</li><li>{t('Separar fato confirmado de suspeita.', 'Separate confirmed fact from suspicion.')}</li><li>{t('Conter: retirar, trocar a senha ou avisar.', 'Contain: withdraw, change the password or warn people.')}</li><li>{t('Corrigir e contar o que aconteceu.', 'Fix it and explain what happened.')}</li></ol><p>{t('Os avisos sobre golpes ficam na', 'Scam alerts are in the')} <a href="../protecao/#observatorio">{t('Proteção 360X', '360X Protection guide')}</a>. {t('Ameaças cibernéticas ficam no', 'Cyber threats are covered by')} <a href="../vigia-dark-360x/">VIGIA DARK 360X</a>. {t('A visibilidade dos sites fica no', 'Site visibility is covered by')} <a href="../farol-360x/">FAROL 360X</a>.</p></div></div>
<p><a class="btn" href="{p}egide-360x/ameacas.json">{t('Abrir a matriz em JSON', 'Open the matrix as JSON')}</a></p></section>

<section class="sec" id="plano"><h2>🗓️ {t('Plano 2027', '2027 plan')}</h2><p>{t('Três passos por vez. As datas são propostas do redator e dependem do autor.', 'Three steps at a time. The dates are the writer’s proposals and depend on the author.')}</p><div class="tres">{plano}</div>
<h3 class="sub">{t('Novas abordagens em estudo', 'New approaches under study')}</h3><ul class="ideias">{ideias}</ul></section>

<section class="sec" id="fontes"><h2>📚 {t('Fontes', 'Sources')}</h2><ul class="lista-fontes">{fontes}</ul>
<p>{t('Os dez princípios vêm da Carta de Princípios 360X, do', 'The ten principles come from the 360X Charter of Principles, the')} <a href="https://aldenirfilho.github.io/aldenirmed89/planos/">{t('Axioma Tostão', 'Tostão Axiom')}</a> {t('e da', 'and the')} <a href="https://aldenirfilho.github.io/aldenirmed89/ecossistema/">{t('Fase Raízes', 'Roots Phase')}</a>.</p>
<p>🤓 {t('Na mitologia grega, a égide é a proteção de Zeus e de Atena, lembrada como escudo ou manto. O forte do mapa segue o traçado em estrela, criado para que cada baluarte protegesse o vizinho.', 'In Greek mythology, the aegis protects Zeus and Athena and is remembered as a shield or a cloak. The fort on the map follows the star layout, designed so that each bastion could cover its neighbor.')}</p></section>
</main>
<footer><p><strong>{AUTOR}</strong></p><p>{t('O Realmetaverso é obra de ficção, filosofia e construção de mundo. As orientações antigolpe desta página são reais e não substituem banco, polícia ou advogado.', 'Realmetaverso is a work of fiction, philosophy and worldbuilding. The anti-scam guidance on this page is real and does not replace your bank, the police or a lawyer.')}</p><p>{t('Grato desde já, em nome de Jesus Cristo, amém.', 'With gratitude, in the name of Jesus Christ, amen.')}</p></footer>
</body>
</html>
'''


def matriz():
    return json.dumps({
        'titulo': 'ÉGIDE 360X · Matriz de ameaças', 'autor': AUTOR, 'data': DATA,
        'metodo': 'Nota editorial = probabilidade (1–5) × impacto (1–5). Sem base estatística.',
        'ameacas': [{'id': cod(i), 'baluarte': BALUARTES[a[0]][2], 'probabilidade': a[1], 'impacto': a[2], 'nota': nota(a),
                     'pt': dict(zip(('nome', 'ataque', 'sinal', 'defesa'), a[3])), 'en': dict(zip(('name', 'attack', 'signal', 'defense'), a[4]))}
                    for i, a in enumerate(AMEACAS, 1)]}, ensure_ascii=False, indent=2) + '\n'


def manifesto():
    linhas = [f'{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.relative_to(RAIZ).as_posix()}' for f in sorted((RAIZ / 'pdf').glob('Diario_Oficial_*.pdf'))]
    return '\n'.join(linhas) + '\n'


# Medido em 01/01/2027, antes desta página (grep por chatgpt.site nos HTML). Não recalcular: é um retrato.
TEMPORARIAS = '8'


def arquivos():
    return {
        'egide-360x/index.html': pagina(False).replace('@@TEMP@@', TEMPORARIAS),
        'en/egide-360x/index.html': pagina(True).replace('@@TEMP@@', TEMPORARIAS),
        'egide-360x/ameacas.json': matriz(),
        'egide-360x/manifesto-sha256.txt': manifesto(),
    }


if __name__ == '__main__':
    for nome, texto in arquivos().items():
        destino = RAIZ / nome
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(texto, encoding='utf-8')
        print('✓', nome)
