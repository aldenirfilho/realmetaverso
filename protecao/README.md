# Proteção 360X

Guia educativo em [português](https://aldenirfilho.github.io/realmetaverso/protecao/) e [inglês](https://aldenirfilho.github.io/realmetaverso/en/protecao/). A carta é uma proposta editorial. O mapa em SVG inline é um controle de navegação por âncoras, com alternativa na barra de seções. O guia, os avisos de contingência e a carta podem ser lidos sem JavaScript.

## Privacidade e limites

A triagem não solicita conversas, pagamentos ou contas. A comparação de endereços é deliberadamente restrita a caminhos simples na raiz oficial e não acessa o URL digitado. Uma correspondência não certifica identidade, destino ou veracidade.

Os dois pareceres são obtidos pelo leitor em modelos independentes. A página gera instruções e compara conclusões declaradas, sem chaves, chamadas a modelos, voto automático ou aprovação de publicações. A ata local pode conter a síntese escrita pelo leitor. Evite qualquer dado restrito. A impressão do guia omite os campos de texto.

O arquivo escolhido para SHA-256 é processado localmente, até 40 MB. O registro omite o nome do arquivo. O prazo de um século é uma meta de custódia, que exige verificação humana, cópias independentes e migrações recorrentes. Quando a ficha mudar, recalcule o resumo e atualize as duas páginas no mesmo PR.

## Atualizações

O fluxo observatorio.yml consulta o RSS de orientações do Procon-SP às terças-feiras às 12h37 UTC, no envio dos arquivos relevantes à main e sob demanda em Actions. Grava apenas protecao/avisos.json no ramo dados-observatorio-360x. O código executado vem do ramo principal e as requisições ao Procon-SP não levam credenciais do GitHub. Os títulos são selecionados por regras automáticas de tema e formato e permanecem na língua original.

O navegador carrega somente a edição pública de dados, sem credenciais, campos digitados ou referência de navegação, e só aceita títulos em texto simples e links diretos da origem permitida. Conserva a seleção da página diante de falha, retrocesso de data ou resposta inesperada. Um intervalo superior a dez dias sem leitura válida gera um aviso. As datas dos artigos podem ser mais antigas que a consulta. A lista não é um detector de fraude.

Verifique o [histórico do fluxo](https://github.com/aldenirfilho/realmetaverso/actions/workflows/observatorio.yml) mensalmente. [O agendamento do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) pode atrasar ou ser desativado após 60 dias de inatividade do repositório público. Em caso de falha persistente, confira a origem, os critérios e as permissões, corrija por PR e execute o fluxo manualmente. Para atualizar a versão inicial, sincronize o JSON, os links e a data nas duas edições por PR. Não copie conteúdo de denúncias.

## Testes

Rode na raiz com o ambiente de desenvolvimento do repositório.

    python3 scripts/teste_protecao.py
    python3 scripts/atualizar_protecao.py --validar
    pytest -q tests/test_protecao.py
    node --check protecao/app.js
    node scripts/conselho.mjs
    realmetaverso verificar

## Antes de agir

As oficinas em [português](https://aldenirfilho.github.io/realmetaverso/protecao/oficinas/) e [inglês](https://aldenirfilho.github.io/realmetaverso/en/protecao/oficinas/) compartilham três MP4, capas e legendas. O áudio e as legendas abertas são em português. A faixa inglesa é condensada. Os vídeos são solicitados ao reproduzir ou baixar e ficam fora da pré-carga do site.

A Fortaleza registra 12 marcações declaradas, sem conexão às contas. O Escudo usa cinco casos fictícios. O Conselho de Ética propõe revisão por pessoas diferentes. A coordenação entrega em privado o mesmo código e material, verifica autoria e independência por fora e recolhe os arquivos A e B. Um código não é uma assinatura. Um afastamento, dúvida ou divergência impede prosseguir para deliberação sem nova análise. O site não recebe pareceres nem conserva justificativas. As fichas JSON baixadas ficam sob a guarda de quem as salva.

A Arca contém uma seleção de materiais públicos em PDF e texto UTF-8. Confira o ZIP recuperado no próprio aparelho e guarde a referência SHA-256 separadamente. Para uma nova edição, revise os textos nas duas línguas, atualize as transcrições, a ficha e o manifesto SHA256SUMS.txt antes de recalcular o resumo do ZIP nas duas páginas. Mantenha cópias anteriores. A distribuição geográfica, restauração e sucessão dependem de responsáveis humanos.

### Consulta internacional

Às quartas-feiras às 13h17 UTC, na atualização dos arquivos do coletor na main ou por execução manual, internacional.yml lê o feed público do INCIBE e os metadados de um guia do GOV.UK. A atualização grava apenas protecao/internacional.json no ramo dados-internacionais-360x. Títulos e endereços passam por filtros antes da publicação e no navegador. Consulte o [histórico](https://github.com/aldenirfilho/realmetaverso/actions/workflows/internacional.yml) mensalmente, inclusive para detectar agendamentos inativos. Em caso de falha, a última seleção válida é preservada por país. A data da consulta pode ser muito mais recente que a publicação. Restaure a coleta após conferir as fontes e, por PR, atualize a cópia de contingência das duas páginas junto com o JSON.

    python3 scripts/teste_internacional.py
    python3 scripts/internacional_360x.py --validar
    pytest -q tests/test_oficinas.py
