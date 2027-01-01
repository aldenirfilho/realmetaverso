"""Gera as frentes da ÉGIDE 360X: oficina, cápsula, ética, validade clínica e roteiros.

Complementam protecao/oficinas/ (Antes de agir), sem repetir o que já está lá.

Rodar na raiz: python scripts/gerar_egide_frentes.py
As páginas são geradas. Edite os textos aqui, nunca no HTML.
"""

import html
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
BASE = 'https://aldenirfilho.github.io/realmetaverso/'
MED = 'https://aldenirfilho.github.io/aldenirmed89/'
AUTOR = 'ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X'
e = html.escape

FRENTES = [
    ('oficina', '🎓', 'Oficina em grupo'),
    ('capsula', '🏺', 'Arca e Cápsula 2127'),
    ('etica', '⚖️', 'Regras de ética e fontes'),
    ('validade', '⏳', 'Validade clínica'),
    ('serie', '🎬', 'Novos roteiros'),
]


def casca(slug, titulo, desc, abertura, corpo, script=True):
    url = f'{BASE}egide-360x/{slug}/'
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', 'name': titulo, 'description': desc, 'url': url,
                     'inLanguage': 'pt-BR', 'isAccessibleForFree': True, 'datePublished': '2027-01-01',
                     'author': {'@type': 'Person', 'name': 'Aldenir Rocha de Oliveira Filho'}, 'isPartOf': {'@id': BASE + '#website'}},
                    ensure_ascii=False)
    menu = ''.join(f'<a href="../{s}/"{" aria-current=page" if s == slug else ""}>{m} {n}</a>' for s, m, n in FRENTES)
    js = '<script src="../frentes.js" defer></script>\n' if script else ''
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{titulo} · ÉGIDE 360X</title>
<meta name="description" content="{desc}">
<meta name="author" content="{AUTOR}">
<meta name="theme-color" content="#0a0d16">
<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{titulo} · ÉGIDE 360X">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}egide-360x/mapa.webp">
<link rel="canonical" href="{url}">
<link rel="icon" href="../../assets/brasao-oraculo.svg" type="image/svg+xml">
<link rel="stylesheet" href="../egide.css">
<link rel="stylesheet" href="../frentes.css">
<script type="application/ld+json">{ld}</script>
{js}</head>
<body>
<a class="pular" href="#conteudo">Ir ao conteúdo</a>
<header class="topo"><a class="marca" href="../">ÉGIDE 360X</a>
<button class="btn" type="button" id="b-pele" aria-pressed="false">📜 Pergaminho</button>
<button class="btn" type="button" id="b-fonte" aria-pressed="false">🔤 Fonte de leitura</button></header>
<main id="conteudo">
<section class="abre"><h1>{titulo}</h1>{abertura}</section>
<nav class="menu" aria-label="Frentes da ÉGIDE">{menu}</nav>
{corpo}
</main>
<footer><p><strong>{AUTOR}</strong></p><p>Autor e idealizador: Aldenir Rocha. Redação e organização: Claude, com a Equipe 360X. Sobral, Ceará, 01/01/2027.</p><p>Grato desde já, em nome de Jesus Cristo, amém.</p></footer>
</body>
</html>
'''


# ---------------------------------------------------------------- oficina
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

AGENDA = [
    ('5 min', 'Chegada', 'Combine a regra da sala: ninguém conta quanto perdeu, e ninguém ri de quem caiu.'),
    ('10 min', 'Os seis gatilhos', 'Leia as seis frases desta página. O grupo diz qual sentimento cada uma provoca.'),
    ('15 min', 'Jogo das mensagens', 'Mostre uma mensagem por vez. Mão aberta é pausa; polegar é comum. Discuta cada resposta.'),
    ('10 min', 'Palavra combinada', 'Cada família escolhe uma palavra que não esteja em rede social. Ninguém diz a palavra em voz alta na sala.'),
    ('10 min', 'Ensaio do telefone', 'Em duplas, um pressiona e o outro repete: “Vou desligar e ligar para o número que eu já tenho.”'),
    ('5 min', 'Saída', 'Cada pessoa leva o cartão da família e marca com quem vai treinar em casa.'),
]


def oficina():
    gat = ''.join(f'<label class="gat"><input type="checkbox" name="g" value="{k}"><span><b>{n}</b>{e(x)}</span></label>' for k, n, x in GATILHOS)
    msgs = ''.join(f'<li data-certo="{c}"><p class="bolha">{e(m)}</p><div class="acoes js" hidden><button class="btn" type="button" data-r="pausa">✋ Pausar e conferir</button>'
                   f'<button class="btn" type="button" data-r="comum">👍 Parece comum</button></div><details><summary>Resposta comentada</summary>'
                   f'<p><b>{"Pausar e conferir." if c == "pausa" else "Parece comum."}</b> {e(x)}</p></details></li>' for m, c, x in MENSAGENS)
    ag = ''.join(f'<li><b>{t}</b><span><strong>{n}</strong> {e(x)}</span></li>' for t, n, x in AGENDA)
    return casca('oficina', 'Oficina Antigolpe para famílias',
                 'Oficina gratuita de 55 minutos contra golpes, com ficha de pausa e cartão da família. Para idosos, famílias e estudantes.',
                 '<p class="lema">Golpe não procura gente boba. Procura gente apressada, assustada ou com amor.</p>'
                 '<div class="acoes"><a class="btn forte" href="#pausa">Estou diante de um pedido agora</a><a class="btn" href="#oficina">Dar a oficina</a>'
                 '<a class="btn" href="Kit-Oficina-Antigolpe-360X.pdf" download>Baixar o kit em PDF</a></div>',
                 f'''<section class="sec" id="pausa"><h2>🧠 Ficha de pausa</h2><p>Complementa o <a href="../../protecao/oficinas/#escudo">treino do Escudo Cognitivo</a>. Marque o que você sentiu no pedido. Nada é enviado nem guardado.</p>
