"""Base da ÉGIDE 360X: dados em português e inglês, mapa do forte, matriz e manifesto.

Quem monta as páginas é scripts/gerar_egide.py. Edite os textos aqui ou lá, nunca no HTML gerado.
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

# (título, título em inglês, regra verificável). O texto completo da Constituição 2.0 mora em protecao/.
TITULOS = [
    ('Pessoas antes do projeto', 'People before the project', 'Quando dois princípios se chocam, a decisão registra quem poderia ser ferido.'),
    ('Dignidade e acesso livre', 'Dignity and free access', 'Não há lista de suspeitos, nota de pessoas nem classificação de bairros. A orientação é gratuita.'),
    ('Tempo de cuidar', 'Time for care', 'Uma rodada de trabalho cabe em 20 minutos. Perigo real interrompe a tarefa.'),
    ('Justiça para quem trabalha', 'Fairness for contributors', 'Cada boletim usado tem autoria, licença e condição de uso anotadas.'),
    ('Verdade e correção', 'Truth and correction', 'Toda afirmação de fato abre em uma fonte. Toda correção tem data.'),
    ('Independência', 'Independence', 'Quem tem interesse no resultado sai do julgamento e do recurso.'),
    ('Ciência e presença no interior', 'Evidence and local care', 'Nenhum sinal estatístico muda uma conduta médica.'),
    ('Talento com liberdade', 'Freedom to learn', 'Existe sempre uma versão em papel. Recusar não gera punição.'),
    ('A tecnologia serve à vida', 'Technology serves life', 'O uso de IA aparece escrito. Uma pessoa pode pausar qualquer rodada.'),
    ('Privacidade', 'Privacy', 'Nenhuma sala recebe relato, documento ou nome de alguém.'),
    ('Preservação e sucessão', 'Preservation and succession', 'Método e versões ficam guardados. A restauração é ensaiada sem dados pessoais.'),
    ('Fé e consciência', 'Faith and conscience', 'Receber ajuda não depende de crença.'),
    ('Crítica e resposta', 'Criticism and reply', 'O recurso vai para outro revisor. A correção sai com o mesmo destaque do erro.'),
    ('Defesa lícita', 'Lawful defense', 'Ficam fora infiltração, identidade falsa, interceptação, invasão, perseguição e dossiê.'),
    ('Emenda', 'Amendment', 'A versão anterior continua publicada.'),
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
        ('Convidar três pessoas para o Conselho de Ética.', 'Invite three people to the Ethics Council.')]),
    ('Até 31/03', 'By Mar 31', [
        ('Escolher a licença do acervo.', 'Choose a license for the collection.'),
        ('Nomear dois guardiões e escrever o roteiro de sucessão.', 'Name two custodians and write the succession guide.'),
        ('Ensaiar a ligação falsa da UTI com uma equipe do hospital.', 'Rehearse the fake ICU call with a care team.')]),
    ('Até 31/12', 'By Dec 31', [
        ('Restaurar o site inteiro a partir de uma cópia e publicar o resultado.', 'Restore the whole site from a backup and publish the result.'),
        ('Registrar a revisão médica das páginas da fila clínica.', 'Record a medical review for every clinical page in the queue.'),
        ('Reavaliar as 15 notas desta matriz.', 'Score the 15 threats in this matrix again.')]),
]

IDEIAS = [
    ('🔥', 'Dia da Crítica', 'Uma vez por ano, leitores são convidados a apontar o maior erro do 360X. As melhores objeções são publicadas.',
     'Criticism Day', 'Once a year, readers are invited to point out 360X’s biggest mistake. The best objections are published.'),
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


def mapa(t, sala='#{}'.format, ameaca='#{}'.format):
    """Planta de um forte de cinco baluartes vista de cima. `sala` e `ameaca` montam os endereços dos links."""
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

    s = [(f'<svg class="forte" viewBox="0 0 1000 1000" role="img" aria-labelledby="mapa-t mapa-d">'
         f'<title id="mapa-t">{t("Mapa das ameaças e defesas", "Map of threats and defenses")}</title>'
         f'<desc id="mapa-d">{t("Forte de cinco baluartes visto de cima. No centro, os dez princípios. Fora do fosso, quinze ameaças numeradas, três diante de cada baluarte. A lista completa está na sala das ameaças.", "A five-bastion fort seen from above. The ten principles are at the center. Outside the moat stand fifteen numbered threats, three facing each bastion. The full list is on this page.")}</desc>')]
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
        s.append(f'<a href="{sala(chave)}" aria-label="{t("Baluarte", "Bastion")} {rom}: {html.escape(t(pt_n, en_n))}">'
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
        s.append(f'<a href="{ameaca(cod(i).lower())}" aria-label="{cod(i)}: {nome}, {n}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{raio:.1f}" class="ameaca {faixa(n)}"/>'
                 f'<text x="{x:.1f}" y="{y + 10:.1f}" class="n-ameaca">{i}</text></a>')
    s.append('</svg>')
    return ''.join(s)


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
