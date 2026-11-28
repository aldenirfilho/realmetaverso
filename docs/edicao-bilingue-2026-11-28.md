# Edição bilíngue e leitura — 28 de novembro de 2026

Esta atualização editorial e técnica atende ao pedido do autor: edição inglesa completa do conteúdo HTML publicado, leitura em pergaminho com OpenDyslexic e apresentação pública do projeto no GitHub. Não cria Diário Oficial, artigo, ato, ratificação, pontuação ou instituição.

## Conteúdo publicado

A edição portuguesa continua em `/realmetaverso/`; a inglesa fica em `/realmetaverso/en/`. As sete páginas correspondentes são o portal inicial, o Códice Vivo, a Concórdia, a Cidade-Origem, as Guildas, as Ordens e o Manifesto. A barra compartilhada permite trocar idioma mantendo capítulo e parâmetros, e controlar tema e fonte separadamente.

A tradução inclui os 19 livros, 116 artigos do Códice da Magia Branca e 21 artigos do Regimento do Tribunal, os 16 incisos, 60 axiomas, 45 artigos do Almanaque, 29 entradas de Diário (28 numeradas e uma Extra), 58 atos, 33 debates, glossário, contos, panorama, menus, busca, textos alternativos, fichas de 52 guildas e simulador. Identificadores de rotas, ordem do acervo, valores numéricos, datas e estados canônicos foram preservados.

Os PDFs vinculados continuam sendo os documentos originais em português e estão identificados como fontes. Os destinos externos (Notion, Drive e blog) mantêm seu próprio idioma e acesso. A Mesa das Mensagens inglesa contém um retrato traduzido de 28/11/2026: 31 cartões e cinco entradas recentes do diário. A edição portuguesa continua consultando o blog; a inglesa não promete tradução ou sincronização automática de novas mensagens.

## Leitura

- Papel em tom de pergaminho, texto escuro, contrastes próprios e controles responsivos.
- OpenDyslexic hospedada no próprio site, nos estilos regular, negrito, itálico e negrito itálico. Não depende da instalação no aparelho.
- Fonte obtida do repositório oficial `antijingoist/opendyslexic`; autoria de Abbie Gonzalez e licença SIL Open Font License 1.1 preservada em `assets/fonts/OpenDyslexic-OFL.txt`. Os arquivos baixados foram conferidos contra os hashes Git das fontes oficiais.
- Novos visitantes começam com pergaminho e OpenDyslexic ativados. Escolhas já salvas são respeitadas. `?reading=comfortable` ativa as duas preferências; cada controle pode ser desligado separadamente.
- Preferências e estante permanecem locais ao navegador. A fonte é uma opção de apresentação, sem alegação de benefício clínico individual.

## Organização dos arquivos e manutenção

O português é a referência do cânone. As traduções estruturadas ficam em `i18n/en/`; `part-*.json` e `stories.json` cobrem integralmente os objetos D, PZ e CT. Os dicionários `ui-*.json` contêm a interface do Códice e seus três módulos JavaScript. A impressão digital do bloco de dados português está em `i18n/en/source.json`.

Para reconstruir o Códice inglês:

```sh
python -m pip install -r scripts/requirements-i18n.txt
python scripts/build_english.py
```

A dependência esprima é usada somente na manutenção, para distinguir textos de código. O site publicado é estático e não chama serviço de tradução. O construtor falha se a estrutura ou a impressão digital do conteúdo português tiver mudado sem revisão das traduções. Revise primeiro o conteúdo; não altere o hash apenas para ignorar a proteção.

As seis páginas complementares inglesas são mantidas como HTML estático em `en/`, com seus mapas editoriais em `i18n/en/pages/`. O construtor aplica nelas somente a barra de leitura e os metadados de idioma; não refaz sua tradução. O runtime das guildas deve corresponder a `i18n/en/guilds-ui.js`, com dados em `guilds-data.json`: códigos internos de grau e selo ficam canônicos, e mapas separados fornecem os rótulos ingleses. Evite regenerar essas páginas com exportadores anteriores que reinserem JavaScript português.

O service worker `v4-bilingual-20261128` inclui páginas inglesas, controles e fontes na cópia local. O manifesto inglês aponta ao Códice inglês; ambos os idiomas continuam dentro do escopo `/realmetaverso/`. O sitemap enumera 14 páginas com referências recíprocas pt-BR/en/x-default.

## Divulgação no GitHub

`README.md` tornou-se uma apresentação bilíngue ilustrada, com acesso direto às duas edições, dados do acervo e convite para compartilhar, acompanhar e sugerir melhorias. A documentação completa está em `README.pt-BR.md` e `README.en.md`. O anúncio público tem texto em `docs/anuncio-bilingue-2026-11-28.md`, preparado para publicação nas Issues do próprio repositório.

## Verificações realizadas

- Comparação do bloco canônico português com o commit de origem: conteúdo idêntico.
- Estrutura D/PZ/CT, identificadores, contagens e metadados preservados; sintaxe dos scripts externos e inline verificada.
- Destinos locais das páginas e lista de arquivos do cache verificados; caminhos das imagens sociais, gradientes SVG e PDF do Manifesto corrigidos.
- Navegador: leitura de livros, busca inglesa por teclado, Mesa traduzida, Manifesto, troca de idioma e persistência de preferências.
- Largura móvel de 375 px úteis sem transbordamento horizontal no Códice; menu abre e navega ao panorama.
- Guildas: 52 registros, 2 Masters, 19 Journeymen e 31 Apprentices; filtros e fichas em inglês. Execução do runtime confirmou 3,265,399 XP totais e acréscimo de 10,000 XP ao simular um potencial, preservando o cálculo original.
- Nenhum erro do aplicativo apareceu no console nas interações verificadas.

A validação cobre os fluxos acima; não equivale a teste em todos os aparelhos ou a revisão factual de cada fonte externa citada no universo.