<form id="f-pausa"><div class="gatilhos">{gat}</div><label class="linha"><input type="checkbox" name="sai"> O pedido faz sair dinheiro, senha, código ou documento.</label></form>
<div class="caixa"><p id="r-pausa" role="status" aria-live="polite">Um gatilho: espere 10 minutos e confira. Três ou mais, ou pedido de segredo: espere até amanhã e converse com alguém.</p>
<p>Frase pronta: <q id="frase">Não decido por mensagem. Vou conferir e respondo depois.</q></p><button class="btn js" type="button" data-copia="frase" hidden>Copiar a frase</button></div>
<p><a href="../#socorro">Já paguei ou passei meus dados →</a></p></section>

<section class="sec" id="porque"><h2>🔬 Por que a pausa ajuda</h2>
<p>Em um experimento, emoções fortes, boas ou ruins, aumentaram a intenção de compra diante de anúncios enganosos em pessoas mais velhas. Esperar tira força desse impulso.</p>
<p>Em um ensaio com mais de 4.000 adultos nos Estados Unidos, o treino com exemplos aumentou a detecção de golpes sem reduzir a confiança em mensagens verdadeiras. O efeito caiu com o tempo e dependeu do meio treinado. Por isso a oficina usa exemplos, mistura mensagens comuns e deve ser repetida.</p>
<p class="nota">Os tempos de espera desta ficha são uma regra prática do projeto. Não foram testados em estudo.</p></section>

<section class="sec" id="oficina"><h2>🎓 Oficina de 55 minutos</h2><p>Serve para igreja, escola, posto de saúde, associação ou sala de casa. Precisa de uma pessoa para conduzir e de papel e caneta. Se houver tela, comece com um vídeo de <a href="../../protecao/oficinas/">Antes de agir</a>.</p>
<ol class="marcos agenda">{ag}</ol>
<h3 class="sub">Jogo das mensagens</h3><p>Todas são fictícias. Cinco pedem pausa e três são comuns.</p><p id="placar" role="status" aria-live="polite"></p><ol class="msgs">{msgs}</ol></section>

