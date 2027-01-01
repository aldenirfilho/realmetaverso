# ÉGIDE 360X

Em 01/01/2027 existiam duas versões, uma do GPT (PR nº 94) e uma do Claude (PR nº 91). O autor pediu a soma das duas. Esta é a única ÉGIDE do site.

| Sala | O que guarda |
|---|---|
| [Entrada](../egide/index.html) | mapa do forte, plano de 2027, fontes gerais |
| [I · Antigolpe](../egide/antigolpe/index.html) | cobrança falsa na UTI, o que fazer depois do golpe, ficha de pausa, conferência de endereço, canais |
| [II · Regras](../egide/regras/index.html) | quinze artigos com regra verificável, limites, Conselho de Ética |
| [III · Legado](../egide/legado/index.html) | Arca, ensaios de crise, marcos até 2127, carta da Cápsula |
| [IV · Conselho das IAs](../egide/conselho/index.html) | cinco etapas, dez revisores, seis modos de trabalhar |
| [V · Observatório](../egide/observatorio/index.html) | oito fontes oficiais, onde denunciar, dez regras de leitura |
| [Treino](../egide/treino/index.html) | seis situações, oito mensagens, oficina, cartão, vídeos |
| [Ameaças](../egide/ameacas/index.html) | quinze ameaças, dez princípios, atlas dos efeitos sociais |
| [Laboratório](../egide/laboratorio/index.html) | sete exercícios com séries artificiais |
| [Conferência](../egide/conferencia/index.html) | quatro exercícios com documentos públicos fictícios |
| [Validade clínica](../egide/validade/index.html) | fila de revisão médica das páginas clínicas |

As páginas saem de `python3 scripts/gerar_egide.py`, com dados em `scripts/egide_base.py` e trechos em `scripts/egide_partes/`. Não edite o HTML à mão. A [edição em inglês](../en/egide/index.html) cabe em uma página; as dez salas ficaram só em português.

## Observatório: limites

O observatório consulta quatro feeds RSS e quatro páginas fixas. O código descarta os textos após selecionar categorias. Armazena contagens, datas, origem por código e disponibilidade técnica. Os números descrevem o material visível em cada fonte na data da leitura. As listas têm extensões e frequências diferentes. Não somar como casos únicos. Um guia fixo pode permanecer inalterado após muitas leituras.

O serviço não recebe relatos de pessoas, não pesquisa investigados e não transmite dados individuais. Nenhuma ação policial, acusação ou envio de mensagem resulta de uma contagem. Em risco imediato, a proteção humana tem prioridade sobre qualquer exercício.

## Fontes e recortes

- Brasil • [Procon-SP](https://www.procon.sp.gov.br/feed/?s=golpe&post_type=post), [CERT.br](https://cert.br/rss/certbr-rss.xml) e [guia de viagem do governo federal](https://www.gov.br/mj/pt-br/assuntos/sua-protecao/trafico-de-pessoas/prevencao/vai-viajar-fique-atento-a-1).
- Exterior • [INCIBE](https://www.incibe.es/ciudadania/avisos/feed), [IC3](https://www.ic3.gov/PSA/rss), [Centro Antifraude do Canadá](https://antifraudcentre-centreantifraude.ca/scams-fraudes/job-emploi-eng.htm), [UNODC](https://www.unodc.org/southasia/en/frontpage/2026/September/south-asia_-trafficked-to-scam-an-emerging-threat.html) e [GOV.UK](https://www.gov.uk/report-suspicious-emails-websites-phishing).

Somente HTTPS, endereços fixos, sem redirecionamento, credenciais ou navegação de links contidos no material. Título normalizado e data iguais dentro do mesmo feed contam uma vez. A ordem das expressões privilegia sinais temáticos de exploração antes de fraude. Os guias têm tema editorial predefinido. Uma leitura válida sem correspondência retorna zero. Um erro preserva os valores anteriores e a data da última consulta válida.

## Execução

O [fluxo ÉGIDE](../.github/workflows/egide.yml) roda testes sem rede para o coletor em pull requests. Na versão integrada à main, uma alteração nos arquivos do fluxo ou o cron diário às 14h23 UTC inicia uma consulta. Há também execução manual. Apenas o JSON segue para o ramo dados-egide-360x. O código executado vem da main. O site mantém uma cópia datada e lê somente o JSON remoto de um endereço fixo. Uma consulta parcial registra aviso e falha no fluxo após salvar o estado. A página indica atraso após 36 horas sem rodada.

O horário é uma previsão. O [GitHub documenta possíveis atrasos e desativação após inatividade em repositórios públicos](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). Para pausar, desative somente o fluxo da ÉGIDE na aba Actions. Ao reativá-lo, rode manualmente e confira as datas no painel. Não há integração automática com os outros agendamentos do site.

## Dez agentes

Os perfis TOML em `.codex/agents/rmv_egide_*.toml` e na seção ÉGIDE do Conselho são instruções para revisão por solicitação. A integração conserva o nome dos dez perfis e acrescenta o endereço do painel ao roteiro. A execução periódica é feita por dez funções lógicas do programa Python, sem invocar provedores de IA. A página expõe o resultado de cada função e seu limite. O laboratório de sete cenários é autônomo e usa exclusivamente séries artificiais.

O cálculo operacional considera as falhas de acesso a fontes, com uma observação diária por fonte na primeira rodada UTC. Usa até 19 meses de totais, conta apenas meses encerrados e exige pelo menos 13 meses consecutivos, cada um com no mínimo 90% dos dias cobertos. Média inicial nula suspende o CUSUM. Sem totais positivos de falhas nos dois períodos, a composição fica indeterminada. A comparação de composição trata de falhas técnicas. Não há classificação de populações ou territórios.

## Conferência

Na raiz, execute `python3 -B scripts/teste_egide.py`, `python3 -B scripts/egide.py --validar` e `node scripts/conselho.mjs`. Para testar a consulta pública em ambiente de desenvolvimento use uma cópia de trabalho isolada. `python3 -B scripts/egide.py` substitui o boletim nessa cópia. Uma mudança de definição ou de fontes requer nova série técnica e revisão humana dos rótulos, dos testes e da documentação.

Desenvolvimento assistido por IA. Os materiais são educativos e a revisão final cabe às pessoas responsáveis.
