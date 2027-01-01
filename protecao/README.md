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

### Consulta internacional e continental

O [fluxo de monitoramento](https://github.com/aldenirfilho/realmetaverso/actions/workflows/internacional.yml) roda às quartas-feiras às 13h17 UTC, quando mudam os arquivos relevantes na main ou sob demanda. Ele verifica a data editorial e a origem de nove fontes em oito países. O boletim brasileiro do Procon-SP continua independente.

- Espanha. O INCIBE publica alertas. Se o RSS não responder, a página oficial de avisos é a segunda via. O Banco de España mantém um guia de prevenção com verificação separada. A data de um nunca atualiza a do outro.
- Reino Unido. O coletor confere o guia do GOV.UK sobre golpes digitais.
- Estados Unidos, Canadá e Argentina. O painel continental confere três guias específicos sobre identidade, fraude digital e prevenção. A data da consulta pode ser posterior à edição de cada texto. Não há varredura de todos os casos desses países.
- África do Sul, Singapura e Austrália. O boletim global verifica as páginas do SAnews, da Cyber Security Agency e do governo de Nova Gales do Sul. O conteúdo local aparece primeiro. Consultar o boletim abre uma requisição sem credenciais para o JSON no GitHub.

O primeiro executor em macOS lê os JSON anteriores como dados. Na migração inicial, adiciona a referência do banco espanhol já verificada no código e inicia as novas edições das Américas e do painel global a partir das cópias versionadas. Nenhum código vem do ramo de dados. As consultas externas não recebem credenciais. Em caso de falha, o Ubuntu tenta novamente apenas as fontes pendentes. Em ramos de desenvolvimento, o disparo manual é somente para leitura e teste. O job de publicação roda exclusivamente na main. Ele verifica o esquema, a origem e as datas antes de atualizar os três JSON no ramo dados-internacionais-360x.

Uma leitura inválida mantém a edição anterior da respectiva fonte e registra a tentativa. Se só um canal espanhol falhar, o histórico sinaliza a falha por fonte e indica se houve cobertura pelo outro. Se algum país ficar sem nenhuma leitura válida no dia, o fluxo informa erro depois de guardar os avanços dos demais. O critério estrito de todas as fontes continua disponível em `--exigir-sucesso`. A saída da validação de um arquivo local mostra os dados ali registrados. Para consultar as fontes é preciso executar o comando sem `--validar`.

Reveja mensalmente o histórico, inclusive para detectar agendamentos inativos. Quando um portal alterar endereço, formato ou título, confira o novo conteúdo e atualize por PR as regras do coletor, as listas permitidas do painel, os testes, as datas e as duas edições estáticas. A página usa apenas texto e links validados e avisa após dez dias sem consulta válida. Não inclua denúncias, credenciais ou dados pessoais nos arquivos.

    python3 scripts/teste_internacional.py
    python3 scripts/internacional_360x.py --validar
    pytest -q tests/test_oficinas.py tests/test_defesa.py tests/test_protecao_global.py

## Escola de Autodefesa Digital

O SOS está disponível em [português](https://aldenirfilho.github.io/realmetaverso/protecao/defesa/#sos) e [inglês](https://aldenirfilho.github.io/realmetaverso/en/protecao/defesa/#sos). Serve de referência educativa para o Brasil. As instruções baixadas são iguais para todos. Nenhuma opção liga para serviços, registra uma denúncia ou envia dados.

A rede de confiança usa os papéis A e B com consentimento, possibilidade de recusa e impedimento por interesse. Não permite delegar acesso a contas. O simulador de engenharia social usa nove decisões em histórias fictícias com revisão por nível. O plano de sucessão distingue ausência temporária e falecimento, separa conservação e publicação e permite exportar uma ficha JSON sem nomes e um lembrete ICS para 90 dias. O arquivo de calendário requer importação voluntária. Nenhum recurso constitui designação jurídica, autorização de acesso ou transferência de direitos.

As três aulas adicionais em MP4 têm legendas em português e inglês, exercícios e transcrições. O cache inicial contém as páginas, capas, scripts e estilos. Baixe o MP4 antes de estudar sem internet. Cada exercício só mantém o progresso durante a sessão de página. As respostas e arquivos selecionados não são enviados ao servidor.


## Proteção global 360X

[Aplicativo em português](https://aldenirfilho.github.io/realmetaverso/protecao/global/) · [English](https://aldenirfilho.github.io/realmetaverso/en/protecao/global/)

O assistente sugere uma resposta conforme os sinais marcados. Quando há relato de perda ou exposição, o contato com o banco tem prioridade. O laboratório usa três histórias fictícias. A avaliação dá retorno após cada questão e permite imprimir um certificado livre a partir de quatro acertos em cinco. Não identifica o participante nem oferece habilitação profissional.

O cofre registra somente opções predefinidas e uma data de revisão. Não informe credenciais de contas. A frase exclusiva do arquivo fica sob a guarda de quem o criou. Para abrir a versão 1, o navegador usa Web Crypto com PBKDF2-SHA-256, 600 mil iterações e AES-256-GCM. Cada arquivo tem cabeçalho autenticado RMV360X1, sal aleatório de 16 bytes, vetor de inicialização aleatório de 12 bytes e dados cifrados com etiqueta de 128 bits. Não há cópia no servidor ou recuperação de frase. Use um aparelho confiável. Uma extensão ou aparelho comprometido pode ler o que está na tela. O exercício não substitui um gerenciador de senhas.

A instalação é opcional. Os dois manifestos usam o mesmo service worker da raiz e escopos próprios. Teste em HTTPS ou localhost. Confira o estado da cópia na aba de instalação antes e depois de instalar, recarregue em modo avião e abra a ficha com dados de teste. Teste também o SOS, o descarte de respostas ao trocar de ferramenta e o certificado. A atualização online do observatório exige conexão e ação do leitor. A edição disponível offline é a incluída na versão do aplicativo. A cópia local pode ser descartada pelo navegador.

## Proteção em comunidade

A [área em português](https://aldenirfilho.github.io/realmetaverso/protecao/global/comunidade/) e a [edição em inglês](https://aldenirfilho.github.io/realmetaverso/en/protecao/global/comunidade/) usam o manifesto e a verificação de cópia do aplicativo Proteção Global. O atalho de celular perdido abre o roteiro brasileiro. Marcar uma etapa não bloqueia contas, aparelhos ou linhas. A seleção de sistema muda a instrução específica e mantém as ações comuns.

O treino familiar propõe quatro cenas em dez minutos. O relógio opcional pausa ao sair da atividade e não força a troca de cena. A oficina de trinta minutos reserva três para acolher, sete por cena e seis para revisar sem identificar participantes. Os exercícios de doação e recebimento usam histórias fictícias. Não se deve enviar comprovantes, imagens, dados de contas ou pagamentos ao site.

A leitura simples oferece cinco roteiros com uma ação por tela. O áudio é opcional e só utiliza uma voz que o navegador identifica como local e compatível com o idioma da página. A locução utiliza somente o texto fixo da etapa escolhida. O áudio pode estar indisponível mesmo que haja suporte à leitura em voz alta no aparelho.

O conteúdo essencial faz parte da cópia offline. Para impressão sem rede, baixe antes o [kit em português](global/comunidade/kit-pt.pdf) ou [em inglês](global/comunidade/kit-en.pdf). Cada kit tem duas páginas, com roteiro de perda de celular e oficina. Os links de ajuda externa precisam de internet. Em revisões, atualize o texto nas duas línguas, as duas listas de impressão e a versão do service worker. Confira as orientações do Ministério da Justiça, da Anatel, dos fabricantes e do Banco Central antes de mudar os passos de resposta.

## Proteção no dia a dia 360X

As páginas [em português](global/cotidiano/) e [em inglês](../en/protecao/global/cotidiano/) usam os mesmos recursos locais. Os seis atalhos permitem treinar compras, entregas, proteção de mensagens, prevenção de falsas cobranças jurídicas no Brasil, ajustes de leitura e revisão em sete dias.

São 13 situações fictícias por idioma. As listas de WhatsApp e Telegram distinguem prevenção e recuperação. A consulta de uma inscrição na OAB não valida o remetente de uma cobrança. O site não acessa contas, identifica pessoas, autentica lojas ou processa pagamentos. As fontes oficiais ficam junto de cada atividade.

Use Tab, Shift + Tab, Enter e Espaço. Confira o foco após escolher uma opção e mudar de ferramenta. Teste o texto até 200%, o contraste e o espaçamento. As respostas e preferências ficam somente na página. Com scripts desativados, os roteiros, comentários e cartões continuam disponíveis. Baixe o PDF antes de desconectar.

A revisão oferece quatro situações novas. O arquivo .ics opcional usa a data local de hoje mais sete dias e sugere um alerta às 9h. A importação e o comportamento dos avisos dependem do calendário escolhido. Nenhum lembrete é enviado pelo site. Para conferir a integração execute `pytest -q tests/test_cotidiano.py` e `realmetaverso verificar`.