<section class="sec" id="cartao"><h2>🪪 Cartão da família</h2><p>Imprima, preencha à mão e deixe perto do telefone. Não fotografe o cartão preenchido.</p>
<div class="cartao"><h3>Antes de pagar</h3><ol><li>Desligo.</li><li>Ligo para o número que eu já tenho.</li><li>Peço a palavra combinada.</li><li>Falo com: <span class="traco"></span></li></ol>
<p>Telefone do meu banco, copiado do cartão: <span class="traco"></span></p><p>Combinamos a palavra em: <span class="traco curto"></span> Trocar em: <span class="traco curto"></span></p></div></section>

<section class="sec" id="fontes"><h2>📚 Fontes</h2><ul class="lista-fontes"><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6005691">Kircanski et al. · Emotional Arousal May Increase Susceptibility to Fraud</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9786522">Ensaio com mais de 4.000 adultos · treino por inoculação contra golpes</a></li>
<li><a href="https://cartilha.cert.br/fasciculos/golpes-evite-fraudes/fasciculo-golpes-evite-fraudes.pdf">CERT.br · Golpes: evite fraudes</a></li>
<li><a href="https://cartilha.cert.br/fasciculos/golpes-o-que-fazer/fasciculo-golpes-o-que-fazer.pdf">CERT.br · Golpes: caiu? Veja o que fazer</a></li></ul></section>''')


# -------------------------------------------------------------- fortaleza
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
    'Em 01/01/2027, sessões de IA diferentes construíram a mesma proteção duas vezes no mesmo dia. Nas duas, uma precisou cortar o que a outra já tinha feito.',
    'Oito páginas do Realmetaverso ainda citavam hospedagem temporária.',
    'O repositório não tinha licença. O leitor não sabia o que podia reutilizar.',
    'Nenhuma das páginas clínicas do primeiro inventário tinha data de revisão médica que pudéssemos confirmar.',
]


def pdfs():
    import subprocess
    nomes = subprocess.run(['git', 'ls-files', '*.pdf'], cwd=RAIZ, capture_output=True, text=True, check=True).stdout.split('\n')
    return [RAIZ / n for n in nomes if n and (RAIZ / n).is_file()]


def capsula(total, mb):
    en = ''.join(f'<div><h3>{t}</h3><p>{e(p)}</p><p class="nota">{e(s)}</p></div>' for t, p, s in ENSAIOS)
    ar = ''.join(f'<tr><th scope="row">{e(a)}</th><td>{e(b)}</td><td><span class="est {c}">{c}</span></td><td>{e(d)}</td></tr>' for a, b, c, d in ARCA)
    carta = ''.join(f'<p>{e(x)}</p>' for x in CARTA)
    return casca('capsula', 'Arca do Conhecimento e Cápsula 2127',
                 'Seis lugares para guardar o acervo 360X, três ensaios de crise e a carta para ser aberta em 2127.',
                 '<p class="lema">O que só existe em um lugar já está em risco.</p>'
                 '<div class="acoes"><a class="btn forte" href="#capsula">Ler a carta</a><a class="btn" href="#arca">Ver a Arca</a><a class="btn" href="../../protecao/oficinas/#fortaleza">Conferir minhas contas</a></div>',
                 f'''<section class="sec" id="arca"><h2>📚 Arca do Conhecimento</h2><p>A ideia é simples: nenhuma empresa, conta ou casa pode guardar a única cópia.</p>
<div class="rolo"><table><thead><tr><th scope="col">Lugar</th><th scope="col">O que guarda</th><th scope="col">Estado</th><th scope="col">Observação</th></tr></thead><tbody>{ar}</tbody></table></div>
<p>O <a href="arca-2027-01-01.txt">inventário de 01/01/2027</a> lista {total} PDFs do Realmetaverso, {mb} MB, com a impressão digital SHA-256 de cada um. Daqui a dez anos, quem tiver uma cópia pode provar que ela é igual.</p>
<p class="nota">O inventário é um retrato da data. Um PDF corrigido depois terá outro código. Para levar uma cópia pequena e treinar a restauração, use o <a href="../../protecao/oficinas/#arca">pacote da Arca</a>.</p>
<h3 class="sub">Três ensaios de crise</h3><div class="tres">{en}</div></section>

