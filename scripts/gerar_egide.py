"""Gera a ÉGIDE 360X: a entrada, as onze salas em português, a edição em inglês e os dados públicos.

Rodar na raiz: python scripts/gerar_egide.py
As páginas são geradas. Edite os textos aqui, em egide_base.py ou em egide_partes/, nunca no HTML.

Uma ÉGIDE, duas origens: o PR nº 91 (Claude) trouxe o mapa, as ameaças, a oficina, as regras, o legado e a
validade clínica. O PR nº 94 (GPT) trouxe as oito fontes, os dez revisores, o cartão da UTI, o atlas, as seis
situações, o laboratório e a conferência documental. Cada ferramenta aparece em um lugar só.
"""

import html
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import egide_base as base

RAIZ = base.RAIZ
BASE = base.BASE
AUTOR = base.AUTOR
PARTES = RAIZ / 'scripts/egide_partes'
MED = 'https://aldenirfilho.github.io/aldenirmed89/'
ISSUE = 'https://github.com/aldenirfilho/realmetaverso/issues/new?template=falsificacao.yml'
BOLETIM = 'https://raw.githubusercontent.com/aldenirfilho/realmetaverso/dados-egide-360x/egide/boletim.json'
e = html.escape


def pt(a, _b):
    return a


def en(_a, b):
    return b


def parte(nome):
    return (PARTES / nome).read_text(encoding='utf-8').strip()


def csp(conexao="'self'"):
    return ('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; '
            f"font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src {conexao}; form-action 'none'; base-uri 'none'; object-src 'none'\">\n"
            '<meta name="referrer" content="no-referrer">')


# (pasta, símbolo, nome no menu)
BALUARTES = [
    ('antigolpe', '🛡️', 'Antigolpe'),
    ('regras', '📜', 'Regras'),
    ('legado', '🧬', 'Legado'),
    ('conselho', '🤖', 'Conselho'),
    ('observatorio', '📊', 'Observatório'),
]
OFICINAS = [
    ('treino', '🎓', 'Treino'),
    ('ameacas', '⚔️', 'Ameaças'),
    ('laboratorio', '🧪', 'Laboratório'),
    ('conferencia', '🧾', 'Documentos'),
    ('validade', '⏳', 'Validade clínica'),
]
SALA_DO_BALUARTE = {'antigolpe': 'antigolpe', 'constituicao': 'regras', 'legado': 'legado', 'conselho': 'conselho', 'observatorio': 'observatorio'}


def casca(slug, titulo, desc, abertura, corpo, scripts=(), conexao="'self'"):
    """Mesma moldura para a entrada (slug vazio) e para as salas."""
    p = '../' if not slug else '../../'
    aqui = '' if not slug else '../'
    url = f'{BASE}egide/{slug + "/" if slug else ""}'
    nome = 'ÉGIDE 360X · Realmetaverso' if not slug else f'{titulo} · ÉGIDE 360X'
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', 'name': nome, 'description': desc, 'url': url,
                     'inLanguage': 'pt-BR', 'isAccessibleForFree': True, 'datePublished': base.DATA,
                     'author': {'@type': 'Person', 'name': 'Aldenir Rocha de Oliveira Filho'}, 'isPartOf': {'@id': BASE + '#website'}},
                    ensure_ascii=False)
    menu = ''.join(f'<a href="{aqui}{s}/"{" aria-current=page" if s == slug else ""}>{m} {n}</a>' for s, m, n in BALUARTES + OFICINAS)
    js = ''.join(f'<script src="{aqui}{s}.js" defer></script>\n' for s in ('egide', *scripts))
    par = ' data-language-peer="/realmetaverso/en/egide/"' if not slug else ''
    alt = '' if slug else (f'<link rel="alternate" hreflang="pt-BR" href="{BASE}egide/">\n<link rel="alternate" hreflang="en" href="{BASE}en/egide/">\n'
                           f'<link rel="alternate" hreflang="x-default" href="{BASE}egide/">\n')
    lingua = '' if slug else '\n<a class="btn" href="../en/egide/" hreflang="en" lang="en">English</a>'
    marca = '<a class="marca" href="../">Realmetaverso</a>' if not slug else '<a class="marca" href="../">ÉGIDE 360X</a>'
    abre = abertura if not slug else f'<section class="abre"><h1>{titulo}</h1>{abertura}</section>'
    return f'''<!doctype html>
<html lang="pt-BR"{par}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{csp(conexao)}
<title>{nome}</title>
<meta name="description" content="{desc}">
<meta name="author" content="{AUTOR}">
<meta name="theme-color" content="#0a0d16">
<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{nome}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}egide/mapa.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{url}">
{alt}<link rel="icon" href="{p}assets/brasao-oraculo.svg" type="image/svg+xml">
<link rel="stylesheet" href="{aqui}egide.css">
<link rel="stylesheet" href="{aqui}salas.css">
<script type="application/ld+json">{ld}</script>
{js}</head>
<body class="sala-{slug or 'entrada'}">
<a class="pular" href="#conteudo">Ir ao conteúdo</a>
<header class="topo">{marca}
<button class="btn" type="button" id="b-pele" aria-pressed="false">📜 Pergaminho</button>
<button class="btn" type="button" id="b-fonte" aria-pressed="false">🔤 Fonte de leitura</button>{lingua}</header>
<main id="conteudo">
{abre}
<nav class="menu" aria-label="Salas da ÉGIDE">{menu}</nav>
{corpo}
</main>
<footer><p><strong>{AUTOR}</strong></p><p>Ideia e autoria: Aldenir Rocha. Construção com duas IAs, GPT e Claude, unidas em 01/01/2027. Sobral, Ceará.</p>
<p>Perigo imediato no Brasil: procure um lugar seguro e ligue 190. Esta página educa. Ela não substitui banco, polícia, advogado ou equipe de saúde.</p><p>Grato desde já, em nome de Jesus Cristo, amém.</p></footer>
</body>
</html>
'''


# ------------------------------------------------------------------ dados
GATILHOS = [
    ('pressa', 'Pressa', '“Só até as 18 h.”'),
    ('segredo', 'Segredo', '“Não conte para ninguém.”'),
    ('medo', 'Medo', '“Sua conta será bloqueada.”'),
    ('afeto', 'Afeto', '“Mãe, preciso de você agora.”'),
    ('autoridade', 'Autoridade', '“Sou do banco, da Justiça, do hospital.”'),
    ('ganho', 'Ganho fácil', '“Você foi sorteado.”'),
]

MENSAGENS = [
    ('“Oi, mãe, troquei de número. Salva esse. Consegue pagar uma conta para mim hoje? Amanhã devolvo.”', 'pausa',
     'Número novo, afeto e pressa juntos. Ligue para o número antigo.'),
    ('“Farmácia do bairro: seu pedido está pronto para retirada no balcão. Aberta até as 20 h.”', 'comum',
     'Não pede dinheiro, senha nem clique. Se você não fez pedido, ignore.'),
    ('“Central de segurança do banco: detectamos uma compra. Para cancelar, instale o aplicativo de suporte.”', 'pausa',
     'Instalar aplicativo entrega o aparelho. Desligue e use o número que está no seu cartão.'),
    ('“Recebi um Pix seu por engano? Devolve nesta outra chave, por favor.”', 'pausa',
     'Confira o extrato. Se o valor entrou, use só a função de devolução do aplicativo, que manda para a conta de origem.'),
    ('“Lembrete: sua consulta é na quinta, às 9 h. Responda SIM para confirmar.”', 'comum',
     'Uma confirmação simples é comum. Se pedirem documento ou pagamento, ligue para a clínica.'),
    ('“Vídeo do doutor: remédio natural liberado só para quem pagar a taxa de reserva hoje.”', 'pausa',
     'Rosto e voz podem ser fabricados. Procure o vídeo no canal oficial e não pague reserva.'),
    ('“Vizinho: a luz caiu aí também?”', 'comum', 'Conversa comum. Desconfiar de tudo também faz mal.'),
    ('“Seu título de Guardião 360X foi aprovado. Envie R$ 49,90 para receber a insígnia.”', 'pausa',
     'O 360X não vende título, XP nem insígnia.'),
]

ENSAIOS = [
    ('📱 O celular sumiu', 'Consigo entrar no e-mail principal hoje, sem ele?', 'Se não, falta código de recuperação em papel.'),
    ('🔓 A conta foi invadida', 'Sei encerrar todas as sessões e avisar os leitores por outro canal?', 'Se não, falta um segundo canal oficial.'),
    ('🛏️ O autor ficou 30 dias fora', 'Alguém sabe manter o site no ar sem usar a senha dele?', 'Se não, falta nomear os guardiões.'),
]

ARCA = [
    ('GitHub', 'Código e páginas públicas', 'ativo', 'Uma só empresa e uma só conta.'),
    ('Nuvem pessoal', 'Originais e PDFs', 'conferir', 'O autor confirma se a cópia está completa e abre.'),
    ('Disco guardado fora de casa', 'Cópia completa, sem internet', 'criar', 'Protege contra invasão da conta e erro de sincronização.'),
    ('Software Heritage', 'Histórico do código', 'pedir', 'Basta informar o endereço público do repositório.'),
    ('Repositório com DOI, como o Zenodo', 'Obras finais, com citação permanente', 'decidir', 'Exige escolher a licença antes.'),
    ('Papel', 'Os dez princípios, a Constituição e a carta', 'criar', 'Lê-se sem aparelho.'),
]

