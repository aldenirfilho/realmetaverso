"""Gera as duas edições de LIBERTAS 360X. Rodar na raiz após gerar o Dignitas."""
import re
from pathlib import Path

SECOES = [
    ('axioma', 'O axioma', 'The axiom'),
    ('corolarios', 'Os sete corolários', 'Seven corollaries'),
    ('simulador', 'Simulador de quitação', 'Debt payoff simulator'),
    ('pilares', 'Os oito pilares', 'Eight pillars'),
    ('fontes', 'Fontes e autoria', 'Sources and authorship'),
]
AXIOMA = (
    'Nenhuma geração deveria comprometer irresponsavelmente o fruto do trabalho das gerações futuras. Toda dívida pública deve possuir finalidade legítima, transparência, capacidade sustentável de pagamento e compromisso com a dignidade humana.',
    'No generation should recklessly put the fruits of future generations’ labor at risk. All public debt should serve a legitimate purpose, be transparent, remain affordable to repay and reflect a commitment to human dignity.',
)
COROLARIOS = [
    ('O dinheiro deve servir à humanidade.', 'Money should serve humanity.'),
    ('O crédito deve favorecer o desenvolvimento humano.', 'Credit should foster human development.'),
    ('Os juros devem preservar o equilíbrio entre credores e devedores.', 'Interest should preserve a fair balance between creditors and borrowers.'),
    ('A responsabilidade fiscal deve proteger os mais vulneráveis.', 'Fiscal responsibility should protect the most vulnerable.'),
    ('O endividamento deve possuir finalidade pública demonstrável.', 'Borrowing should have a demonstrable public purpose.'),
    ('A prosperidade de uma geração deve preservar as oportunidades das seguintes.', 'One generation’s prosperity should preserve opportunities for those that follow.'),
    ('A riqueza de uma nação deve ser avaliada também pela qualidade de vida de seu povo.', 'A nation’s wealth should also be measured by its people’s quality of life.'),
]
PILARES = [
    ('Transparência', 'Publicar quem detém os títulos por categoria, quanto custam os juros e quando as dívidas vencem.',
     'Transparency', 'Publish bond holdings by category, interest costs and repayment dates.'),
    ('Responsabilidade', 'Antes de tomar um empréstimo, identificar quem se beneficia, o custo total e de onde virá o pagamento.',
     'Responsibility', 'Before borrowing, identify the beneficiaries, the full cost and the source of repayment.'),
    ('Justiça financeira', 'Buscar juros e prazos sustentáveis, respeitando os contratos e a poupança das famílias.',
     'Financial fairness', 'Seek sustainable interest rates and maturities while honoring contracts and protecting household savings.'),
    ('Dignidade humana', 'Medir como cada decisão afeta o acesso à saúde, à alimentação e à educação.',
     'Human dignity', 'Measure how each decision affects access to health care, food and education.'),
    ('Soberania produtiva', 'Avaliar os investimentos pelo emprego, pela qualificação e pela capacidade de produzir no país.',
     'Productive sovereignty', 'Evaluate investments by the jobs, skills and domestic production capacity they create.'),
    ('Amortização', 'Definir metas graduais de redução da dívida e divulgar os resultados e desvios anualmente.',
     'Repayment', 'Set gradual debt reduction targets and report results and deviations every year.'),
    ('Solidariedade internacional', 'Negociar alívio da dívida quando o pagamento colocar serviços essenciais em risco.',
     'International solidarity', 'Negotiate debt relief when payments put essential services at risk.'),
    ('Proteção das gerações futuras', 'Formar reservas para emergências e publicar os compromissos que ficarão para as próximas gerações.',
     'Protecting future generations', 'Build emergency reserves and disclose commitments that future generations will inherit.'),
]
CAMPOS = [
    ('divida', 'Dívida inicial em % do PIB', 'Initial debt as a share of GDP', 1, 200, 0.1, 83.6),
    ('juros', 'Juro real médio ao ano', 'Average annual real interest rate', 0, 10, 0.1, 5),
    ('crescimento', 'Crescimento real anual', 'Annual real GDP growth', -1, 6, 0.1, 2),
    ('saldo', 'Saldo primário em % do PIB', 'Primary balance as a share of GDP', -5, 15, 0.01, 3),
    ('prazo', 'Prazo para quitar', 'Repayment period', 5, 50, 1, 30),
]