<section class="sec" id="capsula"><h2>🏺 Carta da Cápsula 2127</h2><p class="estado">Minuta escrita por Claude para o autor ler, mudar e assinar. Enquanto ele não assinar, não é palavra dele.</p>
<article class="carta">{carta}<p class="assina">Aldenir Rocha de Oliveira Filho <span>(assinatura pendente)</span></p></article>
<div class="duas"><div><h3>Erros que já conhecemos</h3><ul>{''.join(f'<li>{e(x)}</li>' for x in ERROS)}</ul></div>
<div><h3>Regras da cápsula</h3><ul><li>Vai com a carta: os dez princípios, a Constituição e esta lista de erros.</li><li>Não vai: dado de paciente, de família ou de processo.</li><li>A cada dez anos, um guardião confere se tudo ainda abre.</li><li>A abertura é em 1º de janeiro de 2127. Quem abrir decide o que vale continuar.</li></ul></div></div></section>''')


# ------------------------------------------------------------------ ética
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


def etica():
    imp = ''.join(f'<tr><th scope="row">{a}</th><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in IMPEDIMENTOS)
    flu = ''.join(f'<li><b>{a}</b><span>{e(b)}</span></li>' for a, b in FLUXO)
    cad = ''.join(f'<div><h3>{a}</h3><p>{e(b)}</p><p><span class="est criar">vaga aberta</span></p></div>' for a, b in CADEIRAS)
    obs = ''.join(f'<tr><th scope="row">{a}</th><td><a href="{u}" rel="noopener">{e(n)}</a></td><td>{x}</td></tr>' for a, n, u, x in OBSERVA)
    return casca('etica', 'Regras de ética e fontes oficiais',
                 'Quem se afasta, em que prazo sai o parecer e onde aprender ou denunciar golpes em cinco países.',
                 '<p class="lema">Quem ganha com a resposta não pode ser o único a responder.</p>'
                 '<div class="acoes"><a class="btn forte" href="../../protecao/oficinas/#etica">Preencher um parecer</a><a class="btn" href="#observatorio">Fontes por país</a><a class="btn" href="../../protecao/#constituicao">Constituição 2.0</a></div>',
                 f'''<section class="sec" id="conselho"><h2>⚖️ Conselho de Ética</h2><p class="estado">Ainda não existe conselho em funcionamento. Há regras e três vagas. Nenhum parecer foi emitido, e nenhuma IA pode ocupar uma cadeira.</p>
<div class="tres">{cad}</div>
<h3 class="sub">Quando alguém se afasta</h3><div class="rolo"><table><thead><tr><th scope="col">Vínculo</th><th scope="col">Situação</th><th scope="col">O que fazer</th></tr></thead><tbody>{imp}</tbody></table></div>
<h3 class="sub">Do alerta ao parecer</h3><ol class="marcos">{flu}</ol>
<p>A regra vale também para o autor. O parecer não o obriga, mas ele precisa publicá-lo.</p></section>

<section class="sec" id="observatorio"><h2>📡 Onde aprender e denunciar</h2><p>Fontes oficiais de cinco países e três redes. Os endereços foram reunidos em 01/01/2027. Os títulos mais novos ficam no <a href="../../protecao/oficinas/#internacional">boletim semanal</a>, que lê Procon-SP, INCIBE e GOV.UK.</p>
<div class="rolo"><table><thead><tr><th scope="col">Onde</th><th scope="col">Fonte</th><th scope="col">Serve para</th></tr></thead><tbody>{obs}</tbody></table></div>
<p>No Brasil, quem pagou por Pix fala primeiro com o banco. <a href="../#socorro">Passo a passo</a>.</p></section>''')


# --------------------------------------------------------------- validade
M = '01_Modulos_Clinicos/'
B = 'blog-plantao/'
# (caminho, título, tipo, aviso de revisão encontrado no arquivo)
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
<div class="rolo"><table class="fila"><thead><tr><th scope="col">Nº</th><th scope="col">Página</th><th scope="col">Tipo</th><th scope="col">Aviso próprio</th><th scope="col">Validade</th></tr></thead><tbody>{lin}</tbody></table></div></section>
<section class="sec" id="como"><h2>✍️ Como registrar uma revisão</h2><ol><li>Abra a página e confira cada dose, unidade, critério e fonte.</li><li>Anote a data, seu nome, o CRM e a diretriz usada.</li><li>Peça a atualização do registro em um pull request: <a href="https://github.com/aldenirfilho/aldenirmed89/blob/main/data/validade-clinica.json">páginas do AldenirMed</a> ou <a href="../validade.json">páginas do Realmetaverso</a>.</li></ol><p>A tabela lê os dois registros e muda sozinha quando o prazo vence.</p></section>''')