CARTA = [
    'Sobral, Ceará, 1º de janeiro de 2027.',
    'A quem abrir esta carta em 2127:',
    'Sou médico. Trabalho em terapia intensiva, em um hospital do interior do Ceará, e escrevo de um tempo em que as máquinas acabaram de aprender a conversar. Não sei se vocês riem disso ou se lembram com saudade.',
    'Deixo um acervo grande e imperfeito. Há nele medicina, fé, ficção, contas, mapas e perguntas. Parte ficou errada no mesmo ano em que foi escrita. Não corrijam em silêncio: digam onde errei e por quê. Foi o que pedi aos leitores do meu tempo.',
    'Se guardarem só uma coisa, guardem esta ordem: a vida antes do projeto, a pessoa antes da máquina, a verdade antes do aplauso.',
    'Não usem meu nome para vender, excluir ou mandar. Não fui santo, e ninguém precisa concordar comigo para ser bem tratado.',
    'Se ainda houver quem cuide de um doente de madrugada, esse é o parente mais próximo que tenho aí.',
    'Com gratidão, em nome de Jesus Cristo, amém.',
]

ERROS = [
    'Em 01/01/2027, duas IAs construíram a ÉGIDE em separado e repetiram partes uma da outra. O autor pediu a soma das duas.',
    'Oito páginas do Realmetaverso ainda citavam hospedagem temporária.',
    'O repositório não tinha licença. O leitor não sabia o que podia reutilizar.',
    'Nenhuma das páginas clínicas do primeiro inventário tinha data de revisão médica que pudéssemos confirmar.',
]

IMPEDIMENTOS = [
    ('Dinheiro', 'Recebe, paga ou negocia com quem será avaliado.', 'Declara e não vota.'),
    ('Família ou amizade próxima', 'O resultado beneficia ou prejudica alguém de casa.', 'Declara e não participa.'),
    ('Autoria', 'Escreveu o texto em disputa.', 'Explica o texto e sai antes da decisão.'),
    ('Crença ou partido', 'O caso trata do próprio grupo.', 'Declara. O parecer precisa de alguém de fora.'),
    ('Emprego', 'O assunto envolve o local onde trabalha.', 'Não participa.'),
]

FLUXO = [
    ('Dia 0', 'Alguém aponta o conflito. Pode ser leitor, e pode pedir sigilo do nome.'),
    ('Até 3 dias', 'O texto sob dúvida ganha um aviso. Se houver risco à saúde, sai do ar.'),
    ('Até 10 dias', 'Quem foi citado responde por escrito.'),
    ('Até 20 dias', 'Duas pessoas sem conflito leem e escrevem o parecer. IA pode organizar documentos, sem voto.'),
    ('Até 30 dias', 'O autor publica o parecer, mesmo contrário, e diz o que mudou. Se não seguir, explica.'),
]

CADEIRAS = [
    ('Saúde', 'Profissional que não trabalhe com o autor.'),
    ('Direito ou integridade', 'Pessoa sem contrato com o projeto.'),
    ('Leitor', 'Alguém da comunidade que já tenha discordado do 360X.'),
]

OBSERVA = [
    ('🇧🇷 Brasil', 'CERT.br · Cartilha de Segurança', 'https://cartilha.cert.br/', 'Aprender'),
    ('🇧🇷 Brasil', 'Polícia Federal · fascículo sobre golpes', 'https://www.gov.br/pf/pt-br/assuntos/combate-a-crimes-ciberneticos/cartilhas-de-seguranca-da-informacao/fasciculo-golpes-alta-policiafederal.pdf', 'Aprender'),
    ('🇧🇷 Brasil', 'Banco Central · BC Protege+', 'https://www.bcb.gov.br/meubc/bcprotege/', 'Proteger'),
    ('🇵🇹 Portugal', 'Ministério Público · Gabinete Cibercrime', 'https://cibercrime.ministeriopublico.pt/', 'Aprender e denunciar'),
    ('🇺🇸 Estados Unidos', 'FTC · Report Fraud', 'https://reportfraud.ftc.gov/', 'Denunciar'),
    ('🇺🇸 Estados Unidos', 'FBI · IC3', 'https://www.ic3.gov/', 'Denunciar'),
    ('🇬🇧 Reino Unido', 'Report Fraud, que substituiu o Action Fraud em 04/12/2025', 'https://www.reportfraud.police.uk/', 'Denunciar'),
    ('🇦🇺 Austrália', 'Scamwatch', 'https://www.scamwatch.gov.au/report-a-scam', 'Aprender e denunciar'),
    ('🌍 Vários países', 'econsumer.gov · queixa contra empresa de outro país', 'https://www.econsumer.gov/', 'Denunciar'),
    ('🌍 Vários países', 'INTERPOL · campanhas de prevenção', 'https://www.interpol.int/Crimes/Cybercrime/Awareness-campaigns', 'Aprender'),
    ('🌍 Vários países', 'ICPEN · lista de órgãos de defesa do consumidor', 'https://icpen.org/node/45', 'Encontrar o órgão'),
]

M = '01_Modulos_Clinicos/'

B = 'blog-plantao/'

CLINICAS = [
    ('13_RenalDose_Antimicrobianos/', 'RenalDose · antimicrobianos e função renal', 'dose', True),
    ('03_Calculadoras_E_Apps/', 'Calculadoras de UTI', 'dose', False),
    ('apps/iot-bic-360x/', 'IOT e BIC 360X · calculadora de plantão', 'dose', False),
    ('01_UpDown_Hub/apps/vasoativas/', 'Calculadora de vasoativas v2', 'dose', False),
    (M + 'Ventilacao_Mecanica/respiracrit.html', 'RespiraCrit · suporte respiratório', 'dose', False),
    (M + 'Ventilacao_Mecanica/respirasense/', 'RespiraSense ICU', 'dose', True),
    (B + 'drogas-iot-sedacao-vasoativas/', 'Drogas de intubação, sedação e vasoativas', 'dose', True),
    (B + 'inotropicos-milrinona-dobutamina-levosimendana/', 'Inotrópicos positivos', 'dose', True),
    (B + 'nutricao-parenteral-na-uti/', 'Nutrição parenteral na UTI', 'dose', True),
    (B + 'tiamina-vitamina-k-na-npt/', 'Tiamina e vitamina K na NPT', 'dose', True),
    (B + 'acinetobacter-crab-sulbactam-unasyn/', 'Acinetobacter CRAB e sulbactam', 'dose', True),
    (B + 'fibrinogenio-civd-crioprecipitado/', 'Fibrinogênio, CIVD e crioprecipitado', 'dose', True),
    (M + 'Infectologia_Critica/resistencia-antimicrobianos/farmacologia.html', 'Antifúngicos e antivirais', 'dose', True),
    (M + 'AVC_Agudo/AVC_App_Unico.html', 'AVC isquêmico', 'conduta', False),
    (M + 'AVC_Agudo/avc_31_blocos.html', 'AVC agudo · 31 blocos', 'conduta', False),
    (M + 'HSA_Projeto_Aprendizagem/HSA_App_Unico.html', 'HSA aneurismática', 'conduta', False),
    (M + 'Hepatite_Alcool_Associada/', 'Hepatite associada ao álcool', 'conduta', False),
    (M + 'Sindrome_Coronariana_Aguda/', 'Síndrome coronariana aguda', 'conduta', False),
    (M + 'Ventilacao_Mecanica/vg70/', 'Ventilador VG70 na prática', 'conduta', False),
    ('01_UpDown_Hub/VASCULITES/vasculites-dashboard.html', 'Vasculites', 'conduta', False),
    (M + 'Sepse_Choque_Septico/', 'Sepse e choque séptico', 'conduta', True),
    (M + 'RCP_Turbo_TEMI/', 'RCP · Turbo TEMI', 'conduta', True),
    (M + 'AVC_Turbo_TEMI/', 'AVC agudo · Turbo TEMI', 'conduta', True),
    (M + 'TCE_Grave_CRASH/', 'TCE grave', 'conduta', True),
    (M + 'Delirium_UTI/', 'Delirium', 'conduta', True),
    (M + 'Emergencias_Cardiopulmonares/', 'Emergências cardiopulmonares', 'conduta', True),
    (M + 'Pneumologia_Critica/', 'Pneumologia crítica', 'conduta', True),
    (M + 'Infectologia_Critica/resistencia-antimicrobianos/resistencia.html', 'Resistência bacteriana', 'conduta', True),
    (M + 'Infectologia_Critica/resistencia-antimicrobianos/fungos-virus-prions.html', 'Fungos, vírus e príons', 'conduta', True),
    (M + 'Infectologia_Critica/resistencia-antimicrobianos/sem-opcoes-e-custos.html', 'MDR e PDR', 'conduta', True),
    (M + 'Semiologia_Neurologica_Topografica/aprofundamento.html', 'Semiologia neurológica', 'conduta', True),
    ('24_Semiologia/Abdominal/', 'Semiologia abdominal', 'conduta', True),
    ('24_Semiologia/Cardiovascular/', 'Semiologia cardiovascular', 'conduta', True),
    ('09_POCUS_Hub/', 'POCUS Hub', 'conduta', True),
    (B + 'calprotectina-fecal-na-uti/', 'Calprotectina fecal', 'conduta', True),
    (B + 'decanulacao-traqueostomia/', 'Decanulação de traqueostomia', 'conduta', True),
    (B + 'extubacao-segura/', 'Extubação segura', 'conduta', True),
    (B + 'metas-plaquetas-procedimentos/', 'Plaquetas para procedimentos', 'conduta', True),
    (B + 'morte-encefalica-protocolo-cfm/', 'Morte encefálica', 'conduta', True),
    (B + 'pressao-cuff-tot-mascara-laringea/', 'Pressão do cuff', 'conduta', True),
]

