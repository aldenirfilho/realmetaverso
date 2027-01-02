/* Realmetaverso · aplicativo · cópia para ler sem internet (service worker)
   ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X

   Onde mora: na raiz do site (…/realmetaverso/sw.js). Este arquivo é a fonte: desde a edição bilíngue de
   28/11 o site é mantido direto neste repositório.

   O que faz:
   - guarda neste aparelho as páginas principais do site, o código e as artes, para ler sem internet;
   - com internet, páginas e código vêm sempre do servidor; a cópia só entra se a rede falhar ou demorar;
   - imagens e fontes saem da cópia e se renovam por trás;
   - todas as fontes moram no próprio site (assets/fonts/): nenhuma chamada a servidor de fora;
   - "Guardar tudo" (botão do aplicativo) guarda de uma vez as páginas, as artes e os PDFs dos Diários Oficiais
     e do Manifesto e os PDFs da coleção Paradoxos, para ler sem internet. Sem esse pedido, um PDF só entra na cópia quando é aberto.

   O que não faz:
   - não toca em nada fora da pasta do site. O domínio aldenirfilho.github.io é dividido com outros
     sites e aplicativos do autor (o blog Mensagens que Importam, a Bíblia Sem Jaula 365): pedidos a
     eles passam direto, e as cópias deles não são lidas nem apagadas aqui. Este arquivo só apaga
     cópias cujo nome começa com "realmetaverso-";
   - não guarda pedaços de arquivo (respostas a pedidos com Range) nem respostas de erro: só entra na cópia
     resposta inteira e bem-sucedida (200).

   Para desligar o aplicativo em todos os aparelhos: publique no lugar deste o arquivo
   aplicativo/desligar/sw.js (o README do repositório do Códice explica). */
'use strict';

const VERSAO = 'v196-justica-monetaria';       // troque para obrigar todos os aparelhos a refazer a cópia
const PREFIXO = 'realmetaverso-';
const COPIA = PREFIXO + VERSAO;
const RAIZ = new URL('./', self.location).href;
const ESPERA = 3500;               // ms à espera do servidor antes de abrir a cópia, quando ela existe

