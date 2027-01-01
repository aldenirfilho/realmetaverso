# ÉGIDE 360X • Observatório de prevenção

A [página em português](../egide/index.html) reúne alertas institucionais sobre fraudes, cobranças falsas e exploração de pessoas. Inclui [oficina e atlas](../egide/oficina.html), [conferência documental](../egide/conferencia.html) e [laboratório de cenários fictícios](../egide/laboratorio.html). Os links em inglês informam o idioma do material.

## Limites

O observatório consulta quatro feeds RSS e nove páginas fixas. O código descarta os textos após selecionar categorias. Armazena contagens, datas, origem por código e disponibilidade técnica. Os números descrevem o material visível em cada fonte na data da leitura. As listas têm extensões e frequências diferentes. Não somar como casos únicos. Um guia fixo pode permanecer inalterado após muitas leituras.

O serviço não recebe relatos de pessoas, não pesquisa investigados e não transmite dados individuais. Nenhuma ação policial, acusação ou envio de mensagem resulta de uma contagem. Em risco imediato, a proteção humana tem prioridade sobre qualquer exercício.

## Fontes e recortes

- Brasil • [Procon-SP](https://www.procon.sp.gov.br/feed/?s=golpe&post_type=post), [CERT.br](https://cert.br/rss/certbr-rss.xml) e [guia de viagem do governo federal](https://www.gov.br/mj/pt-br/assuntos/sua-protecao/trafico-de-pessoas/prevencao/vai-viajar-fique-atento-a-1).
- Exterior • [INCIBE](https://www.incibe.es/ciudadania/avisos/feed), [IC3](https://www.ic3.gov/PSA/rss), [Centro Antifraude do Canadá](https://antifraudcentre-centreantifraude.ca/scams-fraudes/job-emploi-eng.htm), [UNODC](https://www.unodc.org/southasia/en/frontpage/2026/September/south-asia_-trafficked-to-scam-an-emerging-threat.html) e [GOV.UK](https://www.gov.uk/report-suspicious-emails-websites-phishing).

- [Argentina.gob.ar](https://www.argentina.gob.ar/seguridad/ciberdelito/recomendaciones-para-evitar-estafas-en-internet) · Argentina · Prevenção de golpes na internet.
- [ScamShield](https://www.scamshield.gov.sg/i-want-protection-from-scams/learn-to-recognise-scams/job-scams/) · Singapura · Golpes em ofertas de emprego.
- [Cybermalveillance.gouv.fr](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing) · França · Phishing e mensagens falsas.
- [Immigration New Zealand](https://www.immigration.govt.nz/contact-us/get-help-for-victims-of-migrant-exploitation/) · Nova Zelândia · Apoio a migrantes em situação de exploração.
- [Europol](https://www.europol.europa.eu/operations-services-and-innovation/public-awareness-and-prevention-guides/money-muling) · União Europeia · Prevenção do uso de contas de terceiros em golpes.

O guia da Nova Zelândia não tem data editorial verificável no conteúdo selecionado. A França pode servir variantes sem data. Uma data ausente permanece vazia. A data da resposta HTTP não substitui a data editorial.

Somente HTTPS, endereços fixos, sem redirecionamento, credenciais ou navegação de links contidos no material. Título normalizado e data iguais dentro do mesmo feed contam uma vez. A ordem das expressões privilegia sinais temáticos de exploração antes de fraude. Os guias têm tema editorial predefinido. Uma leitura válida sem correspondência retorna zero. Um erro preserva os valores anteriores e a data da última consulta válida.

## Execução

O [fluxo ÉGIDE](../.github/workflows/egide.yml) roda testes sem rede para o coletor em pull requests. Na versão integrada à main, uma alteração nos arquivos do fluxo ou o cron diário às 14h23 UTC inicia uma consulta. Há também execução manual. O JSON e os arquivos mensais em Markdown seguem para o ramo exclusivo `dados-egide-360x`. O código executado vem da main. O site mantém uma cópia datada e lê somente o JSON remoto de um endereço fixo. Uma consulta parcial registra aviso e falha no fluxo após salvar o estado. A página indica atraso após 36 horas sem rodada.

O horário é uma previsão. O [GitHub documenta possíveis atrasos e desativação após inatividade em repositórios públicos](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). Para pausar, desative somente o fluxo da ÉGIDE na aba Actions. Ao reativá-lo, rode manualmente e confira as datas no painel. Não há integração automática com os outros agendamentos do site.

## Dez perfis de IA

A [revisão diária](../egide/index.html#ia) ocorre depois da coleta das 14h23 UTC, às 11h23 de Fortaleza. O coletor calcula dez indicadores determinísticos. Em seguida o modelo lê, em dez contextos separados, as instruções dos perfis do Conselho em `.codex/agents/rmv_egide_*.toml` e uma [pergunta de revisão por perfil](../egide/perfis-ia.json). Cada perfil escolhe uma de três sugestões de prioridade. As escolhas não mudam contagens ou alertas, não atestam a acurácia das fontes e precisam de revisão humana.

O modelo recebe somente métricas produzidas pelo próprio observatório. Nenhuma mensagem, texto integral de notícia, URL extraída das fontes, relato, identificador individual ou chave de serviço é fornecido. Ele opera sem ferramentas e sem persistir conversas. Os perfis interativos do Conselho e o laboratório de cenários fictícios continuam disponíveis.

Usamos [Qwen2.5-1.5B-Instruct na versão GGUF Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/tree/91cad51170dc346986eccefdc2dd33a9da36ead9) com [llama.cpp b13895](https://github.com/ggml-org/llama.cpp/releases/tag/b13895) em CPU de um executor Linux padrão. O [preparo](../scripts/preparar_egide_ia.sh) confere as duas versões por SHA-256 a cada execução. A comunicação com o modelo é restrita ao próprio executor. A inferência roda em uma tarefa com permissão de leitura. Uma tarefa separada confere a rodada e só então grava os códigos aceitos no arquivo `egide/ia.json` do ramo de dados. Nenhuma resposta livre do modelo é exibida. O teste por disparo manual em uma branch de trabalho lê o boletim público sem alterar dados de produção.

O registro inclui a identificação da execução, a data do boletim, a data da revisão e um código de resposta ou erro por perfil. Cada dia UTC tem no máximo dez resultados na série. O histórico preserva até 36 meses de máscaras de sucesso por agente. Uma leitura posterior no mesmo dia substitui a anterior. A repetição de um boletim com as dez respostas válidas no histórico reutiliza o registro concluído. Uma tentativa parcial pode ser substituída por nova execução. Nunca se atribui aprovação a um perfil sem resposta.

A disponibilidade técnica e a pertinência de uma sugestão são conceitos diferentes. As dez inferências usam um modelo comum e têm limitações compartilhadas, incluindo sensibilidade à formulação e à posição das alternativas. O total de respostas válidas não é uma votação nem uma medida de concordância independente. A decisão final cabe à revisão humana.

## Histórico de disponibilidade

O [histórico](../egide/index.html#historico) usa os últimos 36 meses, incluindo o atual. Uma linha por dia UTC guarda o resultado da última tentativa de cada fonte. Repetir a consulta no dia atualiza essa linha. O boletim tem um campo com a ordem fixa das fontes. O valor 1 indica leitura válida, 0 indica falha e o traço indica uma fonte que ainda não integrava o painel. As lacunas entre datas permanecem sem observação. Uma consulta mal sucedida pode ter dados antigos no cartão, mas conta como falha no histórico. As falhas de tentativas intermediárias permanecem no histórico do Actions.

Na migração, o campo `initial` conserva a data, a máscara das oito fontes e os totais mensais da versão anterior. Somente o último dia comprovado pode ser detalhado por instituição. Se ocorrer nova leitura no mesmo dia, a matriz passa a exibir as 13 fontes. Os totais da série antiga não são repartidos artificialmente entre dias ou instituições.

O painel calcula duas frações. A cobertura de calendário divide os dias observados pelos dias esperados até o corte UTC, incluindo o dia da consulta. A disponibilidade divide as leituras válidas pelas tentativas registradas. Sem tentativas, a disponibilidade é desconhecida. A linha de base e o CUSUM técnico exigem 12 meses encerrados de referência e ao menos um posterior, sem lacunas de dias e com o mesmo conjunto de fontes. Mantêm até 18 meses completos. As falhas regionais também alimentam a comparação de composição. O CUSUM exige falhas na referência, e a composição exige falhas nos dois períodos. Os limiares são didáticos e sujeitos a revisão.

## Relatório científico mensal

O relatório considera separadamente as tentativas de leitura das fontes e a cobertura de IA. São dez respostas possíveis por rodada registrada. Um dia sem registro de IA permanece separado de uma tentativa com erro. O mês em curso é provisório. As exportações CSV permitem inspecionar cada perfil e os dois denominadores. O arquivo em Markdown inclui a soma por agente no fechamento, usando o histórico anterior à primeira coleta do mês novo.

O [relatório](../egide/index.html#relatorio) é uma análise descritiva, automatizada e sujeita a revisão humana. Oferece seleção de mês, CSV mensal, CSV diário por instituição, impressão e Markdown. A prévia identifica o mês em curso. O fechamento ocorre na primeira coleta gravada no mês UTC seguinte. O programa gera um relatório por mês encerrado da janela, mesmo após uma interrupção de vários dias. Um período totalmente vazio recebe a indicação de ausência de observações.

O fluxo publica arquivos novos em [egide/relatorios/AAAA-MM.md no ramo de dados](https://github.com/aldenirfilho/realmetaverso/tree/dados-egide-360x/egide). O diretório surge no primeiro fechamento. Arquivos já existentes são preservados. Para corrigir uma edição fechada, manter o original e propor uma retificação datada com explicação e nova revisão. A cópia local conserva os relatórios em sua própria pasta e tem horários e histórico independentes.

## Monitor de falhas

O [monitor remoto](../.github/workflows/monitor-egide.yml) opera em um fluxo separado e somente de leitura. Consulta a página, o estado do coletor, as execuções da main, o boletim e o registro diário dos dez perfis. Confere se a revisão corresponde ao mesmo boletim, se está atualizada e quais respostas faltaram. Uma execução ativa dispõe de até 45 minutos para concluir a revisão da nova coleta. Uma falha identificada na própria revisão é sinalizada sem aguardar o fim dessa janela. Roda às 03h47 e 15h47 UTC e pode ser acionado manualmente. Um push ou PR executa só os testes sem rede. Uma falha do monitor aparece como execução com erro e resumo na aba Actions. A visibilidade de notificações do GitHub segue as preferências do usuário.

O monitor local usa o mesmo código em agendamento independente do GitHub, com o Mac ligado e sessão aberta. O comando é `python3 -I -B scripts/monitor_egide.py --estado /caminho/estado.json --notificar` em um diretório de estado existente. Grava o estado local e solicita aviso do macOS apenas quando há uma falha nova, uma mudança nas falhas ou uma recuperação. O sistema pode silenciar notificações. O monitor aceita a versão anterior durante a transição. Os dois monitores compartilham o validador e dependem de acesso à internet.

Se houver alerta, conferir a data da última coleta e os códigos do monitor. Um atraso superior a 36 horas, um fluxo desativado, uma execução pendente por mais de 45 minutos, um conteúdo inválido ou uma leitura parcial merecem verificação. Uma falha de acesso local pode afetar apenas o ponto de observação. Confirmar pelo segundo monitor antes de concluir indisponibilidade geral. Para recuperar, corrigir a causa, executar o coletor manualmente na main e depois testar o monitor. Para pausar, usar o controle do fluxo correspondente no GitHub.

## Conferência

Os ensaios da IA usam Python 3.11 ou superior. Na raiz, execute `python3 -I -B scripts/teste_egide_ia.py`, `python3 -I -B scripts/teste_monitor_egide.py`, `python3 -B scripts/teste_egide.py`, `python3 -B scripts/egide.py --validar` e `node scripts/conselho.mjs`. Para testar a consulta pública em ambiente de desenvolvimento use uma cópia de trabalho isolada. `python3 -B scripts/egide.py` substitui o boletim nessa cópia. Uma mudança de definição ou de fontes requer nova série técnica e revisão humana dos rótulos, dos testes e da documentação.

Desenvolvimento assistido por IA. Os materiais são educativos e a revisão final cabe às pessoas responsáveis.