LOCAIS = [
    ('paradoxos/antibioticos/', 'Quando rever o antibiótico?', 'conduta', False),
    ('paradoxos/oxigenio/', 'O oxigênio chega ao leito?', 'conduta', False),
    ('pocus/', 'POCUS à beira-leito · apostila', 'conduta', False),
]

MESES = {'dose': 6, 'conduta': 12}
EPISODIOS = [
    ('O prêmio que cobra', 'prêmio verdadeiro não cobra taxa para sair', [
        ('Confete e um baú dourado: “Você ganhou!”', 'Parabéns! Você ganhou um prêmio de um sorteio em que nunca entrou.'),
        ('O baú mostra um cadeado e a etiqueta “taxa”.', 'Falta só pagar a liberação. Curioso: o prêmio tem dinheiro, menos para se soltar.'),
        ('Depois da taxa aparece outra, e mais outra.', 'Quem paga a primeira taxa recebe a segunda.'),
        ('Três perguntas em pergaminho.', 'Eu me inscrevi? Quem organiza? Por que eu pago para receber?'),
        ('O baú fica vazio. Selo: “não pague para receber”.', 'Se precisa pagar para receber, o prêmio é você.'),
    ]),
    ('O Pix que voltou errado', 'devolução se faz pela função do aplicativo, para a conta de origem', [
        ('Notificação: “Você recebeu um Pix”.', 'Caiu um Pix na sua conta. Logo vem a mensagem: foi engano.'),
        ('Balão: “Devolve nesta outra chave?”', 'A pessoa é educada, tem pressa e manda outra chave.'),
        ('Dois caminhos: “origem” e “outra chave”.', 'Se você mandar para a outra chave, pode perder duas vezes.'),
        ('Extrato fictício com botão “devolver”.', 'Abra o extrato. Entrou mesmo? Use a devolução do aplicativo.'),
        ('Selo: “volta por onde veio”.', 'Dinheiro honesto volta pelo caminho por onde veio.'),
    ]),
    ('O rosto que não falou', 'um vídeo não vale como prova fora do canal oficial', [
        ('Silhueta sem rosto em um palco.', 'O vídeo mostra alguém em quem você confia. Ele recomenda um investimento.'),
        ('A boca da silhueta sai do compasso.', 'Às vezes a boca escapa. Às vezes o falso é perfeito.'),
        ('Lupa sobre o nome do canal.', 'Por isso não procure defeito no rosto. Procure o endereço.'),
        ('Página de conferência da ÉGIDE.', 'O vídeo está no canal oficial? A oferta está na página oficial?'),
        ('Selo: “rosto não é recibo”.', 'Rosto não é recibo.'),
    ]),
    ('Caí. E agora?', 'agir rápido importa mais do que ter vergonha', [
        ('Pessoa sentada, celular na mesa. Silêncio.', 'Aconteceu. A culpa é de quem mentiu.'),
        ('Relógio e botão “contestar Pix”.', 'Primeiro, o banco. Conteste o Pix no aplicativo, agora.'),
        ('Pasta guardando conversa e comprovante.', 'Segundo, guarde tudo. Não apague a conversa.'),
        ('Delegacia desenhada em bico de pena.', 'Terceiro, registre a ocorrência.'),
        ('Alguém senta ao lado.', 'Quarto, conte a alguém. O golpista conta com o seu silêncio.'),
        ('Selo: “ninguém recupera cobrando taxa”.', 'E desconfie de quem cobrar para recuperar o valor. É o mesmo golpe, de volta.'),
    ]),
]


# ---------------------------------------------------------------- entrada
PORTAS = [
    ('antigolpe', 'I', '🛡️', 'Antigolpe', 'Para quem recebeu um pedido agora ou já pagou.',
     [('antigolpe/#uti', 'Cobrança em nome da UTI'), ('antigolpe/#pausa', 'Ficha de pausa'), ('antigolpe/#conferir', 'Conferir um endereço'), ('treino/', 'Treinar em família ou na escola')]),
    ('regras', 'II', '📜', 'Regras e princípios', 'O que a ÉGIDE promete e o que ela não faz.',
     [('regras/#artigos', 'Quinze artigos e como verificar cada um'), ('regras/#limites', 'O que fica fora'), ('regras/#etica', 'Quem se afasta de uma decisão'), ('validade/', 'Validade das páginas clínicas')]),
    ('legado', 'III', '🧬', 'Legado de 100 anos', 'Cópias, sucessão e a carta para 2127.',
     [('legado/#capsula', 'Carta da Cápsula 2127'), ('legado/#arca', 'Seis lugares de cópia'), ('legado/#marcos', 'De 2027 a 2127'), ('../protecao/oficinas/#arca', 'Levar uma cópia em ZIP')]),
    ('conselho', 'IV', '🤖', 'Conselho das IAs', 'Uma IA confere a outra. Uma pessoa decide.',
     [('conselho/#etapas', 'Cinco etapas de revisão'), ('conselho/#revisores', 'Dez revisores'), ('conselho/#modos', 'Seis modos de trabalhar'), ('../protecao/#conselho', 'Registrar dois pareceres')]),
    ('observatorio', 'V', '📊', 'Observatório', 'Oito fontes oficiais, do Brasil e do exterior.',
     [('observatorio/#fontes', 'Painel das oito fontes'), ('observatorio/#denunciar', 'Onde denunciar em cada país'), ('ameacas/', 'As quinze ameaças'), ('laboratorio/', 'Laboratório de sinais falsos'), ('conferencia/', 'Conferir recursos públicos')]),
]


def entrada():
    portas = ''.join(
        f'<article class="porta" id="{s}"><h3><a href="{s}/"><span class="cod">{r}</span> {m} {n}</a></h3><p>{e(d)}</p><ul>'
        + ''.join(f'<li><a href="{u}">{e(x)}</a></li>' for u, x in its) + '</ul></article>' for s, r, m, n, d, its in PORTAS)
    plano = ''.join(f'<div><h3>{a}/2027</h3><ul>' + ''.join(f'<li>{e(x)}</li>' for x, _y in its) + '</ul></div>' for a, _b, its in base.PLANO)
    ideias = ''.join(f'<li><span aria-hidden="true">{m}</span><div><strong>{e(a)}</strong><p>{e(b)}</p></div></li>' for m, a, b, _c, _d in base.IDEIAS)
    fontes = ''.join(f'<li><a href="{u}" rel="noopener">{e(n)}</a></li>' for n, u in base.FONTES)
    mapa = base.mapa(pt, lambda c: SALA_DO_BALUARTE[c] + '/', lambda a: 'ameacas/#' + a)
    abertura = f'''<section class="capa"><div><h1>ÉGIDE 360X</h1>
<p class="lema">Cinco baluartes protegem dez princípios e as pessoas que vivem deles.</p>
<p>A ÉGIDE reúne em um só lugar a proteção contra golpes, as regras, o legado, a revisão entre IAs e a leitura de fontes oficiais.</p>
<div class="acoes agora"><a class="btn forte" href="antigolpe/#uti">🏥 Pediram dinheiro pela UTI</a><a class="btn forte" href="antigolpe/#socorro">🚨 Já paguei</a><a class="btn" href="antigolpe/#pausa">⏸️ Estou em dúvida</a></div>
<p class="regra">🕊️ Crítica legítima não é ameaça. Uma proteção que a silencie fere o que pretende defender.</p>
<p class="autor"><strong>{AUTOR}</strong>Autor e idealizador. Construção com GPT e Claude. Sobral, Ceará, 01/01/2027. <a href="Egide-360X.pdf" download>Caderno em PDF</a></p></div>
<figure id="mapa">{mapa}<figcaption>Toque em um baluarte para entrar na sala. Cada círculo de fora é uma ameaça.</figcaption></figure></section>'''
    return casca('', 'ÉGIDE 360X', 'Proteção 360X em cinco baluartes: antigolpe, regras, legado de 100 anos, conselho das IAs e observatório de oito fontes oficiais.',
                 abertura, f'''<section class="sec" id="salas"><h2>🧭 Por onde entrar</h2><div class="portas">{portas}</div></section>

<section class="sec" id="videos"><h2>🎬 Para quem prefere assistir</h2><p>A série <a href="../protecao/oficinas/">Antes de agir</a> tem três vídeos de menos de um minuto: voz imitada, código do banco e nome no Pix. Na sala de <a href="treino/#videos">treino</a> há uma versão sem som, para recepções.</p></section>

<section class="sec" id="plano"><h2>🗓️ Plano 2027</h2><p>Três passos por vez. As datas são propostas e dependem do autor.</p><div class="tres">{plano}</div>
<h3 class="sub">Em estudo</h3><ul class="ideias">{ideias}</ul></section>

<section class="sec" id="fontes"><h2>📚 Fontes gerais</h2><p>Cada sala traz as próprias fontes.</p><ul class="lista-fontes">{fontes}</ul>
<p>Os dez princípios vêm da Carta de Princípios 360X, do <a href="{MED}planos/">Axioma do Tostão</a> e da <a href="{MED}ecossistema/">Fase Raízes</a>.</p>
<p>🤓 Na mitologia grega, a égide protege Zeus e Atena e é lembrada como escudo ou manto. O forte do mapa segue a planta em estrela, pensada para que um baluarte cubra o vizinho.</p></section>''')