/* As páginas principais e o código do Códice: os atalhos do aplicativo também funcionam sem rede. */
const ESSENCIAIS = [
  'protecao/global/cotidiano/', 'en/protecao/global/cotidiano/',
  'protecao/global/cotidiano/cotidiano.css', 'protecao/global/cotidiano/cotidiano.js',
  'protecao/global/cotidiano/cotidiano.webp',
  'protecao/global/comunidade/', 'en/protecao/global/comunidade/', 'protecao/global/offline.js',
  'protecao/global/comunidade/comunidade.css', 'protecao/global/comunidade/comunidade.js',
  'protecao/global/comunidade/praticas.js', 'protecao/global/comunidade/encontro.webp',
  'assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2', 'assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  'assets/fonts/cinzel-latin-700-normal.woff2', 'assets/brasao-oraculo.svg',
  'protecao/global/', 'en/protecao/global/', 'protecao/global/app.webmanifest', 'en/protecao/global/app.webmanifest',
  'protecao/global/global.css', 'protecao/global/global.js', 'protecao/global/cofre.js', 'protecao/global/treino.js',
  'protecao/global/escudo-192.webp', 'protecao/global/escudo-512.webp', 'protecao/global/rede.webp', 'protecao/global.json',
  'protecao/defesa/', 'en/protecao/defesa/', 'protecao/defesa/defesa.css', 'protecao/defesa/defesa.js', 'protecao/defesa/simulador.js', 'protecao/americas.json', 'protecao/defesa/media/04.webp', 'protecao/defesa/media/05.webp', 'protecao/defesa/media/06.webp',
  'egide/', 'egide/oficina.html', 'egide/conferencia.html', 'egide/laboratorio.html', 'egide/boletim.json', 'egide/series.css', 'egide/series.js', 'egide/ia.js', 'egide/perfis-ia.json', 'agentes/dados/egide.json',
  'empresas-universitarias-360x/', 'empresas-universitarias-360x/mente-e-corpo.html', 'empresas-universitarias-360x/simulador.html', 'empresas-universitarias-360x/brasil/', 'empresas-universitarias-360x/mapa-do-aluno/', 'empresas-universitarias-360x/salas.css',
  'guia-301/', 'en/guia-301/', 'guia-301/plugin.js', 'guia-301/aulas/01.webp', 'guia-301/aulas/02.webp', 'guia-301/aulas/03.webp',
  'guia-301/aulas/en/01.webp', 'guia-301/aulas/en/02.webp', 'guia-301/aulas/en/03.webp',
  'guia-301/aulas/fr/01.webp', 'guia-301/aulas/fr/02.webp', 'guia-301/aulas/fr/03.webp',
  'guia-301/aulas/de/01.webp', 'guia-301/aulas/de/02.webp', 'guia-301/aulas/de/03.webp',
  'guia-301/aulas/ru/01.webp', 'guia-301/aulas/ru/02.webp', 'guia-301/aulas/ru/03.webp',
  'protecao/oficinas/', 'en/protecao/oficinas/', 'protecao/oficinas/oficinas.css', 'protecao/oficinas/oficinas.js', 'protecao/oficinas/painel.js', 'protecao/oficinas/player.js', 'protecao/internacional.json', 'protecao/oficinas/media/01.webp', 'protecao/oficinas/media/02.webp', 'protecao/oficinas/media/03.webp',
  'protecao/', 'en/protecao/', 'protecao/estilo.css', 'protecao/app.js', 'protecao/avisos.json',
  'nexus-360x/identidade/', 'en/nexus-360x/identidade/', 'assets/nexus-360x/identidade.css', 'assets/nexus-360x/nexus-360x-logo.svg', 'assets/nexus-360x/nexus-360x-horizontal.svg', 'assets/nexus-360x/nexus-360x-icone.svg', 'assets/nexus-360x/nexus-360x-monocromatico.svg', 'assets/nexus-360x/nexus-360x-fundo-escuro.svg', 'assets/nexus-360x/nexus-360x-horizontal-escuro.svg', 'assets/nexus-360x/nexus-360x-icone-escuro.svg', 'assets/nexus-360x/nexus-360x-3d.webp', 'assets/nexus-360x/nexus-360x-original.webp', 'assets/nexus-360x/manual-identidade-nexus-360x.md',
  'retidao-360x/', 'en/retidao-360x/', 'retidao-360x/manual.html', 'retidao-360x/style.css', 'retidao-360x/calculadoras.js', 'retidao-360x/painel.js',
  'mente-360x/', 'en/mente-360x/', 'mente-360x/mente.css', 'mente-360x/mente.js',
  'vigia-dark-360x/', 'en/vigia-dark-360x/', 'vigia-dark-360x/vigia.css', 'vigia-dark-360x/vigia.js', 'vigia-dark-360x/boletins.js',
  'vigia-dark-360x/edicoes/indice.json', 'vigia-dark-360x/edicoes/2027-01-01.json',
  'wiki/', 'en/wiki/', 'wiki/wiki.css', 'wiki/wiki.js',
  'farol-360x/', 'en/farol-360x/', 'farol-360x/farol.css', 'farol-360x/farol.js', 'farol-360x/dados/auditoria.json',
  'ar/', 'ar/axiomas/', 'ar/comece/', 'ar/ecossistema/', 'ar/gratuidade/', 'ar/radar/',
  'resgate-360x/', 'en/resgate-360x/',
  'ecossistema/', 'en/ecossistema/', 'ecossistema/diretorio.css',
  'radar-360x/acervo/',
  'radar-360x/acervo/acervo.css',
  'radar-360x/acervo/acervo.js',
  'radar-360x/acervo/axiomas.json',
  'zh/', 'zh/global-360x/', 'zh/comece/', 'zh/honra-acima-do-poder/',
  'global-360x/', 'en/global-360x/', 'global-360x/global.css', 'en/cinema-360x/', 'en/cinema-360x/dados.js', 'en/cinema-360x/pautas.js', 'en/cinema-360x/estudio.js', 'en/cinema-360x/radar.js', 'en/atlas-das-profecias/', 'en/estudo/',
  'vinculos-360x/', 'en/vinculos-360x/',
  'radar-360x/',
  'radar-360x/buscas/',
  'radar-360x/pautas/',
  'radar-360x/arquivo/',
  'radar-360x/metodo/',
  'radar-360x/edicoes/2026-12-31.json',
  'radar-360x/edicoes/indice.json',
  'radar-360x/chamada.js',
  'radar-360x/jornal.css',
  'radar-360x/pautas/pautas.css',
  'radar-360x/pautas/pautas.js',
  'radar-360x/radar.js',
  'cinema-360x/', 'cinema-360x/radar.css', 'cinema-360x/radar.js',
  'cinema-360x/pautas.js', 'cinema-360x/dados.js', 'cinema-360x/estudio.js',
  'siga-o-dinheiro/', 'en/siga-o-dinheiro/', 'siga-o-dinheiro/leitura.css', 'siga-o-dinheiro/leitura.js',
  'libertas-360x/', 'en/libertas-360x/', 'libertas-360x/libertas.css', 'libertas-360x/simulador.js',
  'justica-monetaria/', 'justica-monetaria/calculadora/', 'justica-monetaria/motor.js', 'justica-monetaria/calculadora/calculadora.js',
  'atlas-das-profecias/', 'dignitas-360x/', 'en/dignitas-360x/', 'dignitas-360x/simulador.js',
  'nexus-360x/praca-brasil/praca.css', 'nexus-360x/praca-brasil/praca.js', 'nexus-360x/praca-brasil/dados.js', 'nexus-360x/praca-brasil/praca.webp', 'nexus-360x/praca-brasil/quadrinhos.webp', 'nexus-360x/praca-brasil/brasil.html',
  'nexus-360x/praca-brasil/', 'en/nexus-360x/praca-brasil/',
  'nexus-360x/preco-do-medo/', 'en/nexus-360x/preco-do-medo/',
  'nexus-360x/preco-do-medo/simulador.html',
  'nexus-360x/liga-nacional-do-merito/', 'en/nexus-360x/liga-nacional-do-merito/',
  'nexus-360x/liga-nacional-do-merito/liga.css', 'nexus-360x/liga-nacional-do-merito/simulador.html',
  'nexus-360x/', 'nexus-360x/oficina.css', 'nexus-360x/oficina.js',
  'nexus-360x/soleira-960.webp', 'nexus-360x/soleira-1942.webp',
  'nexus-360x/fe-e-discernimento/',
  'nexus-360x/fe-e-discernimento/22-01-olhar-capa.webp',
  'nexus-360x/fe-e-discernimento/22-01-olhar.webp',
  'nexus-360x/fe-e-discernimento/22-02-discernimento.webp',
  'nexus-360x/fe-e-discernimento/22-03-inteligencia-artificial.webp',
  'nexus-360x/fe-e-discernimento/22-04-limites.webp',
  'nexus-360x/fe-e-discernimento/22-05-comunidade.webp',
  'preservacao-360x/', 'preservacao-360x/rio.css', 'preservacao-360x/missao.js',
  'preservacao-360x/acarau-760.webp', 'preservacao-360x/acarau.webp',
  'diversamente/proposito/', 'diversamente/proposito/ensaio.css', 'diversamente/proposito/ensaio.js',
  'diversamente/proposito/dupla-excepcionalidade.png',
  'assets/cenas-dos-capitulos.css',
  // Simulador, ensaio e leitor. Os arquivos de download ficam sob demanda.
  'legado-360/',
  'legado-360/espiral/',
  'legado-360/espiral/livro.html',
  'legado-360/assets/amanha.webp',
  'legado-360/assets/areas.webp',
  'legado-360/assets/dm-sans.woff2',
  'legado-360/assets/estilo.css',
  'legado-360/assets/fraunces-italic.woff2',
  'legado-360/assets/fraunces.woff2',
  'legado-360/assets/modelo.js',
  'legado-360/assets/realmetaverso.css',
  'legado-360/assets/referencias.js',
  'legado-360/assets/simbolo.svg',
  'legado-360/assets/site.js', 'legado-360/assets/site.en.js', 'legado-360/assets/referencias.en.js', 'legado-360/assets/modelo.en.js',
  'legado-360/espiral/assets/app.js',
  'legado-360/espiral/assets/app.en.js',
  'legado-360/espiral/assets/content.en.js',
  'legado-360/espiral/assets/content.js',
  'legado-360/espiral/assets/destino-livro.png',
  'legado-360/espiral/assets/espiral-capa.png',
  'legado-360/espiral/assets/espiral-livro.png',
  'legado-360/espiral/assets/icon.svg',
  'legado-360/espiral/assets/models.js',
  'legado-360/espiral/assets/styles.css',
  'essencias/', 'essencias/essencias.css', 'essencias/essencias.js',
  'agentes/',
  'agentes/conselho.css',
  'agentes/conselho.js',
  'agentes/motor.js',
  'paradoxos/equilibrio/dados.js',
  'agentes/dados/contraprovas.json',
  'agentes/dados/ensaios-01-33.json',
  'agentes/dados/ensaios-34-61.json',
  'agentes/dados/ensaios-62-81.json',
  'agentes/dados/frentes.json',
  'agentes/dados/ideias.json',
  'agentes/dados/oficinas.json',
  'agentes/dados/paradoxos.json',
  'agentes/dados/secoes.json',
  'assets/ilustracoes.css', 'assets/ampliar.js', 'assets/pranchas.js', 'busca/busca.js',
  'assets/uni-verso.css', 'assets/uni-verso.js',
  'en/biblioteca/', 'patrimonio-vivo/', 'brasil-2040/', 'pocus/',
  './', 'comece/', 'atos/', 'busca/', 'busca/indice.json', 'livro/', 'biblioteca/', 'gratidao/', 'agentes-360x/', 'concordia/', 'tradicoes/', 'arca/', 'gratuidade/', 'justica/', 'completude/', 'honra-acima-do-poder/', 'constituicao/', 'constituicao-arcana/', 'sete-livros/', 'legislacao-da-magia/', 'cubo/', 'cubo-vivo/', 'extrato/', 'anjo/', 'cor/', 'protetores/', 'querubins/', 'academias/', 'eras-perdidas/', 'recomeco/', 'meio-consciente/', 'camadas/', 'intuicao/', 'ciclo/', 'paradoxos/', 'codice-360x/', 'biblia365/', 'cifra/', 'diversamente/', 'orion/', 'orion/codice/', 'origem/', 'guildas/', 'ordens/', 'codice/', 'codice/assets/edicao-ilustrada.css', 'codice/assets/edicao-ilustrada.js',
  'codice/assets/portal-360x.css', 'codice/assets/portal-360x.js',
  'codice/assets/aplicativo.js', 'assets/leitura.css', 'assets/leitura.js', 'assets/barra-360x/barra-360x.js', 'manifest-en.webmanifest',
  'en/', 'en/comece/', 'en/atos/', 'en/busca/', 'en/busca/indice.json', 'en/livro/', 'en/codice/', 'en/concordia/', 'en/origem/', 'en/guildas/', 'en/ordens/',
  'en/codice/assets/portal-360x.js', 'en/codice/assets/edicao-ilustrada.js', 'en/codice/assets/aplicativo.js', 'en/codice/assets/mesa.json',
  'assets/fonts/OpenDyslexic-Regular.woff2', 'assets/fonts/OpenDyslexic-Bold.woff2', 'manifest.webmanifest', 'codice/assets/app/icone-192.png'];

