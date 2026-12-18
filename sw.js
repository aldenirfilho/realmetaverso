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
     e do Manifesto, para ler tudo sem internet. Sem esse pedido, um PDF só entra na cópia quando é aberto.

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

const VERSAO = 'v97-sete-livros-20261218';       // troque para obrigar todos os aparelhos a refazer a cópia
const PREFIXO = 'realmetaverso-';
const COPIA = PREFIXO + VERSAO;
const RAIZ = new URL('./', self.location).href;
const ESPERA = 3500;               // ms à espera do servidor antes de abrir a cópia, quando ela existe

/* As páginas principais e o código do Códice: os atalhos do aplicativo também funcionam sem rede. */
const ESSENCIAIS = ['./', 'comece/', 'atos/', 'busca/', 'busca/indice.json', 'livro/', 'biblioteca/', 'gratidao/', 'concordia/', 'tradicoes/', 'arca/', 'gratuidade/', 'justica/', 'constituicao/', 'constituicao-arcana/', 'sete-livros/', 'cubo/', 'cubo-vivo/', 'extrato/', 'anjo/', 'cor/', 'protetores/', 'querubins/', 'academias/', 'eras-perdidas/', 'recomeco/', 'meio-consciente/', 'camadas/', 'intuicao/', 'ciclo/', 'paradoxos/', 'codice-360x/', 'biblia365/', 'cifra/', 'diversamente/', 'orion/', 'origem/', 'guildas/', 'ordens/', 'codice/', 'codice/assets/edicao-ilustrada.css', 'codice/assets/edicao-ilustrada.js',
  'codice/assets/portal-360x.css', 'codice/assets/portal-360x.js',
  'codice/assets/aplicativo.js', 'assets/leitura.css', 'assets/leitura.js', 'assets/barra-360x/barra-360x.js', 'manifest-en.webmanifest',
  'en/', 'en/comece/', 'en/atos/', 'en/busca/', 'en/busca/indice.json', 'en/livro/', 'en/codice/', 'en/concordia/', 'en/origem/', 'en/guildas/', 'en/ordens/',
  'en/codice/assets/portal-360x.js', 'en/codice/assets/edicao-ilustrada.js', 'en/codice/assets/aplicativo.js', 'en/codice/assets/mesa.json',
  'assets/fonts/OpenDyslexic-Regular.woff2', 'assets/fonts/OpenDyslexic-Bold.woff2', 'manifest.webmanifest', 'codice/assets/app/icone-192.png'];

/* Buscados depois, um a um, sem travar nada: fontes, artes e Manifesto. As três artes novas também
   ficam disponíveis ampliadas. As demais pranchas ampliadas e os PDFs são guardados ao abrir. */
const EXTRAS = ['assets/brasao-oraculo.svg', 'codice/assets/memoria-800.webp', 'codice/assets/elo-800.webp', 'codice/assets/cacador-800.webp', 'codice/assets/cubo-dentro-800.webp', 'codice/assets/duas-rodas-800.webp', 'codice/assets/estrela-manha-800.webp', 'codice/assets/academias-800.webp', 'codice/assets/academias-1672.webp', 'codice/assets/linhagens-800.webp', 'codice/assets/insignias-800.webp', 'codice/assets/querubins-fases-800.webp', 'codice/assets/querubins-escada-800.webp', 'codice/assets/querubins-restauracao-800.webp', 'codice/assets/querubins-samurai-800.webp', 'codice/assets/polaridade-v-800.webp', 'en/codice/publicacoes/manifesto.html',
  'codice/assets/academias-en-800.webp', 'codice/assets/bussola-en-800.webp', 'codice/assets/cacador-en-800.webp', 'codice/assets/chamas-en-800.webp', 'codice/assets/cubo-dentro-en-800.webp', 'codice/assets/duas-rodas-en-800.webp', 'codice/assets/elo-en-800.webp', 'codice/assets/estrela-manha-en-800.webp', 'codice/assets/insignias-en-800.webp', 'codice/assets/linhagens-en-800.webp', 'codice/assets/memoria-en-800.webp', 'codice/assets/polaridade-v-en-800.webp', 'codice/assets/querubins-escada-en-800.webp', 'codice/assets/querubins-fases-en-800.webp', 'codice/assets/querubins-restauracao-en-800.webp', 'codice/assets/querubins-samurai-en-800.webp', 'codice/assets/racas-en-800.webp',
  'assets/fonts/OpenDyslexic-Italic.woff2', 'assets/fonts/OpenDyslexic-BoldItalic.woff2',
  'assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2', 'assets/fonts/atkinson-hyperlegible-latin-400-italic.woff2',
  'assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2', 'assets/fonts/atkinson-hyperlegible-latin-700-italic.woff2',
  'assets/fonts/cinzel-latin-500-normal.woff2', 'assets/fonts/cinzel-latin-700-normal.woff2',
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
const PDFS = ['pdf/Diario_Oficial_Realmetaverso_n019_Ato_49_Do_Oraculo_Digital_2026-11-23_Aldenir_Rocha_de_Oliveira_Filho_Projeto_360X.pdf',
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
const PAGINAS = ['codice/publicacoes/manifesto.html', 'en/codice/publicacoes/manifesto.html'];

const noSite = url => url.origin === self.location.origin && url.href.startsWith(RAIZ);
const ePagina = url => /\/$|\.html$/.test(url.pathname);
const ePdf = url => /\.pdf$/i.test(url.pathname);
const eArte = url => /\.(?:webp|png|jpe?g|gif|avif|svg|ico|woff2?)$/i.test(url.pathname);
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
  if (p.mode === 'navigate') {
    e.respondWith(redePrimeiro(e, p, chave(p.url, true)).then(r => r || semConexao()));
    return;
  }
  const k = chave(p.url, false);
  e.respondWith(eArte(url) ? copiaPrimeiro(e, p, k, true) : redePrimeiro(e, p, k).then(r => r || Response.error()));
});

/* ───────── a página pede: "guarde o que eu já carreguei e o que falta para ler sem internet" ───────── */
async function guardarLista(c, lista, avisar) {
  const vistos = new Set();
  let feitos = 0, falhas = 0, pdfs = 0;
  const total = Math.min(lista.length, 300);
  for (const endereco of lista.slice(0, 300)) {
    feitos++;
    try {
      const url = new URL(endereco);
      if (!noSite(url)) continue;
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
  if (d.tipo === 'aquecer') {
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
      const lista = ESSENCIAIS.concat(PAGINAS, EXTRAS, PDFS).map(u => new URL(u, RAIZ).href).concat(doSite(d.pdfs).slice(0, 40));
      const { falhas, pdfs } = await guardarLista(c, lista, responder);
      responder({ tipo: 'tudo', arquivos: (await c.keys()).length, pdfs, falhas, versao: VERSAO });
      responder({ tipo: 'copia', arquivos: (await c.keys()).length, versao: VERSAO });
    })());
  }
});