# -------------------------------------------------------------- antigolpe
CANAIS = [
    ('Perigo imediato', '190, emergência policial', 'https://www.pmpr.pr.gov.br/servicos/Seguranca/Emergencia/Acionar-emergencia-policial-190-4EoVn5on', 'Quando ligar'),
    ('Pix feito em golpe', 'Seu banco, pelo aplicativo oficial', 'https://www.bcb.gov.br/estabilidadefinanceira/pix-seguranca', 'Banco Central'),
    ('Informação sobre crime no Ceará, sem urgência', 'Disque-Denúncia 181', 'https://disquedenuncia181.sspds.ce.gov.br/tipos-denuncia/', 'SSPDS Ceará'),
    ('Crime de atribuição federal', 'Comunica PF. Nos demais casos, a Polícia Civil', 'https://www.gov.br/pf/pt-br/canais_atendimento/comunicacao-de-crimes', 'Polícia Federal'),
    ('Exploração de pessoas, oferta de trabalho suspeita', 'Disque 100. No exterior, consulado e polícia local', 'https://www.gov.br/mj/pt-br/assuntos/noticias/dia-contra-o-trafico-de-pessoas-reforca-importancia-da-prevencao-e-da-informacao/', 'Ministério da Justiça'),
    ('Cobrança em nome de hospital', 'A equipe do hospital, pelo contato oficial', 'https://www.gov.br/hubrasil/pt-br/hospitais-universitarios/regiao-centro-oeste/humap-ufms/comunicacao/noticias/humap-ufms-alerta-sobre-golpes-e-reforca-gratuidade-do-sus', 'Alerta da HU Brasil'),
]


def antigolpe():
    gat = ''.join(f'<label class="gat"><input type="checkbox" name="g" value="{k}"><span><b>{n}</b>{e(x)}</span></label>' for k, n, x in GATILHOS)
    can = ''.join(f'<tr><th scope="row">{e(a)}</th><td>{e(b)}</td><td><a href="{u}" rel="noopener">{e(n)}</a></td></tr>' for a, b, u, n in CANAIS)
    return casca('antigolpe', 'Antigolpe',
                 'O que fazer diante de um pedido urgente de dinheiro: cobrança falsa em nome da UTI, ficha de pausa, conferência de endereço e passos para quem já pagou.',
                 '<p class="lema">Golpe não procura gente boba. Procura gente apressada, assustada ou com amor.</p>'
                 '<div class="acoes"><a class="btn forte" href="#socorro">🚨 Já paguei</a><a class="btn" href="#uti">🏥 Cobrança da UTI</a><a class="btn" href="#pausa">⏸️ Estou em dúvida</a><a class="btn" href="#conferir">🔎 Conferir um endereço</a></div>',
                 f'''<section class="sec" id="uti"><h2>🏥 Pediram dinheiro para liberar um exame na UTI?</h2>
<p>Quem liga pode saber o nome do paciente e ainda assim estar se passando pelo hospital.</p>
<ol class="passos"><li><strong>Desligue.</strong> Não transfira, não abra link, não instale aplicativo. Não informe senha, código, documento ou dado de saúde.</li><li><strong>Confirme com o hospital.</strong> Fale com a equipe pessoalmente ou ligue para o número do site oficial ou da internação. Não use o número da cobrança.</li><li><strong>Divida a preocupação.</strong> Chame alguém de confiança e avise o hospital. Guarde as mensagens em particular.</li></ol>
<p class="regra">O atendimento pelo SUS é gratuito. Em hospital particular, trate qualquer cobrança direto com o setor financeiro.</p>
<div class="caixa"><p>Para dizer ao telefone: <q id="frase-uti">Vou desligar e falar com a equipe do hospital. Não autorizo pagamento por esta ligação.</q></p><button class="btn" type="button" data-copia="frase-uti" hidden>Copiar a frase</button></div>
<p class="nota">Dúvida sobre o estado do paciente vai direto à equipe que cuida dele.</p></section>

<section class="sec" id="socorro"><h2>🚨 Se o dinheiro já saiu</h2><div class="caixa alerta"><ol>
<li>Abra agora o aplicativo do seu banco e conteste o Pix. O prazo do MED é de até 80 dias, mas a chance de bloqueio é maior nas primeiras horas. A devolução não é garantida.</li>
<li>Guarde conversa, comprovante, número e endereço. Não apague nada.</li><li>Registre boletim de ocorrência na polícia do seu estado.</li><li>Troque as senhas que informou e avise sua família.</li>
<li>Desconfie de quem oferecer recuperar o valor mediante taxa. É um segundo golpe comum.</li></ol></div><p>A culpa é de quem mentiu. Contar a alguém ajuda a agir mais rápido.</p></section>

<section class="sec" id="pausa"><h2>⏸️ Ficha de pausa</h2><p>Marque o que você sentiu no pedido. Nada é enviado nem guardado.</p>
<form id="f-pausa"><div class="gatilhos">{gat}</div><label class="linha"><input type="checkbox" name="sai"> O pedido faz sair dinheiro, senha, código ou documento.</label></form>
<div class="caixa"><p id="r-pausa" role="status" aria-live="polite">Um gatilho: espere 10 minutos e confira. Três ou mais, ou pedido de segredo: espere até amanhã e converse com alguém.</p>
<p>Frase pronta: <q id="frase">Não decido por mensagem. Vou conferir e respondo depois.</q></p><button class="btn" type="button" data-copia="frase" hidden>Copiar a frase</button></div>
<details><summary>Por que a pausa ajuda</summary><p>Em um experimento, emoções fortes, boas ou ruins, aumentaram a intenção de compra diante de anúncios enganosos em pessoas mais velhas. Esperar tira força desse impulso.</p><p class="nota">Os tempos de espera são uma regra prática do projeto. Não foram testados em estudo. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6005691" rel="noopener">Ler o estudo</a>.</p></details></section>

<section class="sec" id="conferir"><h2>🔎 Este endereço é do 360X?</h2><div class="duas"><div class="caixa">
<form id="f-conferir"><label for="endereco">Cole o endereço completo</label><div class="campo"><input id="endereco" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://"><button class="btn forte" type="submit">Conferir</button></div></form>
<p id="veredito" role="status" aria-live="polite"></p><noscript><p>Sem JavaScript, compare com a lista ao lado.</p></noscript><p class="nota">A conferência acontece no seu aparelho. Nada é enviado.</p></div>
<div><h3>Endereços reconhecidos</h3><ul class="oficiais"><li><code>aldenirfilho.github.io</code></li><li><code>github.com/aldenirfilho</code></li><li><code>*.aldenirmed.chatgpt.site</code> (hospedagem temporária)</li><li><code>passagem-plantao-uti.vercel.app</code></li></ul><p>Perfil em rede social só conta quando uma dessas páginas aponta para ele.</p></div></div>
<p class="regra">Ler o acervo é gratuito. Ninguém vende título, XP, honra, sorte ou amuleto do 360X. Serviço contratado ou doação só valem quando descritos em página reconhecida.</p>
<h3 class="sub">Cinco perguntas antes de pagar ou enviar dados</h3><ol><li>O pedido também está em uma página reconhecida?</li><li>Há pressa, ameaça ou pedido de segredo?</li><li>O nome de quem recebe é o mesmo que a página informa?</li><li>Pedem senha, código, documento ou acesso remoto?</li><li>Alguém de confiança leu a mensagem com você?</li></ol>
<p><a class="btn" href="{ISSUE}" rel="noopener">Denunciar uma falsificação do 360X</a></p><p class="nota">A denúncia fica pública no GitHub e exige conta. Não inclua documento, telefone, dado bancário nem nome de suspeito.</p></section>

<section class="sec" id="canais"><h2>☎️ Para onde levar</h2><div class="rolo"><table class="empilha"><thead><tr><th scope="col">Situação</th><th scope="col">Canal</th><th scope="col">Fonte</th></tr></thead><tbody>{can}</tbody></table></div>
<p>Fora do Brasil, veja os <a href="../observatorio/#denunciar">canais por país</a>. Não confronte nem siga ninguém para obter provas.</p></section>''', ('salas',))


# ----------------------------------------------------------------- treino
AGENDA = [
    ('5 min', 'Chegada', 'Combine a regra da sala: ninguém conta quanto perdeu, e ninguém ri de quem caiu.'),
    ('10 min', 'Um vídeo e os seis gatilhos', 'Passe um vídeo de Antes de agir. Depois leia os seis gatilhos da ficha de pausa e pergunte que sentimento cada um provoca.'),
    ('15 min', 'Oito mensagens', 'Mostre uma por vez. Mão aberta é pausa; polegar é comum. Discuta cada resposta.'),
    ('10 min', 'Duas situações', 'Escolha duas das seis situações. Uma delas deve ser a ligação da UTI.'),
    ('10 min', 'Ensaio da ligação', 'Em duplas, um cobra o exame e o outro repete: “Vou desligar e falar com a equipe do hospital.” Depois trocam.'),
    ('5 min', 'Palavra e cartão', 'Cada família combina uma palavra, sem dizê-la na sala, e leva o cartão para casa.'),
]