# ------------------------------------------------------------------ série
EPISODIOS = [('O prêmio que cobra',
  'prêmio verdadeiro não cobra taxa para sair',
  [('Confete e um baú dourado: “Você ganhou!”', 'Parabéns! Você ganhou um prêmio de um sorteio em que nunca entrou.'),
   ('O baú mostra um cadeado e a etiqueta “taxa”.', 'Falta só pagar a liberação. Curioso: o prêmio tem dinheiro, menos para se soltar.'),
   ('Depois da taxa aparece outra, e mais outra.', 'Quem paga a primeira taxa recebe a segunda.'),
   ('Três perguntas em pergaminho.', 'Eu me inscrevi? Quem organiza? Por que eu pago para receber?'),
   ('O baú fica vazio. Selo: “não pague para receber”.', 'Se precisa pagar para receber, o prêmio é você.')]),
 ('O Pix que voltou errado',
  'devolução se faz pela função do aplicativo, para a conta de origem',
  [('Notificação: “Você recebeu um Pix”.', 'Caiu um Pix na sua conta. Logo vem a mensagem: foi engano.'),
   ('Balão: “Devolve nesta outra chave?”', 'A pessoa é educada, tem pressa e manda outra chave.'),
   ('Dois caminhos: “origem” e “outra chave”.', 'Se você mandar para a outra chave, pode perder duas vezes.'),
   ('Extrato fictício com botão “devolver”.', 'Abra o extrato. Entrou mesmo? Use a devolução do aplicativo.'),
   ('Selo: “volta por onde veio”.', 'Dinheiro honesto volta pelo caminho por onde veio.')]),
 ('O rosto que não falou',
  'um vídeo não vale como prova fora do canal oficial',
  [('Silhueta sem rosto em um palco.', 'O vídeo mostra alguém em quem você confia. Ele recomenda um investimento.'),
   ('A boca da silhueta sai do compasso.', 'Às vezes a boca escapa. Às vezes o falso é perfeito.'),
   ('Lupa sobre o nome do canal.', 'Por isso não procure defeito no rosto. Procure o endereço.'),
   ('Página de conferência da ÉGIDE.', 'O vídeo está no canal oficial? A oferta está na página oficial?'),
   ('Selo: “rosto não é recibo”.', 'Rosto não é recibo.')]),
 ('Caí. E agora?',
  'agir rápido importa mais do que ter vergonha',
  [('Pessoa sentada, celular na mesa. Silêncio.', 'Aconteceu. A culpa é de quem mentiu.'),
   ('Relógio e botão “contestar Pix”.', 'Primeiro, o banco. Conteste o Pix no aplicativo, agora.'),
   ('Pasta guardando conversa e comprovante.', 'Segundo, guarde tudo. Não apague a conversa.'),
   ('Delegacia desenhada em bico de pena.', 'Terceiro, registre a ocorrência.'),
   ('Alguém senta ao lado.', 'Quarto, conte a alguém. O golpista conta com o seu silêncio.'),
   ('Selo: “ninguém recupera cobrando taxa”.', 'E desconfie de quem cobrar para recuperar o valor. É o mesmo golpe, de volta.')])]