/* Buscados depois, um a um, sem travar nada: fontes, artes e Manifesto. As pranchas de 800 px ficam disponíveis offline. As ampliações são guardadas ao abrir. */
const EXTRAS = [
  // Versões em inglês (PR versoes-em-ingles), geradas por scripts/traduzir_pagina.py
  'en/preservacao-360x/', 'preservacao-360x/missao.en.js', 'en/legado-360/', 'en/diversamente/proposito/', 'diversamente/proposito/ensaio.en.js',
  'en/paradoxos/equilibrio/', 'paradoxos/equilibrio/dados.en.js', 'paradoxos/equilibrio/rede.en.js', 'en/essencias/', 'essencias/essencias.en.js',
  'en/arena-infinita/dist/', 'en/nexus-360x/', 'nexus-360x/oficina.en.js',
  'en/agentes/',
  'agentes/conselho.en.js',
  'agentes/motor.en.js',
  'en/paradoxos/crises-tecnologicas/',
  'en/paradoxos/desfechos/',
  'paradoxos/desfechos/balanco.en.js',
  'en/paradoxos/diarreia/',
  'paradoxos/diarreia/jornal.en.js',
  'en/legado-360/espiral/',
  'en/orion/codice/',
  'gta-6/', 'en/gta-6/', 'gta-6/ensaio.css',
  'en/honra-acima-do-poder/', 'en/legislacao-da-magia/', 'en/agentes-360x/',
  'codice/assets/rmv-ficha-p16-confirmar-a-preocupacao-800.webp',
  'codice/assets/rmv-ficha-p18-aviso-da-fila-800.webp',
  'codice/assets/rmv-ficha-p21-resumo-na-recepcao-800.webp',
  'codice/assets/rmv-ficha-p30-janela-da-feira-800.webp',
  'codice/assets/rmv-ficha-p31-fim-do-turno-800.webp',
  'codice/assets/rmv-ficha-p37-cronologia-e-fontes-800.webp',
  'codice/assets/rmv-ficha-p38-estimativa-e-entrega-800.webp',
  'codice/assets/rmv-ficha-p40-entregas-sem-cobertura-800.webp',
  'codice/assets/rmv-ficha-p44-avaliar-sem-o-cargo-800.webp',
  'codice/assets/rmv-ficha-p48-clausulas-e-calendario-800.webp',
  'codice/assets/rmv-ficha-p49-funcao-de-cada-canal-800.webp',
  'codice/assets/rmv-ficha-p51-consequencias-para-familias-800.webp',
  'codice/assets/rmv-ficha-p52-quem-tomou-a-decisao-800.webp',
  'codice/assets/rmv-ficha-p53-territorio-habitado-800.webp',
  'codice/assets/rmv-ficha-p56-limites-da-contagem-800.webp',
  'codice/assets/rmv-ficha-p57-recusa-na-campanha-800.webp',
  'codice/assets/rmv-ficha-p69-pedido-promessa-recebimento-800.webp',
  'codice/assets/rmv-ficha-p74-trajeto-da-entrega-800.webp',
  'codice/assets/rmv-ficha-p79-cobertura-de-turno-800.webp',
  'codice/assets/rmv-ficha-p80-um-evento-no-registro-800.webp',
  'codice/assets/rmv-ficha-p04-abrir-e-manter-800.webp',
  'codice/assets/rmv-ficha-p09-bolsa-e-empregos-800.webp',
  'codice/assets/rmv-ficha-p10-contas-com-periodos-800.webp',
  'codice/assets/rmv-ficha-p11-obrigacoes-recorrentes-800.webp',
  'codice/assets/rmv-ficha-p15-mentoria-no-interior-800.webp',
  'codice/assets/rmv-ficha-p17-repasse-confirmado-800.webp',
  'codice/assets/rmv-ficha-p22-combinado-de-retorno-800.webp',
  'codice/assets/rmv-ficha-p29-cozinhas-em-rede-800.webp',
  'codice/assets/rmv-ficha-p34-duas-series-no-tempo-800.webp',
  'codice/assets/rmv-ficha-p43-prova-da-recuperacao-800.webp',
  'codice/assets/rmv-ficha-p54-duas-narrativas-800.webp',
  'codice/assets/rmv-ficha-p55-proposta-execucao-e-oferta-800.webp',
  'codice/assets/rmv-ficha-p61-funcao-recuperada-800.webp',
  'codice/assets/rmv-ficha-p64-entregas-dia-a-dia-800.webp',
  'codice/assets/rmv-ficha-p65-destino-do-credito-800.webp',
  'codice/assets/rmv-ficha-p67-origem-da-cesta-800.webp',
  'codice/assets/rmv-ficha-p68-pauta-dos-moradores-800.webp',
  'codice/assets/rmv-ficha-p70-origem-de-cada-lote-800.webp',
  'codice/assets/rmv-ficha-p72-paises-e-total-800.webp',
  'codice/assets/rmv-ficha-p75-doacao-em-uso-800.webp',
  'codice/assets/rmv-ficha-p01-patrimonio-800.webp',
  'codice/assets/rmv-ficha-p02-prazo-do-credito-800.webp',
  'codice/assets/rmv-ficha-p03-valor-concentrado-800.webp',
  'codice/assets/rmv-ficha-p06-enfermagem-e-tempo-800.webp',
  'codice/assets/rmv-ficha-p08-poupador-e-tesouro-800.webp',
  'codice/assets/rmv-ficha-p12-estimativa-e-arrecadacao-800.webp',
  'codice/assets/rmv-ficha-p14-populacao-de-referencia-800.webp',
  'codice/assets/rmv-ficha-p19-estoque-e-continuidade-800.webp',
  'codice/assets/rmv-ficha-p23-custo-da-obra-800.webp',
  'codice/assets/rmv-ficha-p25-formar-e-permanecer-800.webp',
  'codice/assets/rmv-ficha-p27-primeira-visita-800.webp',
  'codice/assets/rmv-ficha-p28-caminho-dos-alimentos-800.webp',
  'codice/assets/rmv-ficha-p35-atendimento-presencial-800.webp',
  'codice/assets/rmv-ficha-p42-escutar-a-saudacao-800.webp',
  'codice/assets/rmv-ficha-p47-ajuda-que-chega-800.webp',
  'codice/assets/rmv-ficha-p60-conversa-depois-da-pausa-800.webp',
  'codice/assets/rmv-ficha-p62-as-duas-margens-800.webp',
  'codice/assets/rmv-ficha-p63-fala-e-escuta-800.webp',
  'codice/assets/rmv-ficha-p71-fatia-e-total-800.webp',
  'codice/assets/rmv-ficha-p81-cobertura-e-acesso-800.webp',
  'codice/assets/rmv-viva-sobral-memoria-800.webp',
  'codice/assets/rmv-viva-sobral-copia-800.webp',
  'codice/assets/rmv-viva-sobral-acesso-800.webp',
  'codice/assets/rmv-viva-sobral-expansao-800.webp',
  'codice/assets/rmv-viva-legado-projetos-800.webp',
  'codice/assets/rmv-viva-legado-orcamento-800.webp',
  'codice/assets/rmv-viva-legado-continuidade-800.webp',
  'codice/assets/rmv-viva-legado-contas-800.webp',
  'codice/assets/rmv-viva-essencias-constelacoes-800.webp',
  'codice/assets/rmv-viva-essencias-caminhos-800.webp',
  'codice/assets/rmv-viva-essencias-casas-800.webp',
  'codice/assets/rmv-viva-essencias-travessia-800.webp',
  'codice/assets/rmv-viva-leis-constituicao-800.webp',
  'codice/assets/rmv-viva-leis-universidade-800.webp',
  'codice/assets/rmv-viva-leis-carteiras-800.webp',
  'codice/assets/rmv-viva-leis-memoria-800.webp',
  'codice/assets/rmv-viva-conselho-refeicoes-800.webp',
  'codice/assets/rmv-viva-conselho-media-800.webp',
  'codice/assets/rmv-viva-conselho-fila-800.webp',
  'codice/assets/rmv-viva-conselho-energia-800.webp',
  'assets/sobral-acarau.webp',
  'paradoxos/diarreia/',
  'paradoxos/diarreia/jornal.css',
  'paradoxos/diarreia/jornal.js',
  'paradoxos/diarreia/medo-ia/01-trono-de-papel-480.webp',
  'paradoxos/diarreia/medo-ia/02-descarga-presidencial-480.webp',
  'paradoxos/diarreia/medo-ia/03-descarga-sem-sinal-480.webp',
  'paradoxos/diarreia/medo-ia/04-privatizacao-da-descarga-480.webp',
  'paradoxos/diarreia/medo-ia/05-planilha-de-emergencia-480.webp',
  'paradoxos/diarreia/medo-ia/06-coletiva-de-descarga-480.webp',
  'paradoxos/diarreia/medo-ia/07-diarreia-de-torneiras-480.webp',
  'paradoxos/diarreia/medo-ia/08-enchente-de-decretos-480.webp',
  'paradoxos/diarreia/medo-ia/09-microfone-no-ralo-480.webp',
  'paradoxos/diarreia/medo-ia/10-auditoria-do-ralo-480.webp',
  'paradoxos/diarreia/medo-ia/11-filtro-de-carimbos-480.webp',
  'paradoxos/diarreia/medo-ia/12-taxa-de-retorno-480.webp',
  'paradoxos/diarreia/medo-ia/13-filtro-da-realidade-480.webp',
  'paradoxos/diarreia/medo-ia/14-cano-da-mesa-diretora-480.webp',
  'paradoxos/diarreia/medo-ia/15-rolo-tradutor-480.webp',
  'paradoxos/diarreia/medo-ia/16-o-trem-do-rolo-480.webp',
  'paradoxos/diarreia/medo-ia/17-tribunal-dos-sosias-480.webp',
  'paradoxos/diarreia/medo-ia/18-fantasmas-do-carimbo-480.webp',
  'paradoxos/diarreia/medo-ia/19-corredor-de-espelhos-480.webp',
  'paradoxos/diarreia/medo-ia/20-a-mata-no-espelho-480.webp',
  'paradoxos/diarreia/decisoes.json',
  'paradoxos/diarreia/investigacao-ia.json',
  'paradoxos/diarreia/pautas/bolsonaro-absorventes.txt',
  'paradoxos/diarreia/pautas/kim-jong-un.txt',
  'paradoxos/diarreia/pautas/modi-indo.txt',
  'paradoxos/diarreia/pautas/starmer-ajuda-internacional.txt',
  'paradoxos/diarreia/pautas/trump-oms.txt',
  'paradoxos/diarreia/pautas/trump-paris.txt',
  'paradoxos/diarreia/pautas/vladimir-putin.txt',
  'paradoxos/diarreia/pautas/xi-jinping.txt',
  'paradoxos/diarreia/imagens/medo-480.webp',
  'paradoxos/diarreia/imagens/medo-960.webp',
  'paradoxos/diarreia/imagens/armas-480.webp',
  'paradoxos/diarreia/imagens/armas-960.webp',
  'paradoxos/diarreia/imagens/cimeira-480.webp',
  'paradoxos/diarreia/imagens/cimeira-960.webp',
  'paradoxos/diarreia/imagens/paz-480.webp',
  'paradoxos/diarreia/imagens/paz-960.webp',
  'paradoxos/diarreia/imagens/silencio-480.webp',
  'paradoxos/diarreia/imagens/silencio-960.webp',
  'paradoxos/diarreia/imagens/clima-480.webp',
  'paradoxos/diarreia/imagens/clima-960.webp',
  'paradoxos/diarreia/imagens/veto-480.webp',
  'paradoxos/diarreia/imagens/veto-960.webp',
  'paradoxos/diarreia/imagens/agua-480.webp',
  'paradoxos/diarreia/imagens/agua-960.webp',
  'paradoxos/diarreia/imagens/luz-480.webp',
  'paradoxos/diarreia/imagens/luz-960.webp',
  'paradoxos/diarreia/imagens/fome-480.webp',
  'paradoxos/diarreia/imagens/fome-960.webp',
  'paradoxos/crises-tecnologicas/',
  'paradoxos/desfechos/',
  'paradoxos/desfechos/oficina.pdf',
  'paradoxos/desfechos/atlas.css',
  'paradoxos/desfechos/atlas.js',
  'paradoxos/desfechos/balanco.css',
  'paradoxos/desfechos/balanco.js',
  'paradoxos/desfechos/desfechos.json',
  'paradoxos/desfechos/planos/d1.txt',
  'paradoxos/desfechos/planos/d2.txt',
  'paradoxos/desfechos/planos/d3.txt',
  'paradoxos/desfechos/planos/d4.txt',
  'paradoxos/desfechos/planos/d5.txt',
  'paradoxos/desfechos/planos/d6.txt',
  'paradoxos/gravuras/desfechos-480.webp',
  'paradoxos/gravuras/desfechos-900.webp',
  'paradoxos/equilibrio/',
  'paradoxos/equilibrio/rede.js',
  'paradoxos/equilibrio/rede.css',
  'paradoxos/equilibrio/leituras.md',
  'paradoxos/equilibrio/rede-360x.zip',
  'paradoxos/gravuras/rede-480.webp',
  'paradoxos/gravuras/rede-900.webp',
  'paradoxos/gravuras/rede-1440.webp',
  'paradoxos/caderno.js',
  'paradoxos/caderno.css',
  'paradoxos/oxigenio/',
  'paradoxos/antibioticos/',
  'paradoxos/alimentos/',
  'paradoxos/conexao/',
  'en/paradoxos/oxigenio/',
  'en/paradoxos/antibioticos/',
  'en/paradoxos/alimentos/',
  'en/paradoxos/conexao/',
  'paradoxos/gravuras/alimentos-1440.webp',
  'paradoxos/gravuras/alimentos-480.webp',
  'paradoxos/gravuras/alimentos-900.webp',
  'paradoxos/gravuras/antibioticos-1440.webp',
  'paradoxos/gravuras/antibioticos-480.webp',
  'paradoxos/gravuras/antibioticos-900.webp',
  'paradoxos/gravuras/conexao-1440.webp',
  'paradoxos/gravuras/conexao-480.webp',
  'paradoxos/gravuras/conexao-900.webp',
  'paradoxos/gravuras/oxigenio-1440.webp',
  'paradoxos/gravuras/oxigenio-480.webp',
  'paradoxos/gravuras/oxigenio-900.webp',
  'paradoxos/gravuras/ponte-1440.webp',
  'paradoxos/gravuras/ponte-480.webp',
  'paradoxos/gravuras/ponte-900.webp',
  'codice/assets/rmv-sete-livros-800.webp',
  'codice/assets/rmv-universidade-guardioes-800.webp',
  'codice/assets/rmv-constituicao-arcana-800.webp',
  'codice/assets/rmv-grande-brasao-800.webp',
  'codice/assets/rmv-constituicao-800.webp',
  'codice/assets/rmv-justica-800.webp',
  'codice/assets/rmv-completude-800.webp',
  'codice/assets/rmv-porta-aberta-800.webp',
  'codice/assets/rmv-arca-aberta-800.webp',
  'codice/assets/rmv-brasil-2040-800.webp',
  'codice/assets/rmv-cubo-constancia-800.webp',
  'codice/assets/rmv-cidade-origem-800.webp',
  'codice/assets/rmv-concordia-800.webp',
  'codice/assets/rmv-oraculo-digital-800.webp',
  'codice/assets/rmv-biblioteca-livre-800.webp',
  'codice/assets/rmv-patrimonio-vivo-800.webp',
  'codice/assets/rmv-pauta-800.webp',
  'codice/assets/rmv-espioes-800.webp',
  'codice/assets/rmv-diversamente-800.webp',
  'codice/assets/rmv-biblia-365-800.webp',
  'codice/assets/rmv-pocus-800.webp',
  'codice/assets/rmv-uv-01-constelacao-800.webp',
  'codice/assets/rmv-uv-02-grande-espiral-800.webp',
  'codice/assets/rmv-uv-03-portao-800.webp',
  'codice/assets/rmv-uv-04-duelo-aurora-800.webp',
  'codice/assets/rmv-uv-05-trofeu-800.webp',
  'codice/assets/rmv-uv-06-orbita-800.webp',
  'codice/assets/rmv-uv-07-ponte-800.webp',
  'codice/assets/rmv-uv-08-cartografa-800.webp',
  'codice/assets/rmv-uv-09-frota-800.webp',
  'codice/assets/rmv-uv-10-eclipse-800.webp',
  'codice/assets/rmv-uv-11-arvore-800.webp',
  'codice/assets/rmv-uv-12-biblioteca-800.webp',
  'codice/assets/rmv-uv-13-sertao-800.webp',
  'codice/assets/rmv-uv-14-jardins-800.webp',
  'codice/assets/rmv-uv-15-farol-800.webp',
  'codice/assets/rmv-uv-16-curadora-800.webp',
  'codice/assets/rmv-uv-17-penhasco-800.webp',
  'codice/assets/rmv-uv-18-conselho-800.webp',
  'codice/assets/rmv-uv-19-forja-800.webp',
  'codice/assets/rmv-uv-20-uniao-800.webp',
  'codice/assets/rmv-cena-71-comece-800.webp',
  'codice/assets/rmv-cena-72-origem-800.webp',
  'codice/assets/rmv-cena-73-orion-800.webp',
  'codice/assets/rmv-cena-74-eras-perdidas-800.webp',
  'codice/assets/rmv-cena-75-recomeco-800.webp',
  'codice/assets/rmv-cena-76-academias-800.webp',
  'codice/assets/rmv-cena-77-biblioteca-800.webp',
  'codice/assets/rmv-cena-78-livro-800.webp',
  'codice/assets/rmv-cena-79-guildas-800.webp',
  'codice/assets/rmv-cena-80-patrimonio-vivo-800.webp',
  'codice/assets/rmv-cena-81-cor-800.webp',
  'codice/assets/rmv-cena-82-anjo-800.webp',
  'codice/assets/rmv-cena-83-protetores-800.webp',
  'codice/assets/rmv-cena-84-camadas-800.webp',
  'codice/assets/rmv-cena-85-querubins-800.webp',
  'codice/assets/rmv-cena-86-ciclo-800.webp',
  'codice/assets/rmv-cena-87-intuicao-800.webp',
  'codice/assets/rmv-cena-88-extrato-800.webp',
  'codice/assets/rmv-cena-89-ordens-800.webp',
  'codice/assets/rmv-cena-90-cubo-800.webp',
  'codice/assets/rmv-cena-91-tradicoes-800.webp',
  'codice/assets/rmv-cena-92-concordia-800.webp',
  'codice/assets/rmv-cena-93-biblia365-800.webp',
  'codice/assets/rmv-cena-94-gratidao-800.webp',
  'codice/assets/rmv-cena-95-gratuidade-800.webp',
  'codice/assets/rmv-cena-96-cubo-vivo-800.webp',
  'codice/assets/rmv-cena-97-arca-800.webp',
  'codice/assets/rmv-cena-98-diversamente-800.webp',
  'codice/assets/rmv-cena-99-brasil-2040-800.webp',
  'codice/assets/rmv-cena-100-atos-800.webp',
  'codice/assets/rmv-cena-101-boxe-800.webp',
  'codice/assets/rmv-cena-102-judo-800.webp',
  'codice/assets/rmv-cena-103-jiu-jitsu-800.webp',
  'codice/assets/rmv-cena-104-muay-thai-800.webp',
  'codice/assets/rmv-cena-105-esgrima-800.webp',
  'codice/assets/rmv-cena-106-karate-800.webp',
  'codice/assets/rmv-cena-107-taekwondo-800.webp',
  'codice/assets/rmv-cena-108-capoeira-800.webp',
  'codice/assets/rmv-cena-109-luta-livre-800.webp',
  'codice/assets/rmv-cena-110-greco-romana-800.webp',
  'codice/assets/rmv-cena-111-kendo-800.webp',
  'codice/assets/rmv-cena-112-kickboxing-800.webp',
  'codice/assets/rmv-cena-113-sanda-800.webp',
  'codice/assets/rmv-cena-114-sambo-800.webp',
  'codice/assets/rmv-cena-115-sumo-800.webp',
  'codice/assets/rmv-cena-116-savate-800.webp',
  'codice/assets/rmv-cena-117-boxe-adaptado-800.webp',
  'codice/assets/rmv-cena-118-parajudo-800.webp',
  'codice/assets/rmv-cena-119-luta-marajoara-800.webp',
  'codice/assets/rmv-cena-120-mma-800.webp',
  'en/arca/', 'en/biblia365/', 'en/brasil-2040/', 'en/cubo/', 'en/diversamente/', 'en/gratuidade/', 'en/paradoxos/', 'en/patrimonio-vivo/', 'en/pocus/',
  'codice/assets/memoria-800.webp', 'codice/assets/elo-800.webp', 'codice/assets/cacador-800.webp', 'codice/assets/cubo-dentro-800.webp', 'codice/assets/duas-rodas-800.webp', 'codice/assets/estrela-manha-800.webp', 'codice/assets/academias-800.webp', 'codice/assets/academias-1672.webp', 'codice/assets/linhagens-800.webp', 'codice/assets/insignias-800.webp', 'codice/assets/querubins-fases-800.webp', 'codice/assets/querubins-escada-800.webp', 'codice/assets/querubins-restauracao-800.webp', 'codice/assets/querubins-samurai-800.webp', 'codice/assets/polaridade-v-800.webp', 'en/codice/publicacoes/manifesto.html',
  'codice/assets/academias-en-800.webp', 'codice/assets/bussola-en-800.webp', 'codice/assets/cacador-en-800.webp', 'codice/assets/chamas-en-800.webp', 'codice/assets/cubo-dentro-en-800.webp', 'codice/assets/duas-rodas-en-800.webp', 'codice/assets/elo-en-800.webp', 'codice/assets/estrela-manha-en-800.webp', 'codice/assets/insignias-en-800.webp', 'codice/assets/linhagens-en-800.webp', 'codice/assets/memoria-en-800.webp', 'codice/assets/polaridade-v-en-800.webp', 'codice/assets/querubins-escada-en-800.webp', 'codice/assets/querubins-fases-en-800.webp', 'codice/assets/querubins-restauracao-en-800.webp', 'codice/assets/querubins-samurai-en-800.webp', 'codice/assets/racas-en-800.webp',
  'assets/fonts/OpenDyslexic-Italic.woff2', 'assets/fonts/OpenDyslexic-BoldItalic.woff2',
  'assets/fonts/atkinson-hyperlegible-latin-400-italic.woff2',
  'assets/fonts/atkinson-hyperlegible-latin-700-italic.woff2',
  'assets/fonts/cinzel-latin-500-normal.woff2',
  'assets/fonts/lexend-latin-400-normal.woff2', 'assets/fonts/lexend-latin-600-normal.woff2',
  'codice/assets/brasao.svg', 'codice/assets/app/apple-touch-icon.png', 'codice/publicacoes/manifesto.html',
  'codice/assets/hero-800.webp', 'codice/assets/hero-1200.webp', 'codice/assets/hero-friso.webp', 'codice/assets/hero-selo.webp',
  'codice/assets/genese-800.webp', 'codice/assets/genese-friso.webp', 'codice/assets/genese-selo.webp',
  'codice/assets/biblioteca-800.webp', 'codice/assets/biblioteca-friso.webp', 'codice/assets/biblioteca-selo.webp',
  'codice/assets/ponte-800.webp', 'codice/assets/ponte-friso.webp', 'codice/assets/ponte-selo.webp',
  'codice/assets/luz-800.webp', 'codice/assets/luz-friso.webp', 'codice/assets/luz-selo.webp',
  'codice/assets/aurora-sobral-800.webp', 'codice/assets/aurora-sobral-1672.webp',
  'codice/assets/universidade-800.webp', 'codice/assets/universidade-1672.webp',
  'codice/assets/conselho-800.webp', 'codice/assets/conselho-1672.webp',
  'codice/assets/carta-800.webp', 'codice/assets/carta-1672.webp', 'codice/assets/carta-selo.webp',
  'codice/assets/espectro-800.webp', 'codice/assets/espectro-1672.webp', 'codice/assets/espectro-selo.webp',
  'codice/assets/chamas-800.webp', 'codice/assets/chamas-1672.webp', 'codice/assets/chamas-selo.webp',
  'codice/assets/anjo-800.webp', 'codice/assets/anjo-1672.webp', 'codice/assets/anjo-selo.webp',
  'codice/assets/reciproca-800.webp', 'codice/assets/reciproca-1672.webp', 'codice/assets/reciproca-selo.webp',
  'codice/assets/protetores-800.webp', 'codice/assets/protetores-1672.webp', 'codice/assets/protetores-selo.webp',
  'codice/assets/racas-800.webp', 'codice/assets/racas-1672.webp',
  'codice/assets/querubins-800.webp', 'codice/assets/querubins-1672.webp', 'codice/assets/querubins-selo.webp',
  'codice/assets/ciclo-800.webp', 'codice/assets/ciclo-1672.webp', 'codice/assets/ciclo-selo.webp'];