def treino():
    msgs = ''.join(f'<li data-certo="{c}"><p class="bolha">{e(m)}</p><div class="acoes js" hidden><button class="btn" type="button" data-r="pausa">✋ Pausar e conferir</button>'
                   f'<button class="btn" type="button" data-r="comum">👍 Parece comum</button></div><details><summary>Resposta comentada</summary>'
                   f'<p><b>{"Pausar e conferir." if c == "pausa" else "Parece comum."}</b> {e(x)}</p></details></li>' for m, c, x in MENSAGENS)
    ag = ''.join(f'<li><b>{t}</b><span><strong>{n}</strong> {e(x)}</span></li>' for t, n, x in AGENDA)
    eps = ''
    for i, (t, fio, cenas) in enumerate(EPISODIOS, 4):
        n = sum(len(f.split()) for _v, f in cenas)
        lin = ''.join(f'<tr><td>{e(v)}</td><td>{e(f)}</td></tr>' for v, f in cenas)
        eps += (f'<details class="ep" id="ep{i}"><summary><span class="cod">{i}</span> {t}</summary><p><b>Fio:</b> quem assistir sai sabendo que {fio}.</p>'
                f'<div class="rolo"><table><thead><tr><th scope="col">O que aparece</th><th scope="col">O que se fala</th></tr></thead><tbody>{lin}</tbody></table></div>'
                f'<p class="nota">{n} palavras, cerca de {round(n / 145 * 60 / 5) * 5 + 10} segundos com pausas.</p></details>')
    return casca('treino', 'Treino para famílias e escolas',
                 'Oficina gratuita de 55 minutos contra golpes, com seis situações, oito mensagens, cartão da família, vídeo sem som e kit em PDF.',
                 '<p class="lema">Quem já ensaiou a resposta decide melhor com o telefone na mão.</p>'
                 '<div class="acoes"><a class="btn forte" href="#situacoes">Começar o treino</a><a class="btn" href="#oficina">Dar a oficina</a><a class="btn" href="Kit-Oficina-Antigolpe-360X.pdf" download>Baixar o kit em PDF</a></div>',
                 f'''<section class="sec" id="situacoes"><h2>🧭 Seis situações: o que fazer?</h2><p>Histórias inventadas. Escolha uma resposta por vez e converse sobre o motivo. Ninguém precisa contar uma experiência pessoal.</p>
<noscript><p>Sem JavaScript, leia as alternativas e cubra a resposta até terminar cada pergunta.</p></noscript>
{parte('simulador.html')}</section>

<section class="sec" id="mensagens"><h2>💬 Oito mensagens: pausar ou seguir?</h2><p>Todas são fictícias. Cinco pedem pausa e três são comuns. Desconfiar de tudo também faz mal.</p><p id="placar" role="status" aria-live="polite"></p><ol class="msgs">{msgs}</ol>
<p>Quer mais? Há outras cinco cenas no <a href="../../protecao/oficinas/#escudo">Escudo Cognitivo</a>.</p></section>

<section class="sec" id="oficina"><h2>🎓 Oficina de 55 minutos</h2><p>Serve para igreja, escola, posto de saúde, associação ou sala de casa. Precisa de uma pessoa para conduzir, papel e caneta.</p>
<ol class="marcos agenda">{ag}</ol>
<p>Em um ensaio com mais de 4.000 adultos nos Estados Unidos, o treino com exemplos aumentou a detecção de golpes sem reduzir a confiança em mensagens verdadeiras. O efeito caiu com o tempo. Por isso vale repetir. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9786522" rel="noopener">Ler o ensaio</a>.</p></section>

<section class="sec" id="cartao"><h2>🪪 Cartão da família</h2><p>Imprima, preencha à mão e deixe perto do telefone. Não fotografe o cartão preenchido.</p>
<div class="cartao"><h3>Antes de pagar</h3><ol><li>Desligo.</li><li>Ligo para o número que eu já tenho.</li><li>Peço a palavra combinada.</li><li>Falo com: <span class="traco"></span></li></ol>
<p>Telefone do meu banco, copiado do cartão: <span class="traco"></span></p><p>Telefone oficial do hospital: <span class="traco"></span></p><p>Combinamos a palavra em: <span class="traco curto"></span> Trocar em: <span class="traco curto"></span></p></div></section>

<section class="sec" id="videos"><h2>🎬 Vídeos e próximos roteiros</h2><p>A série <a href="../../protecao/oficinas/">Antes de agir</a> tem três vídeos narrados. Esta versão sem som traz todo o texto na tela, para recepções, salas de espera e pessoas surdas que leem português.</p>
<video controls preload="metadata" playsinline poster="capa.webp" width="1280" height="720"><source src="Antes-de-agir-sem-som.mp4" type="video/mp4">Seu navegador não abre o vídeo.</video>
<p class="nota">49 segundos. Personagens fictícios, imagens desenhadas em código por IA.</p>
<h3 class="sub">Episódios 4 a 7, ainda não gravados</h3><p>A publicação depende da aprovação do autor. Nenhum episódio imita voz ou rosto de pessoa real, ensina o golpe ou ridiculariza a vítima.</p>{eps}</section>

<section class="sec" id="fontes"><h2>📚 Fontes</h2><ul class="lista-fontes"><li><a href="https://cartilha.cert.br/fasciculos/golpes-evite-fraudes/fasciculo-golpes-evite-fraudes.pdf" rel="noopener">CERT.br · Golpes: evite fraudes</a></li>
<li><a href="https://cartilha.cert.br/fasciculos/golpes-o-que-fazer/fasciculo-golpes-o-que-fazer.pdf" rel="noopener">CERT.br · Golpes: caiu? Veja o que fazer</a></li>
<li><a href="https://www.pmerechim.rs.gov.br/noticia/21673/nota-oficial-do-hospital-santa-terezinha-sobre-tentativa-de-golpe" rel="noopener">Hospital Santa Terezinha · tentativa de golpe contra famílias de internados</a></li>
<li><a href="https://www.interpol.int/en/News-and-Events/News/2026/INTERPOL-report-warns-of-increasingly-sophisticated-global-financial-fraud-threat" rel="noopener">INTERPOL · fraude financeira e exploração de pessoas</a></li></ul></section>''', ('simulador', 'salas'))


# ---------------------------------------------------------------- ameaças
def fichas(t, sala):
    def linha(i, a):
        d = t(a[3], a[4])
        n = base.nota(a)
        rom, emo, chave, pn, enn = base.BALUARTES[a[0]]
        return (f'<article class="ficha" id="{base.cod(i).lower()}" data-baluarte="{chave}" data-nota="{n}"><div class="ficha-n {base.faixa(n)}"><b>{n}</b><span>{a[1]} × {a[2]}</span></div>'
                f'<div><h3><span class="cod">{i}</span> {e(d[0])}</h3><p>{e(d[1])}</p>'
                f'<dl><div><dt>{t("Sinal", "Signal")}</dt><dd>{e(d[2])}</dd></div><div><dt>{t("Defesa", "Defense")}</dt><dd>{e(d[3])}</dd></div></dl>'
                f'<a class="bal" href="{sala(chave)}">{emo} {rom} · {e(t(pn, enn))}</a></div></article>')
    return ''.join(linha(i, a) for i, a in sorted(enumerate(base.AMEACAS, 1), key=lambda x: (-base.nota(x[1]), x[0])))


def principios(t):
    return ''.join(
        f'<li><span aria-hidden="true">{emo}</span><div><strong>{e(t(a, b))}</strong><span class="alvos">{t("Ameaças", "Threats")}: '
        + ' '.join(f'<a href="#{base.cod(i).lower()}" aria-label="{t("Ameaça", "Threat")} {i}">{i}</a>' for i in alvo) + '</span></div></li>'
        for emo, a, b, alvo in base.PRINCIPIOS)


def ameacas():
    filtros = '<button type="button" class="btn" data-filtro="" aria-pressed="true">Todas</button>' + ''.join(
        f'<button type="button" class="btn" data-filtro="{c}" aria-pressed="false">{emo} {e(a)}</button>' for _r, emo, c, a, _b in base.BALUARTES)
    return casca('ameacas', 'Ameaças e efeitos',
                 'Quinze ameaças ao ecossistema 360X com sinal e defesa, os dez princípios que elas atingem e um atlas de quatro efeitos sociais do crime.',
                 '<p class="lema">Primeiro o que pode ferir o projeto. Depois o que fere uma comunidade.</p>',
                 f'''<section class="sec" id="quinze"><h2>⚔️ As quinze ameaças ao 360X</h2>
<p>A nota multiplica probabilidade por impacto, de 1 a 5 cada. É uma estimativa editorial de 01/01/2027, sem base estatística, para decidir o que tratar primeiro.</p>
<div class="filtros" hidden>{filtros}</div><p class="conta" role="status" aria-live="polite"></p><div class="fichas">{fichas(pt, lambda c: '../' + SALA_DO_BALUARTE[c] + '/')}</div>
<p><a class="btn" href="../ameacas.json">Abrir a matriz em JSON</a></p></section>

<section class="sec" id="principios"><h2>💠 Os dez princípios e o que mais os atinge</h2><ul class="principios">{principios(pt)}</ul></section>

<section class="sec" id="atlas"><h2>🗺️ Atlas: o que muda na rotina de uma comunidade</h2><p>Quatro caminhos possíveis entre fraude, exploração, violência e serviços. As setas são hipóteses para conversa. Uma falta ou um pedido de ajuda, sozinho, não prova crime nem aponta culpado.</p>
{parte('atlas.html')}</section>

<section class="sec" id="infancia"><h2>📚 Fontes do atlas</h2><ul class="lista-fontes"><li><a href="https://www.unicef.org/brazil/innocenti/comunicados-de-imprensa/vacinacao-infantil-cai-90-em-dias-de-operacoes-policiais-na-mare-revela-estudo-do-unicef-e-redes-da-mare" rel="noopener">UNICEF e Redes da Maré · violência armada e vacinação, estudo local</a></li>
<li><a href="https://www.unicef.org/brazil/media/33696/file/Educa%C3%A7%C3%A3o-Sob-Cerco-Relatorio2-GENI-UNICEF-Caracterizacao-FINAL.pdf" rel="noopener">UNICEF e GENI · Educação sob cerco (PDF)</a></li>
<li><a href="https://www.interpol.int/en/News-and-Events/News/2026/INTERPOL-report-warns-of-increasingly-sophisticated-global-financial-fraud-threat" rel="noopener">INTERPOL · fraude financeira e exploração de pessoas</a></li></ul></section>''')