def pagina(en):
    def t(pt, eng):
        return eng if en else pt

    def pct(n, casas=2):
        numero = f'{n:.{casas}f}'
        return t(numero.replace('.', ','), numero) + '%'

    def secao(chave, conteudo, nome=None):
        return f'<section class="sec" id="{chave}"><h2>{nome or nomes[chave]}</h2>\n{conteudo}\n</section>\n'

    # Reaproveitar a navegação, o brasão, os tipos locais e os controles de leitura.
    pasta = t('', 'en/')
    raiz = t('../', '../../')
    base = Path(pasta + 'dignitas-360x/index.html').read_text(encoding='utf-8')
    cabeca = base.split('.vozes{', 1)[0].replace('dignitas-360x/', 'libertas-360x/')
    assert '</head>' not in cabeca
    titulo = t('LIBERTAS 360X · Dívida pública e gerações futuras', 'LIBERTAS 360X · Public debt and future generations') + ' · Realmetaverso'
    descricao = t('Leia o Axioma da Liberdade Financeira das Nações e os sete corolários. Simule o saldo necessário para reduzir e quitar a dívida pública.',
                  'Read the Axiom of Financial Freedom for Nations and its seven corollaries. Simulate the balance required to reduce and repay public debt.')
    cabeca = re.sub('<title>.*?</title>', f'<title>{titulo}</title>', cabeca, count=1)
    for prop, valor in [('description', descricao), ('og:title', titulo), ('og:description', descricao)]:
        cabeca = re.sub(f'(<meta (?:name|property)="{prop}" content=")[^"]*', lambda m: m[1] + valor, cabeca, count=1)
    cabeca += f'</style><link rel="stylesheet" href="{raiz}libertas-360x/libertas.css"></head>'
    topo = base.split('</head>', 1)[1].split('<header', 1)[0].replace('dignitas-360x/', 'libertas-360x/').replace('Dignitas 360X', 'LIBERTAS 360X')
    brasao = re.search(r'<div class="brasao">(<svg.*?</svg>)', base, re.S)[1]
    script = base[base.rfind('<script>\n(function'):]
    assert script.startswith('<script>') and 'b-pele' in script
    nomes = {chave: t(pt, eng) for chave, pt, eng in SECOES}
    indice = ''.join(f'<a href="#{k}"><span class="n" aria-hidden="true">{i:02}</span>{nome}</a>' for i, (k, nome) in enumerate(nomes.items(), 1))
    sumario = t('Índice', 'Contents')
    cabeca += topo + f'''<header class="capa" id="inicio">
<div class="emblema"><div class="brasao">{brasao}</div></div>
<div><p class="edicao">{t("Realmetaverso · 31 de dezembro de 2026", "Realmetaverso · December 31, 2026")}</p>
<h1>LIBERTAS 360X</h1>
<p class="ato">{t("Programa de Emancipação Financeira das Nações", "Program for the Financial Independence of Nations")}</p>
<p class="ementa">{t("Como reduzir a dívida pública sem comprometer a saúde, a educação e as oportunidades de quem vem depois?", "How can we reduce public debt while protecting health care, education and opportunities for future generations?")}</p>
<div class="acoes"><a class="btn forte" href="#simulador">{t("Simular a quitação", "Simulate repayment")}</a>
<a class="btn" href="#axioma">{t("Ler o axioma", "Read the axiom")}</a><a class="btn" href="#corolarios">{nomes["corolarios"]}</a></div>
</div></header>
<div class="corpo"><aside class="indice"><details id="indice" open><summary>{sumario}</summary><nav aria-label="{sumario}">{indice}</nav></details></aside>
<main id="conteudo">
'''
    corpo = secao('axioma', f'<blockquote class="palavra"><p>{t(*AXIOMA)}</p></blockquote>',
                  t('Axioma da Liberdade Financeira das Nações', 'Axiom of Financial Freedom for Nations'))
    corpo += secao('corolarios', '<ol>\n' + '\n'.join(f'<li>{t(*par)}</li>' for par in COROLARIOS) + '\n</ol>')
    campos = []
    for chave, pt, eng, minimo, maximo, passo, v in CAMPOS:
        escrito = str(v) + t(' anos', ' years') if chave == 'prazo' else pct(v, 2 if chave == 'saldo' else 1)
        campos.append(f'<label for="{chave}">{t(pt, eng)}<output id="v-{chave}" for="{chave}">{escrito}</output>'
                      f'<input type="range" id="{chave}" min="{minimo}" max="{maximo}" step="{passo}" value="{v}"></label>')
    tabela = ''.join(f'<tr><td>{a} {t("anos","years")}</td><td id="p{a}">{pct(v)}</td></tr>' for a, v in [(10,9.77),(20,5.59),(30,4.23),(50,3.21)])
    corpo += secao('simulador', f'''
<p>{t("A dívida bruta do governo geral brasileiro atingiu <b>83,6% do Produto Interno Bruto (PIB)</b> em novembro de 2026. Esse é o ponto de partida. Você pode alterá-lo para testar outros cenários.", "Brazil’s general government gross debt stood at <b>83.6% of gross domestic product (GDP)</b> in November 2026. Use this starting value or adjust it to explore other scenarios.")} <a href="#fontes">{t("Ver fontes", "Sources")}</a></p>
<p>{t("O <b>saldo primário</b> é a diferença entre receitas e despesas antes dos juros. Um valor positivo é superávit. Um valor negativo é déficit. Juro real e crescimento real já descontam a inflação.", "The <b>primary balance</b> is revenue minus expenditure before interest. A positive balance is a surplus and a negative one is a deficit. Real interest and growth rates are adjusted for inflation.")}</p>
<div class="interativo">
<div class="controles">{''.join(campos)}</div>
<div class="acoes"><button class="btn" type="button" id="alternativo">{t("Juro de 4% e crescimento de 3%", "4% interest and 3% growth")}</button>
<button class="btn" type="button" id="neutro">{t("Saldo zero", "Zero balance")}</button>
<button class="btn" type="button" id="restaurar">{t("Restaurar exemplo", "Reset example")}</button></div></div>
<noscript><p>{t("Ative o JavaScript para simular outras hipóteses.", "Enable JavaScript to explore other scenarios.")}</p></noscript>
<p class="nota">{t("O exemplo inicial usa juro real de 5%, crescimento real de 2% e superávit de 3% do PIB ao ano por 30 anos. Os resultados abaixo são percentuais do PIB.", "The initial example uses 5% real interest, 2% real growth and an annual surplus of 3% of GDP for 30 years. Results are shown as percentages of GDP.")}</p>
<div aria-live="polite" aria-atomic="true">
<div class="resumo">
<div><span>{t("Saldo anual para estabilizar", "Annual balance to stabilize")}</span><strong id="estavel">{pct(2.46)}</strong></div>
<div><span>{t("Saldo anual para quitar", "Annual balance to repay")}</span><strong id="meta">{pct(4.23)}</strong></div>
<div><span id="ao-fim">{t("Dívida no ano 30", "Debt in year 30")}</span><strong id="final">{pct(58.10)}</strong></div>
</div><p id="leitura">{t("A dívida cai 25,50 pontos percentuais do PIB no período.", "Debt falls by 25.50 percentage points of GDP over the period.")}</p></div>
<div class="interativo">
<div class="acoes"><button type="button" class="btn forte" id="aplicar">{t("Usar 4,24% para quitar", "Apply 4.24% to repay")}</button></div>
<p class="nota">{t("A meta exibida é aproximada. O botão usa o menor saldo em centésimos que permite quitar dentro do prazo. Por isso, no exemplo, uma meta de 4,23284…% aparece como 4,23% e o botão aplica 4,24%.", "The displayed target is rounded. The button applies the smallest balance in hundredths that pays off the debt on time. In the example, a target of 4.23284…% displays as 4.23% and the button applies 4.24%.")}</p>
<figure><figcaption>{t("Dívida em % do PIB ao longo dos anos", "Debt as a percentage of GDP over time in years")}</figcaption>
<svg id="curvas" role="img" aria-label="{t("Trajetórias da dívida", "Debt paths")}"></svg>
<div class="legenda"><span>{t("Saldo escolhido", "Selected balance")}</span><span>{t("Meta exata de quitação", "Exact payoff target")}</span></div></figure>
<details><summary>{t("Conferir ano a ano", "View each year")}</summary>
<table><caption>{t("Dívida em % do PIB", "Debt as a share of GDP")}</caption><thead><tr><th>{t("Ano","Year")}</th><th>{t("Saldo escolhido","Selected balance")}</th><th>{t("Meta exata","Exact target")}</th></tr></thead><tbody id="trajeto"></tbody></table></details>
</div>
<h3>{t("Quanto o prazo muda o esforço anual?", "How does the term affect the annual effort?")}</h3>
<table><thead><tr><th>{t("Prazo para quitar","Repayment term")}</th><th>{t("Superávit anual em % do PIB","Annual surplus as a share of GDP")}</th></tr></thead><tbody>{tabela}</tbody></table>
<p class="nota">{t("A tabela usa a dívida inicial, os juros e o crescimento selecionados. Cada linha calcula o superávit constante que quitaria a dívida naquele prazo.", "This table uses the selected initial debt, interest and growth rates. Each row gives the constant surplus required to repay the debt over that term.")}</p>
<details><summary>{t("Método e limites da simulação", "Method and limitations")}</summary>
<p>{t("A cada ano, multiplicamos a dívida em % do PIB por (1 + juro real) ÷ (1 + crescimento real) e subtraímos o saldo primário em pontos do PIB. No exemplo, o primeiro ano termina com 83,6 × 1,05 ÷ 1,02 − 3 = 83,06% do PIB.", "Each year, we multiply the debt ratio by (1 + real interest rate) ÷ (1 + real growth rate) and subtract the primary balance in GDP points. The first year in the example ends at 83.6 × 1.05 ÷ 1.02 − 3 = 83.06% of GDP.")}</p>
<p>{t("Estabilizar significa manter a proporção da dívida no PIB. Para a quitação, calculamos o saldo anual constante que leva a dívida a zero no último ano. A dívida para em zero e o modelo não acumula reservas depois disso.", "Stabilizing means keeping debt at a constant share of GDP. For repayment, we find the constant annual balance that brings debt to zero in the last year. The model stops at zero without building reserves afterward.")}</p>
<p>{t("Este exercício educativo usa taxas constantes. O juro real médio se refere ao estoque da dívida e já desconta a inflação. A Selic nominal não representa esse custo. O cálculo ignora variações cambiais, mudanças nos ativos, diferenças de cobertura fiscal e efeitos de cortes ou tributos sobre o crescimento. Os resultados não são metas ou previsões oficiais.", "This educational model uses constant rates. Real interest is the average inflation-adjusted cost on outstanding debt. The nominal Selic rate does not measure that cost. The model omits exchange rate effects, changes in assets, differences in fiscal coverage and the impact of taxes or cuts on growth. Results are neither official targets nor forecasts.")}</p>
</details>''')
    passos = '\n'.join(f'<li><b>{i:02} · {t(a,c)}</b>{t(b,d)}</li>' for i, (a,b,c,d) in enumerate(PILARES,1))
    corpo += secao('pilares', f'''<ul class="passos">{passos}</ul>
<div class="caixa t-ciano"><p>{t("Para avaliar uma proposta, compare o custo dos juros com a receita pública e acompanhe também o acesso à saúde, a permanência na escola e a geração de empregos. Quitar uma dívida significa pagar os credores. Cancelar títulos unilateralmente pode atingir a poupança de famílias e de fundos de aposentadoria.", "To evaluate a proposal, compare interest costs with public revenue and track access to health care, school retention and job creation. Repaying debt means honoring creditors’ claims. Unilaterally canceling bonds can hurt household savings and pension funds.")}</p></div>
<a href="../dignitas-360x/">{t("Conheça o DIGNITAS 360X e o simulador de salários", "Explore DIGNITAS 360X and the wage simulator")} →</a>''')
    corpo += secao('fontes', f'''<ul>
<li><a href="https://www.bcb.gov.br/content/estatisticas/hist_estatisticasfiscais/202612_Texto_de_estatisticas_fiscais.pdf#page=3">{t("Banco Central do Brasil · Estatísticas fiscais, 30/12/2026, seção 2, página 3 do PDF", "Central Bank of Brazil · Fiscal statistics, December 30, 2026, section 2, page 3 of the PDF (in Portuguese)")}</a></li>
<li><a href="https://www.tesourotransparente.gov.br/publicacoes/relatorio-de-projecoes-fiscais/2026/21">{t("Tesouro Nacional · Projeções fiscais do segundo semestre de 2026", "Brazilian National Treasury · Fiscal projections, second half of 2026 (in Portuguese)")}</a></li>
<li><a href="https://www.imf.org/en/blogs/articles/2021/12/01/blog-sovereign-domestic-debt-restructuring">{t("FMI · Efeitos da reestruturação das dívidas internas (em inglês)", "IMF · Sovereign domestic debt restructuring")}</a></li>
</ul>
<p class="nota">{t("Programa do Realmetaverso aprovado por Aldenir Rocha, com apoio do ChatGPT na elaboração do texto e do simulador. O axioma, os corolários e os pilares expressam os princípios do projeto. As fontes fundamentam os dados e o contexto econômico.", "Realmetaverso program approved by Aldenir Rocha. ChatGPT assisted with the text and simulator. The axiom, corollaries and pillars express the project’s principles. The sources support the data and economic context.")}</p>
<div class="acoes"><a class="btn" href="#inicio">{t("Voltar ao início", "Back to top")}</a><a class="btn" href="#simulador">{nomes["simulador"]}</a></div>''')
    return cabeca + corpo + f'''</main></div>
<footer class="rodape" id="creditos"><p><strong>Realmetaverso · LIBERTAS 360X</strong></p><p>{t("Em nome de Jesus Cristo, amém.", "In the name of Jesus Christ, amen.")}</p></footer>
<script defer src="{raiz}libertas-360x/simulador.js"></script>{script.rstrip()}
'''


if __name__ == '__main__':
    for ingles in (False, True):
        destino = Path('en' if ingles else '.') / 'libertas-360x' / 'index.html'
        destino.parent.mkdir(exist_ok=True, parents=True)
        destino.write_text(pagina(ingles), encoding='utf-8')
        print(destino)