/* Os PDFs que "Guardar tudo" leva para a cópia. Um PDF novo do site entra aqui (e também é achado sozinho
   se a página aberta tiver link para ele). */
const PDFS = [
  'protecao/global/cotidiano/cartao-pt.pdf', 'protecao/global/cotidiano/cartao-en.pdf',
  'protecao/global/comunidade/kit-pt.pdf', 'protecao/global/comunidade/kit-en.pdf',
  'empresas-universitarias-360x/Diario-068-Ato-98.pdf',
  'empresas-universitarias-360x/brasil/Empresas-Universitarias-projeto-de-lei.pdf',
  'empresas-universitarias-360x/brasil/Bolsa-Mente-e-Corpo-projeto-de-lei.pdf',
  'guia-301/atlas-301.pdf',
  'protecao/ficha.pdf',
  'siga-o-dinheiro/Siga-o-Dinheiro-360X.pdf',
  'dignitas-360x/Dignitas-360X.pdf',
  'nexus-360x/praca-brasil/Brasil-360X-2006-2025.pdf',
  'nexus-360x/preco-do-medo/Preco-do-Medo-360X.pdf',
  'nexus-360x/liga-nacional-do-merito/Liga-Merito-360X-Brasil.pdf',
  'paradoxos/diarreia/o-medo-da-ia.pdf',
  'paradoxos/diarreia/duas-charges.pdf', 'paradoxos/diarreia/album.pdf',
  'legado-360/espiral/downloads/livro-360x.pdf',
  'nexus-360x/fe-e-discernimento/fe-e-discernimento.pdf',
  'biblioteca/acervo/primeiras-edicoes/COMPENDIO_INTEGRAL_REAMETAVERSO_360X_2026.pdf',
  'biblioteca/acervo/diarios/001_Diario_Oficial_Realmetaverso_N001_2026-11-14.pdf',
  'biblioteca/acervo/diarios/002_Diario_Oficial_Realmetaverso_N002_2026-11-14.pdf',
  'biblioteca/acervo/diarios/002b_Diario_Oficial_Realmetaverso_EDICAO_ANUAL_2026_ECONOMICO_A4.pdf',
  'biblioteca/acervo/diarios/003_Diario_Oficial_Realmetaverso_n003_Liberdade_Animal_e_Polaridade_XP_2026-11-15_REGENERADO.pdf',
  'biblioteca/acervo/diarios/004_Realmetaverso_Dossie_Leis_do_XP_e_Diario_Oficial_N004_2026-11-15_v1.2.pdf',
  'biblioteca/acervo/diarios/005_Diario_Oficial_Realmetaverso_N005_2026-11-15.pdf',
  'biblioteca/acervo/diarios/006_Diario_Oficial_Realmetaverso_N006_2026-11-17.pdf',
  'biblioteca/acervo/diarios/007_Diario_Oficial_Realmetaverso_n007_Doutrina_da_Honra_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/008_Diario_Oficial_Realmetaverso_n008_Conquistas_reservadas_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/009_Diario_Oficial_Realmetaverso_n009_Doacao_Batismo_Continuo_e_Conservacao_do_XP_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/010_Diario_Oficial_Realmetaverso_n010_Teste_da_Instituicao_Digna_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/011_Diario_Oficial_Realmetaverso_n011_Axioma_da_Perseveranca_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/012_Diario_Oficial_Realmetaverso_n012_Doutrina_da_Fe_em_Si_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/013_Diario_Oficial_Realmetaverso_n013_Regras_do_Placar_plantao_posto_travessia_e_podio_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/014_Diario_Oficial_Realmetaverso_n014_Biblioteca_de_Papel_e_Plantao_de_Ajuda_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/015_Diario_Oficial_Realmetaverso_n015_Chave_do_Lar_e_Atracao_pela_Honra_2026-11-18_REGENERADO.pdf',
  'biblioteca/acervo/diarios/016_Diario_Oficial_Realmetaverso_n016_Arsenal_Sala_de_Trofeus_e_Axioma_no_136_2026-11-19_REGENERADO.pdf',
  'biblioteca/acervo/diarios/017_Diario_Oficial_Realmetaverso_n017_Do_Tempo_da_Pena_2026-11-21_REGENERADO.pdf',
  'biblioteca/acervo/diarios/018_Diario_Oficial_Realmetaverso_n018_Do_Rito_de_Consolidacao_2026-11-21_REGENERADO.pdf',
  'biblioteca/acervo/diarios/022_Diario_Oficial_Realmetaverso_n022_Da_Ratificacao_da_Cidade_Origem_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/023_Diario_Oficial_Realmetaverso_n023_Das_Guildas_Empresariais_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/024_Diario_Oficial_Realmetaverso_n024_Das_Ordens_da_Arena_e_do_Traje_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/025_Diario_Oficial_Realmetaverso_n025_Das_Olimpiadas_Magicas_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/026_Diario_Oficial_Realmetaverso_n026_Da_Rede_da_Cura_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/027_Diario_Oficial_Realmetaverso_n027_Da_Ordem_da_Cupula_da_Nova_Era_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/028_Diario_Oficial_Realmetaverso_n028_Da_Carta_das_Clausulas_Petreas_2026-11-25_REGENERADO.pdf',
  'biblioteca/acervo/diarios/029_Diario_Oficial_Realmetaverso_n029_Ato_59_Das_Pontes_do_Reino_e_do_Fecho_do_Tempo_da_Pena_2026-12-05_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'biblioteca/acervo/diarios/031_Diario_Oficial_Realmetaverso_n031_Ato_61_Do_Cubo_da_Constancia_2026-12-08_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'biblioteca/acervo/diarios/033_Diario_Oficial_Realmetaverso_n033_Ato_63_Das_Guildas_Encantadas_e_do_Tesouro_de_Honra_2026-12-08_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'paradoxos/pdf/01_Genoma-x-IA_modelos-de-fundacao_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/02_Linha-Vermelha_Anthropic-x-DoD_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/03_15o-Plano-em-numeros_China_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/04_HALEU-explicado_Brasil-INB_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/05_Guia-de-compra-2026-27_crise-RAM_iPhone-Duo_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/06_Manual-antideepfake-para-a-familia_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/07_Auditoria-cruzada-multi-IA_matriz-12x12_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Codice-IX_Empresas-x-Governos_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Espioes-1_Boletim-do-Mapa-de-Vinculo_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Espioes-3_IA-de-fronteira-na-UTI_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Espioes-4_Autopsia-do-caso-Hugging-Face_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Espioes-5_Plano-antigolpe-da-familia_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Espioes-6_Radar-de-Sinais-Suspeitos_2026-12-17_OpenDyslexic.pdf',
  'paradoxos/pdf/Jornal-360_Edicao-Especial-3_Empresas-x-Governos_OpenDyslexic_2026-12-17.pdf',
  'paradoxos/pdf/Jornal-360_Edicao-Especial-4_Espioes-de-Mas-Intencoes_OpenDyslexic_2026-12-17.pdf',
  'pdf/Codice_II_Educacao_Publica_Subsidiada_360X.pdf',
  'pdf/Codice_I_SUS_Escalonado_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n061_Ato_91_Do_Observatorio_das_Guildas_da_Terra_SIGMA-360_2026-12-12_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n062_Ato_92_Da_Arca_da_Humanidade_Infinita_2026-12-12_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n062_Ato_92_Da_Arca_da_Humanidade_Infinita_Leitura_OpenDyslexic_2026-12-12_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n064_Ato_94_Da_Justica_Justa_2026-12-17_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n065_Ato_95_Da_Constituicao_Etica_dos_Guardioes_2026-12-17_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n066_Ato_96_Da_Constituicao_Arcana_2026-12-17_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n067_Ato_97_Dos_Sete_Livros_dos_Guardioes_2026-12-18_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n019_Ato_49_Do_Oraculo_Digital_2026-11-23_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n020_Ato_50_Da_Concordia_das_Tradicoes_2026-11-25_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'pdf/Diario_Oficial_Realmetaverso_n021_Ato_51_Da_Cidade_Origem_2026-11-25_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
  'codice/publicacoes/Manifesto_Amor_Fe_Humanidade_360X.pdf',
  'paradoxos/pdf/Trilogia-dos-Paradoxos_Codices-I-II-III_livro-unico_2026-12-05.pdf',
  'paradoxos/pdf/Codice-I_Paradoxos-Inexoraveis_2026-11-14.pdf',
  'paradoxos/pdf/Codice-II_Paradoxos-Brasileiros_2026-11-14.pdf',
  'paradoxos/pdf/Codice-III_O-Preco-do-Medo_2026-11-17.pdf',
  'paradoxos/pdf/Codice-IV_O-que-Construiriamos_2026-12-05.pdf',
  'paradoxos/pdf/Codice-V_Os-Tres-Continentes_2026-12-05.pdf',
  'paradoxos/pdf/O-Preco-do-Medo_versao-curta-4-paginas_2026-12-05.pdf',
  'paradoxos/pdf/Codice-VI_O-Cruzamento-do-Medo_2026-12-15.pdf',
  'paradoxos/pdf/Jornal-360_Edicao-Especial-2_O-Cruzamento-do-Medo_2026-12-15.pdf',
  'paradoxos/pdf/Jornal-360_Edicao-Especial-2_O-Cruzamento-do-Medo_OpenDyslexic_2026-12-15.pdf',
  'paradoxos/pdf/Codice-VII_O-Gigante-e-o-Irmao_2026-12-15.pdf',
  'paradoxos/pdf/Codice-VIII_Irmaos-de-Particao_2026-12-15.pdf',
  'paradoxos/pdf/Paradoxos-Inexoraveis_Colecao-Completa_Codices-I-a-VIII_2026-12-15.pdf',
  'paradoxos/pdf/Codice-IX_Empresas-x-Governos_2026-12-17.pdf',
  'paradoxos/pdf/Jornal-360_Edicao-Especial-3_Empresas-x-Governos_2026-12-17.pdf',
  'paradoxos/pdf/Paradoxos-Inexoraveis_Colecao-Completa_Codices-I-a-IX_2026-12-17.pdf',
  'paradoxos/pdf/01_Genoma-x-IA_modelos-de-fundacao_2026-12-17.pdf',
  'paradoxos/pdf/02_Linha-Vermelha_Anthropic-x-DoD_2026-12-17.pdf',
  'paradoxos/pdf/03_15o-Plano-em-numeros_China_2026-12-17.pdf',
  'paradoxos/pdf/04_HALEU-explicado_Brasil-INB_2026-12-17.pdf',
  'paradoxos/pdf/05_Guia-de-compra-2026-27_crise-RAM_iPhone-Duo_2026-12-17.pdf',
  'paradoxos/pdf/06_Manual-antideepfake-para-a-familia_2026-12-17.pdf',
  'paradoxos/pdf/07_Auditoria-cruzada-multi-IA_matriz-12x12_2026-12-17.pdf',
  'paradoxos/pdf/Espioes-1_Boletim-do-Mapa-de-Vinculo_2026-12-17.pdf',
  'paradoxos/pdf/Espioes-2_Infografico-Panorama-IA-de-Fronteira_2026-12-17.pdf',
  'paradoxos/pdf/Espioes-3_IA-de-fronteira-na-UTI_2026-12-17.pdf',
  'paradoxos/pdf/Espioes-4_Autopsia-do-caso-Hugging-Face_2026-12-17.pdf',
  'paradoxos/pdf/Espioes-5_Plano-antigolpe-da-familia_2026-12-17.pdf',
  'paradoxos/pdf/Espioes-6_Radar-de-Sinais-Suspeitos_2026-12-17.pdf',
  'paradoxos/pdf/Jornal-360_Edicao-Especial-4_Espioes-de-Mas-Intencoes_2026-12-17.pdf'];