# ----------------------------------------------------------------- regras
def regras():
    art = ''.join(f'<tr><td>{i}</td><th scope="row">{e(a)}</th><td>{e(r)}</td></tr>' for i, (a, _b, r) in enumerate(base.TITULOS, 1))
    imp = ''.join(f'<tr><th scope="row">{a}</th><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in IMPEDIMENTOS)
    flu = ''.join(f'<li><b>{a}</b><span>{e(b)}</span></li>' for a, b in FLUXO)
    cad = ''.join(f'<div><h3>{a}</h3><p>{e(b)}</p><p><span class="est criar">vaga aberta</span></p></div>' for a, b in CADEIRAS)
    return casca('regras', 'Regras e princípios',
                 'Os quinze artigos da Constituição de Proteção 2.0 com uma regra verificável para cada um, os limites da ÉGIDE e as regras do Conselho de Ética.',
                 '<p class="lema">Promessa sem conferência não protege ninguém.</p><div class="acoes"><a class="btn forte" href="../../protecao/#constituicao">Ler a Constituição 2.0</a><a class="btn" href="#limites">O que fica fora</a><a class="btn" href="#etica">Conselho de Ética</a></div>',
                 f'''<section class="sec" id="artigos"><h2>📜 Quinze artigos, quinze conferências</h2><p>Ao lado de cada artigo está o jeito de verificar se ele é cumprido na ÉGIDE.</p>
<div class="rolo"><table class="fila empilha"><thead><tr><th scope="col">Nº</th><th scope="col">Artigo</th><th scope="col">Regra verificável</th></tr></thead><tbody>{art}</tbody></table></div></section>

<section class="sec" id="limites"><h2>🚧 O que a ÉGIDE não faz</h2><div class="duas"><ul><li>Não investiga, vigia ou identifica pessoas e grupos.</li><li>Não se infiltra, não usa identidade falsa e não recruta informantes.</li><li>Não intercepta conversa nem invade sistema.</li><li>Não recebe relato, documento ou nome de suspeito.</li></ul>
<ul><li>Não envia denúncia em nome de ninguém.</li><li>Não cria poder de polícia. Investigar cabe às autoridades.</li><li>Não condiciona ajuda a boletim de ocorrência.</li><li>Não silencia crítica, sátira ou discordância.</li></ul></div>
<p>A infiltração prevista na <a href="https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12850.htm" rel="noopener">Lei nº 12.850/2013</a> é tarefa de agentes policiais, com autorização judicial. A interceptação tem regime próprio na <a href="https://www.planalto.gov.br/ccivil_03/leis/l9296.htm" rel="noopener">Lei nº 9.296/1996</a>. Dado pessoal público continua protegido pela <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm" rel="noopener">LGPD</a>.</p></section>

<section class="sec" id="etica"><h2>⚖️ Conselho de Ética</h2><p class="estado">Ainda não existe conselho em funcionamento. Há regras e três vagas. Nenhum parecer foi emitido, e nenhuma IA pode ocupar uma cadeira.</p>
<div class="tres">{cad}</div>
<h3 class="sub">Quando alguém se afasta</h3><div class="rolo"><table class="empilha"><thead><tr><th scope="col">Vínculo</th><th scope="col">Situação</th><th scope="col">O que fazer</th></tr></thead><tbody>{imp}</tbody></table></div>
<h3 class="sub">Do alerta ao parecer</h3><ol class="marcos prazos">{flu}</ol>
<p>A regra vale também para o autor. O parecer não o obriga, mas ele precisa publicá-lo.</p><p><a class="btn" href="../../protecao/oficinas/#etica">Preencher um parecer</a></p></section>''')


# ----------------------------------------------------------------- legado
def inventario():
    """Total e tamanho lidos do inventário datado, que é um retrato e não muda."""
    linhas = (RAIZ / 'egide/legado/arca-2027-01-01.txt').read_text(encoding='utf-8').splitlines()
    return sum(1 for x in linhas if x and not x.startswith('#')), next(x for x in linhas if x.startswith('# MB ')).split()[-1]


def legado():
    total, mb = inventario()
    mar = ''.join(f'<li><b>{a}</b><span>{e(x)}</span></li>' for a, x, _y in base.MARCOS)
    en_ = ''.join(f'<div><h3>{t}</h3><p>{e(p)}</p><p class="nota">{e(s)}</p></div>' for t, p, s in ENSAIOS)
    ar = ''.join(f'<tr><th scope="row">{e(a)}</th><td>{e(b)}</td><td><span class="est {c}">{c}</span></td><td>{e(d)}</td></tr>' for a, b, c, d in ARCA)
    carta = ''.join(f'<p>{e(x)}</p>' for x in CARTA)
    return casca('legado', 'Legado de 100 anos',
                 'Seis lugares para guardar o acervo 360X, três ensaios de crise, os marcos de 2027 a 2127 e a carta da cápsula.',
                 '<p class="lema">O que só existe em um lugar já está em risco.</p><div class="acoes"><a class="btn forte" href="#capsula">Ler a carta</a><a class="btn" href="#arca">Ver os seis lugares</a><a class="btn" href="../../protecao/oficinas/#fortaleza">Conferir minhas contas</a></div>',
                 f'''<section class="sec" id="arca"><h2>📚 Arca do Conhecimento</h2><p>Nenhuma empresa, conta ou casa pode guardar a única cópia.</p>
<div class="rolo"><table class="empilha"><thead><tr><th scope="col">Lugar</th><th scope="col">O que guarda</th><th scope="col">Estado</th><th scope="col">Observação</th></tr></thead><tbody>{ar}</tbody></table></div>
<p>Para levar uma cópia pequena e treinar a restauração, use o <a href="../../protecao/oficinas/#arca">pacote da Arca</a>.</p>
<h3 class="sub">Como provar que nada mudou</h3><p>O <a href="arca-2027-01-01.txt">inventário de 01/01/2027</a> lista {total} PDFs do Realmetaverso, {mb} MB, com a impressão digital SHA-256 de cada um. O <a href="../manifesto-sha256.txt">manifesto dos Diários Oficiais</a> faz o mesmo para as edições numeradas. Se um byte mudar, o código muda.</p>
<p class="nota">O inventário é um retrato da data. Um PDF corrigido depois terá outro código.</p>
<h3 class="sub">Três ensaios de crise</h3><div class="tres">{en_}</div></section>

<section class="sec" id="marcos"><h2>🕰️ De 2027 a 2127</h2><p>Nenhuma tecnologia atual garante um século. O que dura é o hábito de copiar, testar e passar adiante.</p><ol class="marcos">{mar}</ol>
<p>No Brasil, os direitos patrimoniais duram a vida do autor e mais 70 anos. A licença diz desde já o que os leitores podem fazer.</p></section>

<section class="sec" id="capsula"><h2>🏺 Carta da Cápsula 2127</h2><p class="estado">Minuta escrita por Claude para o autor ler, mudar e assinar. Enquanto ele não assinar, não é palavra dele.</p>
<article class="carta">{carta}<p class="assina">Aldenir Rocha de Oliveira Filho <span>(assinatura pendente)</span></p></article>
<div class="duas"><div><h3>Erros que já conhecemos</h3><ul>{''.join(f'<li>{e(x)}</li>' for x in ERROS)}</ul></div>
<div><h3>Regras da cápsula</h3><ul><li>Vai com a carta: os dez princípios, a Constituição e esta lista de erros.</li><li>Não vai: dado de paciente, de família ou de processo.</li><li>A cada dez anos, um guardião confere se tudo ainda abre.</li><li>A abertura é em 1º de janeiro de 2127. Quem abrir decide o que vale continuar.</li></ul></div></div></section>''')


# --------------------------------------------------------------- conselho
MODOS = [
    ('Desorganizada', 'Cada dupla começa por um lado diferente: uma pelo volume, outra pela cobertura. As duas recebem o mesmo material.'),
    ('Anárquica', 'Qualquer revisor pode discordar ou parar a rodada. Uma pessoa com nome responde pela decisão.'),
    ('Analógica', 'Faltou internet ou energia? A ficha em papel resolve. Depois as duas vias são comparadas.'),
    ('Atemporal', 'Toda análise guarda definição, período, data de leitura e versão. Se a fonte mudar, a conta é refeita.'),
    ('Síncrona', 'Duas pessoas, 20 minutos: conferir a unidade, ouvir a objeção, escolher o menor passo que possa ser desfeito.'),
    ('Assíncrona', 'A mesma pergunta vai para A e para B sem mostrar o primeiro parecer. Cada um responde em até dois dias úteis.'),
]
UNIAO = [
    ('Claude', 'Mapa do forte, quinze ameaças, ficha de pausa, oito mensagens, oficina, regras de ética, legado, validade clínica.'),
    ('GPT', 'Oito fontes oficiais, dez revisores, cartão da UTI, seis situações, atlas, laboratório, conferência de documentos, limites legais.'),
    ('Os dois', 'Constituição 2.0, vídeos e roteiros de Antes de agir, arquivos conferidos por impressão digital, crítica sempre livre.'),
]


def revisores():
    return json.loads((RAIZ / 'agentes/dados/egide.json').read_text(encoding='utf-8'))


def conselho():
    etapas = ''.join(f'<li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b, _c, _d in base.ETAPAS)
    risco = ''.join(f'<tr><th scope="row">{e(r[0])}</th><td>{e(r[1])}</td><td>{e(r[2])}</td></tr>' for r in base.RISCO_IA)
    rev = ''.join(f'<li><a href="../../agentes/#{p["id"]}"><strong>{e(p["nome"])}</strong></a><span>{e(p["pergunta"])}</span></li>' for p in revisores())
    modos = ''.join(f'<div><h3>{a}</h3><p>{e(b)}</p></div>' for a, b in MODOS)
    uni = ''.join(f'<tr><th scope="row">{a}</th><td>{e(b)}</td></tr>' for a, b in UNIAO)
    return casca('conselho', 'Conselho das IAs',
                 'Como duas IAs se conferem na ÉGIDE 360X: cinco etapas, dez revisores, seis modos de trabalhar e a decisão sempre com uma pessoa.',
                 '<p class="lema">Várias IAs concordando não formam uma prova.</p>'
                 '<p>Um estudo com mais de 350 modelos viu que, em um dos testes, dois modelos que erravam davam a mesma resposta errada em 60% das vezes. Por isso o conselho termina na fonte e em uma pessoa. <a href="https://arxiv.org/abs/2506.07962" rel="noopener">Ler o estudo</a>.</p>',
                 f'''<section class="sec" id="etapas"><h2>🤖 Cinco etapas</h2><ol class="etapas">{etapas}</ol>
<div class="rolo"><table><thead><tr><th scope="col">Risco</th><th scope="col">Assunto</th><th scope="col">Revisão exigida</th></tr></thead><tbody>{risco}</tbody></table></div>
<p>Na medicina brasileira, a <a href="https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2026/2454_2026.pdf" rel="noopener">Resolução CFM nº 2.454/2026</a> mantém a decisão final com o médico.</p>
<div class="caixa"><h3>Pedido pronto para a IA revisora</h3><p id="pedido">Revise o texto a seguir sem presumir que está certo. Liste cada afirmação de fato, diga qual fonte primária a confirma e marque as que você não conseguiu verificar. Depois escreva a objeção mais forte ao argumento central. Não reescreva o texto.</p><div class="acoes"><button class="btn" type="button" data-copia="pedido" hidden>Copiar o pedido</button><a class="btn" href="../../protecao/#conselho">Registrar dois pareceres</a></div></div></section>

<section class="sec" id="revisores"><h2>🔟 Dez revisores, um veto humano</h2><p>Cada revisor faz uma pergunta. Toque no nome para abrir o perfil e usá-lo em uma IA. Nenhum perfil trabalha sozinho, e dez respostas iguais não contam como dez provas.</p>
<ol class="revisores">{rev}</ol><p>No <a href="../observatorio/#agentes">observatório</a>, dez regras com os mesmos nomes conferem cada leitura das fontes.</p></section>

<section class="sec" id="modos"><h2>🌀 Seis modos de trabalhar</h2><p>A estratégia que o autor pediu, traduzida em método: liberdade para discordar, com um responsável por decisão.</p><div class="tres">{modos}</div></section>

<section class="sec" id="uniao"><h2>🤝 Duas IAs, uma ÉGIDE</h2><p>GPT e Claude construíram versões separadas no mesmo dia. Em 01/01/2027 o autor pediu a soma das duas. O que se repetia ficou em um lugar só.</p>
<div class="rolo"><table><thead><tr><th scope="col">Origem</th><th scope="col">O que trouxe</th></tr></thead><tbody>{uni}</tbody></table></div>
<p class="nota">O histórico de cada parte está no <a href="https://github.com/aldenirfilho/realmetaverso" rel="noopener">repositório público</a>.</p></section>''')


# ------------------------------------------------------------ observatório
def observatorio():
    dados = json.loads((RAIZ / 'egide/boletim.json').read_text(encoding='utf-8'))
    obs = ''.join(f'<tr><th scope="row">{a}</th><td><a href="{u}" rel="noopener">{e(n)}</a></td><td>{x}</td></tr>' for a, n, u, x in OBSERVA)
    return casca('observatorio', 'Observatório',
                 'Painel com oito fontes oficiais de prevenção a golpes e exploração de pessoas, canais de denúncia por país e o método de leitura.',
                 '<p class="lema"><b id="count">8</b> fontes oficiais de prevenção lidas na última rodada.</p>'
                 '<div id="estado" class="caixa" role="status"><strong id="status">Edição de 01/01/2027</strong><p id="time"></p></div>',
                 f'''<section class="sec" id="fontes"><h2>📡 As oito fontes</h2><p>O número mostra quantas publicações passaram pelo filtro do tema. Um guia fixo conta como uma. Não some os totais: o mesmo aviso pode aparecer em mais de uma fonte, e contagem de aviso não mede crime.</p>
<noscript><p>Ative JavaScript para ver o painel. Os endereços oficiais também estão na tabela abaixo.</p></noscript>
<div class="filtros"><button class="btn" data-filter="todas" aria-pressed="true">Todas</button><button class="btn" data-filter="br" aria-pressed="false">Brasil</button><button class="btn" data-filter="fora" aria-pressed="false">Exterior</button><button class="btn" data-filter="falha" aria-pressed="false">Falhas</button><button class="btn" id="reload">Reler o painel</button></div>
<div id="feeds" class="feeds" aria-live="polite"></div></section>

<section class="sec" id="denunciar"><h2>🌍 Onde aprender e denunciar</h2><p>Cinco países e três redes. No Brasil, quem pagou por Pix fala <a href="../antigolpe/#socorro">primeiro com o banco</a>.</p>
<div class="rolo"><table class="empilha"><thead><tr><th scope="col">Onde</th><th scope="col">Fonte</th><th scope="col">Serve para</th></tr></thead><tbody>{obs}</tbody></table></div>
<p>Para ler os títulos dos avisos, e não só as contagens, veja o boletim do <a href="../../protecao/#observatorio">Procon-SP</a> e o de <a href="../../protecao/oficinas/#internacional">INCIBE e GOV.UK</a>.</p></section>

<section class="sec" id="agentes"><h2>🔟 O que as dez regras disseram</h2><p>São contas fixas sobre números e datas, sem IA. Cada uma tem um perfil de mesmo nome no <a href="../conselho/#revisores">conselho</a>, para revisão a pedido.</p><div id="team" class="teams"></div></section>

<section class="sec" id="acao"><h2>🔔 Quando um alerta vira ação</h2><div class="duas"><ol><li>Registrar o que foi visto, com data e endereço.</li><li>Separar fato confirmado de suspeita.</li><li>Conter: retirar do ar, trocar a senha ou avisar as pessoas.</li><li>Corrigir e contar o que aconteceu.</li></ol>
<ul><li><b>A cada publicação:</b> testes, links e dados pessoais.</li><li><b>Todo mês:</b> busca por cópias e cobranças falsas.</li><li><b>Todo trimestre:</b> notas da matriz, leis e regras das plataformas.</li><li><b>Todo ano:</b> ensaio de restauração e Dia da Crítica.</li></ul></div>
<p>Ameaças digitais ficam no <a href="../../vigia-dark-360x/">VIGIA DARK 360X</a>. A visibilidade do site, no <a href="../../farol-360x/">FAROL 360X</a>.</p></section>

<section class="sec"><details id="metodo"><summary>Como o painel é feito e o que ele não mostra</summary>
<p>Quatro listas de notícias são filtradas por expressões de prevenção, fraude e exploração em português, inglês e espanhol. Título e data iguais contam uma vez. Os títulos são descartados depois da contagem. As outras quatro fontes são guias fixos, que podem ficar iguais por anos.</p>
<p>O filtro pode omitir um aviso ou incluir outro sem relação. Leia o original antes de agir. As contagens não medem crimes, culpa, vítimas nem frequência.</p>
<p>Se uma fonte falha, o painel guarda a última leitura válida e a retira do total da rodada. Depois de 36 horas sem consulta, aparece um aviso de atraso.</p>
<p>O histórico usa a primeira rodada de cada dia, por até 19 meses, e só acompanha falhas técnicas de acesso. A linha de base pede 12 meses completos, com 90% dos dias cobertos. O limiar 5 do CUSUM é experimental. Veja no <a href="../laboratorio/">laboratório</a> por que um sinal pode enganar.</p></details>
<p><button class="btn" id="paper">Imprimir a rodada</button></p></section>
<script type="application/json" id="data">{json.dumps(dados, ensure_ascii=True).replace('<', chr(92) + 'u003c')}</script>''', ('observatorio',), BOLETIM)


# ------------------------------------------------- laboratório e documentos
def laboratorio():
    return casca('laboratorio', 'Laboratório de sinais',
                 'Sete exercícios com séries fictícias e 20 mil simulações para aprender quando um número merece revisão e quando ele engana.',
                 '<p class="lema">Um número subiu. Mudou o mundo ou mudou a contagem?</p><p>Sete exercícios com dados inventados. Nenhum deles estima crime, aponta pessoa ou território.</p>',
                 f'''<section class="sec" id="exercicio"><h2>🧪 Exercício</h2><noscript><p>O laboratório precisa de JavaScript.</p></noscript>
{parte('laboratorio.html')}</section>
<section class="sec" id="comece"><h2>⏱️ Três leituras para começar</h2><div class="tres"><div><h3>Taxa</h3><p>Abra “A taxa aumentou” e passe do mês 13 para o 14. O valor do mês fica igual, mas a soma acumulada cruza o limiar.</p></div><div><h3>Volume</h3><p>Compare com “O volume dobrou”. São os mesmos 20 registros, agora em uma amostra duas vezes maior.</p></div><div><h3>Pausa</h3><p>Abra “A definição mudou”. A conta para. Anote o que falta para retomar.</p></div></div>
<p class="regra">O mesmo cuidado vale na UTI: uma tendência pede conferência do método antes de uma conclusão. Nenhum sinal deste laboratório serve para decidir conduta.</p>
<ul class="lista-fontes"><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13051258/" rel="noopener">CUSUM de Poisson · incerteza com contagens pequenas</a></li><li><a href="https://www.cia.gov/resources/csi/static/Psychology-of-Intelligence-Analysis.pdf#page=123" rel="noopener">Richards Heuer · análise de hipóteses concorrentes, cap. 8 (PDF)</a></li></ul></section>
<section id="printSheet"></section>''', ('laboratorio',))


def conferencia():
    return casca('conferencia', 'Conferir recursos públicos',
                 'Quatro exercícios fictícios de auditoria cidadã: previsão, bloqueio, venda, pagamento e entrega não são a mesma coisa.',
                 '<p class="lema">Quanto entrou e o que foi entregue?</p><p>Reconstrua o saldo de uma conta inventada e confira os documentos de uma compra. Dá para resolver aqui ou imprimir a ficha.</p>',
                 f'''<div class="oficina-doc"><noscript><p>O exercício precisa de JavaScript. As fontes continuam no fim da página.</p></noscript>
{parte('conferencia.html')}</div>
<section id="printbox" aria-label="Ficha para impressão"></section>''', ('conferencia',))


# --------------------------------------------------------------- validade
def registro(tudo=False):
    """Registro local (Realmetaverso). O do AldenirMed89 mora em data/validade-clinica.json daquele repositório."""
    def item(base, c):
        return {'url': base + c[0], 'titulo': c[1], 'tipo': c[2], 'aviso_na_pagina': c[3], 'revisado_em': None, 'revisor': None, 'fonte': None}
    return {'titulo': 'Validade clínica 360X', 'autor': AUTOR, 'inventario': '2027-01-01', 'meses_de_validade': MESES,
            'regra': 'A validade conta da revisão médica registrada. Sem revisão registrada, não há validade.',
            'paginas': ([item(MED, c) for c in CLINICAS] if tudo else []) + [item(BASE, c) for c in LOCAIS]}


def validade():
    r = registro(tudo=True)
    ps = sorted(r['paginas'], key=lambda p: (p['tipo'] != 'dose', p['aviso_na_pagina'], p['titulo']))
    sem = sum(not p['aviso_na_pagina'] for p in ps)
    lin = ''.join(f'<tr data-url="{p["url"]}"><td>{i}</td><th scope="row"><a href="{p["url"]}">{e(p["titulo"])}</a></th><td>{"Dose ou cálculo" if p["tipo"] == "dose" else "Conduta"}</td>'
                  f'<td>{"tem aviso" if p["aviso_na_pagina"] else "<b>sem aviso</b>"}</td><td class="v"><span class="est pedir">sem revisão</span></td></tr>' for i, p in enumerate(ps, 1))
    return casca('validade', 'Validade clínica 360X',
                 f'Inventário de {len(ps)} páginas clínicas do ecossistema 360X, com prazo de revisão médica de 6 ou 12 meses.',
                 f'<p class="lema">Nenhuma das {len(ps)} páginas deste inventário tem revisão médica registrada.</p>'
                 '<p>Por isso nenhuma recebe selo de válida. Confira dose e conduta na diretriz vigente e no protocolo do seu serviço antes de usar.</p>',
                 f'''<section class="sec" id="regra"><h2>⏳ A regra</h2><dl class="retrato"><div><dt>Dose, cálculo e calculadora</dt><dd>6 meses</dd></div><div><dt>Conduta e diagnóstico</dt><dd>12 meses</dd></div><div class="pend"><dt>Sem aviso próprio de revisão</dt><dd>{sem} de {len(ps)}</dd></div></dl>
<ul><li>O prazo conta da data em que um médico revisou a página, com nome e fonte.</li><li>Diretriz nova ou erro relatado encerra a validade na hora.</li><li>A IA não pode registrar a revisão.</li></ul>
<p class="nota">Os prazos são uma proposta do projeto, sem norma que os fixe. O inventário procurou termos clínicos e avisos no arquivo de cada página em português, em 01/01/2027. Páginas menores podem ter ficado de fora.</p></section>
<section class="sec" id="fila"><h2>🩺 Fila de revisão</h2><p>Vêm primeiro as páginas com dose e sem aviso, porque um erro ali chega mais rápido ao paciente.</p>
<div class="rolo"><table class="fila empilha"><thead><tr><th scope="col">Nº</th><th scope="col">Página</th><th scope="col">Tipo</th><th scope="col">Aviso próprio</th><th scope="col">Validade</th></tr></thead><tbody>{lin}</tbody></table></div></section>
<section class="sec" id="como"><h2>✍️ Como registrar uma revisão</h2><ol><li>Abra a página e confira cada dose, unidade, critério e fonte.</li><li>Anote a data, seu nome, o CRM e a diretriz usada.</li><li>Peça a atualização do registro em um pull request: <a href="https://github.com/aldenirfilho/aldenirmed89/blob/main/data/validade-clinica.json">páginas do AldenirMed</a> ou <a href="../validade.json">páginas do Realmetaverso</a>.</li></ol><p>A tabela lê os dois registros e muda sozinha quando o prazo vence.</p></section>''', ('salas',))


# ------------------------------------------------------------------ saída
SALAS = {'antigolpe': antigolpe, 'regras': regras, 'legado': legado, 'conselho': conselho, 'observatorio': observatorio, 'treino': treino,
         'ameacas': ameacas, 'laboratorio': laboratorio, 'conferencia': conferencia, 'validade': validade}


def ingles():
    legenda = ''
    for k, (rom, emo, chave, _p, nome) in enumerate(base.BALUARTES):
        itens = ''.join(f'<li><a href="#{base.cod(i).lower()}"><span class="cod">{i}</span>{e(a[4][0])}</a></li>' for i, a in enumerate(base.AMEACAS, 1) if a[0] == k)
        legenda += f'<div><h3><a href="#{chave}">{rom} · {emo} {e(nome)}</a></h3><ul>{itens}</ul></div>'
    nomes = {'antigolpe': ('Anti-scam', 'ICU phone scams, a pause checklist and where to get help.'), 'regras': ('Rules', 'Fifteen articles, each with a way to check it.'),
             'legado': ('Legacy', 'Six places for copies and the letter to 2127.'), 'conselho': ('AI council', 'Five steps, ten reviewers and one human decision.'),
             'observatorio': ('Observatory', 'Eight official sources and where to report.'), 'treino': ('Training', 'Six situations, eight messages and a 55-minute session.'),
             'ameacas': ('Threats', 'Fifteen threats and a social atlas.'), 'laboratorio': ('Laboratory', 'Seven exercises on misleading signals.'),
             'conferencia': ('Documents', 'Practice checking public spending.'), 'validade': ('Clinical expiry', 'The medical review queue.')}
    salas = ''.join(f'<li><a href="../../egide/{s}/" hreflang="pt-BR">{m} {nomes[s][0]}</a><p>{nomes[s][1]}</p></li>' for s, m, _n in BALUARTES + OFICINAS)
    return (parte('en.html').replace('@@CSP@@', csp()).replace('@@MAPA@@', base.mapa(en)).replace('@@LEGENDA@@', legenda).replace('@@PRINCIPIOS@@', principios(en))
            .replace('@@FICHAS@@', fichas(en, '#{}'.format)).replace('@@SALAS@@', salas) + '\n')


def arquivos():
    saida = {'egide/index.html': entrada(), 'en/egide/index.html': ingles(), 'egide/ameacas.json': base.matriz(), 'egide/manifesto-sha256.txt': base.manifesto()}
    saida.update({f'egide/{s}/index.html': f() for s, f in SALAS.items()})
    return saida


if __name__ == '__main__':
    for nome, texto in arquivos().items():
        destino = RAIZ / nome
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(texto, encoding='utf-8')
        print('✓', nome)