def serie():
    eps = ''
    for i, (t, fio, cenas) in enumerate(EPISODIOS, 4):
        n = sum(len(f.split()) for _v, f in cenas)
        lin = ''.join(f'<tr><td>{e(v)}</td><td>{e(f)}</td></tr>' for v, f in cenas)
        eps += (f'<details class="ep" id="ep{i}"{" open" if i == 4 else ""}><summary><span class="cod">{i}</span> {t}</summary><p><b>Fio:</b> quem assistir sai sabendo que {fio}.</p>'
                f'<div class="rolo"><table><thead><tr><th scope="col">O que aparece</th><th scope="col">O que se fala</th></tr></thead><tbody>{lin}</tbody></table></div>'
                f'<p class="nota">{n} palavras, cerca de {round(n / 145 * 60 / 5) * 5 + 10} segundos com pausas.</p></details>')
    return casca('serie', 'Antes de agir · novos roteiros',
                 'Quatro roteiros para a continuação da série Antes de agir e um vídeo sem som sobre voz imitada, para salas e leitores surdos.',
                 '<p class="lema">A série já tem três vídeos narrados. Aqui estão os quatro próximos roteiros.</p>'
                 '<div class="acoes"><a class="btn forte" href="../../protecao/oficinas/">Assistir aos três vídeos</a><a class="btn" href="#roteiros">Ler os roteiros</a></div>',
                 f'''<section class="sec" id="piloto"><h2>🔇 Versão sem som · voz imitada</h2>
<video controls preload="metadata" playsinline poster="capa.webp" width="1280" height="720"><source src="Antes-de-agir-sem-som.mp4" type="video/mp4">Seu navegador não abre o vídeo.</video>
<p>Todo o texto está na tela, para recepções, salas de espera e pessoas surdas que leem português. Dura 49 segundos. Personagens são fictícios, e as imagens foram desenhadas em código por IA.</p></section>
<section class="sec" id="roteiros"><h2>📜 Episódios 4 a 7</h2><p>São propostas. Nenhum destes foi gravado, e a publicação depende da aprovação do autor.</p>{eps}</section>
<section class="sec" id="cuidados"><h2>🛡️ Cuidados da série</h2><ul><li>Nunca imitar a voz ou o rosto de pessoa real.</li><li>Nunca ensinar o passo a passo de quem aplica o golpe.</li><li>Não ridicularizar a vítima.</li><li>Avisar na tela quando a voz for sintética.</li></ul></section>''')


def arquivos():
    fs = pdfs_fixos()
    return {
        'egide-360x/oficina/index.html': oficina(),
        'egide-360x/capsula/index.html': capsula(*fs),
        'egide-360x/etica/index.html': etica(),
        'egide-360x/validade/index.html': validade(),
        'egide-360x/serie/index.html': serie(),
    }


def pdfs_fixos():
    """Total e tamanho lidos do inventário datado, que é um retrato e não muda."""
    linhas = (RAIZ / 'egide-360x/capsula/arca-2027-01-01.txt').read_text(encoding='utf-8').splitlines()
    corpo = [x for x in linhas if x and not x.startswith('#')]
    mb = next(x for x in linhas if x.startswith('# MB ')).split()[-1]
    return len(corpo), mb


def inventariar():
    import hashlib
    fs = sorted(pdfs())
    destino = RAIZ / 'egide-360x/capsula/arca-2027-01-01.txt'
    destino.parent.mkdir(parents=True, exist_ok=True)
    mb = round(sum(f.stat().st_size for f in fs) / 1e6)
    destino.write_text(f'# Arca do Conhecimento 360X · PDFs do Realmetaverso em 2027-01-01\n# {AUTOR}\n# MB {mb}\n' + ''.join(
        f'{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.relative_to(RAIZ).as_posix()}\n' for f in fs), encoding='utf-8')


if __name__ == '__main__':
    import sys
    if '--inventariar' in sys.argv:
        inventariar()
    if not (RAIZ / 'egide-360x/validade.json').exists():
        (RAIZ / 'egide-360x/validade.json').write_text(json.dumps(registro(), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for nome, texto in arquivos().items():
        (RAIZ / nome).parent.mkdir(parents=True, exist_ok=True)
        (RAIZ / nome).write_text(texto, encoding='utf-8')
        print('✓', nome)