/* As páginas que "Guardar tudo" também confere (as essenciais já entram ao instalar). */
const PAGINAS = [
  'legado-360/espiral/downloads/livro-360x.docx',
  'en/academias/',
  'en/anjo/',
  'en/camadas/',
  'en/ciclo/',
  'en/cifra/',
  'en/cor/',
  'en/cubo-vivo/',
  'en/eras-perdidas/',
  'en/extrato/',
  'en/gratidao/',
  'en/intuicao/',
  'en/meio-consciente/',
  'en/orion/',
  'en/protetores/',
  'en/querubins/',
  'en/recomeco/',
  'en/tradicoes/'];

const noSite = url => url.origin === self.location.origin && url.href.startsWith(RAIZ);
const ePagina = url => /\/$|\.html$/.test(url.pathname);
const ePdf = url => /\.pdf$/i.test(url.pathname);
const eArte = url => /\.(?:webp|png|jpe?g|gif|avif|svg|ico|woff2?)$/i.test(url.pathname);
const sobDemanda = url => /\/codice\/assets\/rmv-(?:uv-[a-z0-9-]+-(?:3840|origem)|cena-[a-z0-9-]+-3840)\.webp$/.test(url.pathname);
const guardavel = r => !!r && r.status === 200 && (r.type === 'basic' || r.type === 'cors');

/* O endereço sob o qual uma resposta fica guardada. Uma página vale pela pasta: "codice/index.html",
   "codice/" e "codice/?origem=..." são a mesma cópia. */
function chave(endereco, pagina) {
  const u = new URL(endereco);
  u.hash = '';
  if (pagina) {
    u.search = '';
    if (u.pathname.endsWith('/index.html')) u.pathname = u.pathname.slice(0, -10);
  }
  return u.href;
}
const aCopia = () => caches.open(COPIA);
const daCopia = k => aCopia().then(c => c.match(k, { ignoreVary: true }));
const guardar = async (k, r) => {
  try { const c = await aCopia(); await c.put(k, await limpa(r)); }
  catch (e) { /* quota ou armazenamento indisponível não impede a leitura pela rede */ }
};
/* Uma resposta que chegou por redirecionamento não pode ser devolvida a uma navegação: guarda-se uma cópia limpa. */
const limpa = async r => (r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r);

/* ───────── instalar: guarda o essencial; ativar: apaga só as cópias antigas deste aplicativo ───────── */
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await aCopia();
    await Promise.all(ESSENCIAIS.map(async u => {
      const k = new URL(u, RAIZ).href;
      const r = await fetch(new Request(k, { cache: 'reload' }));
      if (!guardavel(r)) throw new Error('Não foi possível guardar ' + u + ' (resposta ' + r.status + ')');
      await c.put(k, await limpa(r));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const nome of await caches.keys()) {
      if (nome.startsWith(PREFIXO) && nome !== COPIA) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});

/* ───────── as duas maneiras de responder ───────── */
/* Rede primeiro: o servidor manda. A cópia entra se ele falhar, responder com erro de servidor ou demorar. */
async function redePrimeiro(e, pedido, k) {
  const daRede = fetch(pedido).then(r => {
    if (guardavel(r)) e.waitUntil(guardar(k, r.clone()));
    return r;
  });
  const copia = await daCopia(k);
  if (!copia) return daRede.catch(() => null);
  e.waitUntil(daRede.catch(() => {}));
  let relogio;
  const demorou = new Promise(ok => { relogio = setTimeout(() => ok(copia), ESPERA); });
  const resposta = await Promise.race([daRede.then(r => (r.status >= 500 ? copia : r), () => copia), demorou]);
  clearTimeout(relogio);
  return resposta;
}

/* Cópia primeiro: serve o que está guardado e, se pedido, renova por trás para a próxima vez. */
async function copiaPrimeiro(e, pedido, k, renovar) {
  const copia = await daCopia(k);
  if (copia) {
    if (renovar) e.waitUntil(fetch(pedido).then(r => (guardavel(r) ? guardar(k, r) : null)).catch(() => {}));
    return copia;
  }
  const r = await fetch(pedido);
  if (guardavel(r)) e.waitUntil(guardar(k, r.clone()));
  return r;
}

function semConexao() {
  const html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Sem conexão · Realmetaverso</title><meta name="author" content="ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X">' +
    '<style>html{background:#0a0d16;color:#ece4d0;font:17px/1.6 "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif}' +
    'main{max-width:34rem;margin:14vh auto 0;padding:0 22px}h1{font:700 1.7rem/1.2 Cinzel,Georgia,serif;color:#f2d38a;margin:0 0 .5em}' +
    'a{color:#4fd8e8;text-underline-offset:3px}p{margin:.8em 0}.ir{display:inline-block;margin-right:14px;padding:9px 18px;border-radius:8px;background:#d9b25f;color:#0a0d16;font-weight:700;text-decoration:none}' +
    'button{font:inherit;color:inherit;background:#111727;border:1px solid rgba(217,178,95,.4);border-radius:8px;padding:8px 16px;cursor:pointer}' +
    'small{display:block;margin-top:3em;color:#aba795}</style></head><body><main><h1>Sem conexão</h1>' +
    '<p>Esta página ainda não foi guardada neste aparelho. Abra uma das páginas principais que o aplicativo preparou para leitura sem internet.</p>' +
    '<p><a class="ir" href="' + RAIZ + 'codice/">Abrir o Códice Vivo</a><button type="button" onclick="location.reload()">Tentar de novo</button></p>' +
    '<p><a href="' + RAIZ + '">Diário nº 019 · Do Oráculo Digital</a><br><a href="' + RAIZ + 'concordia/">Concórdia das Tradições</a><br><a href="' + RAIZ + 'cubo/">Cubo da Constância</a><br><a href="' + RAIZ + 'origem/">Cidade-Origem</a><br><a href="' + RAIZ + 'guildas/">Junta das Guildas</a><br><a href="' + RAIZ + 'ordens/">Ordens da Arena e do Traje</a></p>' +
    '<small>Realmetaverso · Aldenir Rocha de Oliveira Filho · Projeto 360X</small></main></body></html>';
  return new Response(html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

/* Um intervalo (Range) servido da cópia inteira de um PDF, quando a rede falhou. */
async function pedacoDaCopia(p, k) {
  const r = await daCopia(k);
  if (!r) return Response.error();
  const dados = await r.arrayBuffer(), n = dados.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec((p.headers.get('range') || '').trim());
  let ini = 0, fim = n - 1;
  if (m && m[1] !== '') { ini = Number(m[1]); if (m[2] !== '') fim = Math.min(Number(m[2]), n - 1); }
  else if (m && m[2] !== '') ini = Math.max(0, n - Number(m[2]));
  if (!m || ini > fim || ini >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(dados.slice(ini, fim + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/pdf',
    'Content-Range': 'bytes ' + ini + '-' + fim + '/' + n, 'Content-Length': String(fim - ini + 1), 'Accept-Ranges': 'bytes' } });
}

/* ───────── cada pedido das páginas do site ───────── */
self.addEventListener('fetch', e => {
  const p = e.request;
  if (p.method !== 'GET') return;
  const url = new URL(p.url);
  // PDFs e mídia podem pedir só um intervalo: preserve a resposta parcial do servidor. Sem internet, um PDF
  // guardado inteiro responde o pedaço pedido a partir da cópia.
  if (p.headers.has('range')) {
    if (noSite(url) && ePdf(url)) e.respondWith(fetch(p).catch(() => pedacoDaCopia(p, chave(p.url, true))));
    return;
  }
  if (!noSite(url)) return;        // outro site, do mesmo domínio ou não: passa direto
  // O download 4K e a arte de origem só podem receber o arquivo solicitado, inclusive na navegação direta.
  if (sobDemanda(url)) {
    e.respondWith(copiaPrimeiro(e, p, chave(p.url, false), false).catch(() => Response.error()));
    return;
  }
  if (p.mode === 'navigate') {
    e.respondWith(redePrimeiro(e, p, chave(p.url, true)).then(r => r || semConexao()));
    return;
  }
  const k = chave(p.url, false);
  if (/\/codice\/assets\/rmv-[a-z0-9-]+-(480|1536|1672)\.webp$/.test(url.pathname)) {
    e.respondWith(copiaPrimeiro(e, p, k, true).catch(async () =>
      (await daCopia(new URL(url.pathname.replace(/-(480|1536|1672)\.webp$/, '-800.webp'), RAIZ).href)) || Response.error()));
    return;
  }
  e.respondWith(eArte(url) ? copiaPrimeiro(e, p, k, true) : redePrimeiro(e, p, k).then(r => r || Response.error()));
});

/* ───────── a página pede: "guarde o que eu já carreguei e o que falta para ler sem internet" ───────── */
async function guardarLista(c, lista, avisar) {
  const vistos = new Set();
  let feitos = 0, falhas = 0, pdfs = 0;
  const total = lista.length;
  for (const endereco of lista) {
    feitos++;
    try {
      const url = new URL(endereco);
      if (!noSite(url) || sobDemanda(url)) continue;
      const k = chave(url.href, ePagina(url) || ePdf(url));
      if (vistos.has(k)) continue;
      vistos.add(k);
      if (!(await c.match(k, { ignoreVary: true }))) {
        const r = await fetch(url.href, { cache: 'no-cache' });
        if (!guardavel(r)) { falhas++; continue; }
        await c.put(k, await limpa(r));
      }
      if (ePdf(url)) pdfs++;
    } catch (erro) { falhas++; /* um arquivo que falhou não impede os outros */ }
    if (avisar && (feitos % 4 === 0 || feitos === total)) avisar({ tipo: 'progresso', feitos, total });
  }
  return { falhas, pdfs };
}

self.addEventListener('message', e => {
  const d = e.data || {};
  const responder = m => { if (e.source) e.source.postMessage(m); };
  const doSite = lista => (Array.isArray(lista) ? lista : []).filter(u => typeof u === 'string');
  if (d.tipo === 'verificar-global' && e.ports[0]) {
    e.waitUntil((async () => {
      const c = await aCopia();
      const urls = ESSENCIAIS.filter(u => u.includes('protecao/global') || u.includes('protecao/defesa/') ||
        u === 'protecao/estilo.css' || u === 'protecao/oficinas/oficinas.css' || u === 'protecao/oficinas/painel.js' ||
        u === 'protecao/oficinas/player.js' || u === 'assets/brasao-oraculo.svg' ||
        /^assets\/fonts\/(atkinson|cinzel)/.test(u)).map(u => new URL(u, RAIZ).href);
      await guardarLista(c, urls, null);
      const respostas = await Promise.all(urls.map(url => c.match(url, { ignoreVary: true })));
      e.ports[0].postMessage({ community: true, daily: true, complete: respostas.every(r => r && r.ok) });
    })());
  } else if (d.tipo === 'aquecer') {
    e.waitUntil((async () => {
      const c = await aCopia();
      /* PDFs só entram aqui pelo "Guardar tudo": aquecer não gasta os dados de quem não pediu */
      const lista = doSite(d.urls).slice(0, 200).filter(u => { try { return !ePdf(new URL(u)); } catch (x) { return false; } })
        .concat(d.extras ? EXTRAS.map(u => new URL(u, RAIZ).href) : []);
      await guardarLista(c, lista, null);
      responder({ tipo: 'copia', arquivos: (await c.keys()).length, versao: VERSAO });
    })());
  } else if (d.tipo === 'guardar-tudo') {
    e.waitUntil((async () => {
      const c = await aCopia();
      const locais = ESSENCIAIS.concat(PAGINAS, EXTRAS, PDFS).map(u => new URL(u, RAIZ).href);
      const lista = [...new Set(locais.concat(doSite(d.pdfs).slice(0, 40)))];
      const { falhas, pdfs } = await guardarLista(c, lista, responder);
      responder({ tipo: 'tudo', arquivos: (await c.keys()).length, pdfs, falhas, versao: VERSAO });
      responder({ tipo: 'copia', arquivos: (await c.keys()).length, versao: VERSAO });
    })());
  }
});

