/* Códice 360X · Estudo · cópia sem internet. Gerado por build.py. */
const VERSAO='estudo-97-galeria-70';
const ARQUIVOS=["../assets/pranchas.js",
  "../codice/assets/brasao-pontes.svg",
  "../codice/assets/rmv-sete-livros-800.webp",
  "../codice/assets/rmv-universidade-guardioes-800.webp",
  "../codice/assets/rmv-constituicao-arcana-800.webp",
  "../codice/assets/rmv-grande-brasao-800.webp",
  "../codice/assets/rmv-constituicao-800.webp",
  "../codice/assets/rmv-justica-800.webp",
  "../codice/assets/rmv-porta-aberta-800.webp",
  "../codice/assets/rmv-arca-aberta-800.webp",
  "../codice/assets/rmv-brasil-2040-800.webp",
  "../codice/assets/rmv-cubo-constancia-800.webp",
  "../codice/assets/rmv-cidade-origem-800.webp",
  "../codice/assets/rmv-concordia-800.webp",
  "../codice/assets/rmv-oraculo-digital-800.webp",
  "../codice/assets/rmv-biblioteca-livre-800.webp",
  "../codice/assets/rmv-patrimonio-vivo-800.webp",
  "../codice/assets/rmv-pauta-800.webp",
  "../codice/assets/rmv-espioes-800.webp",
  "../codice/assets/rmv-diversamente-800.webp",
  "../codice/assets/rmv-biblia-365-800.webp",
  "../codice/assets/rmv-pocus-800.webp",
  "../codice/assets/rmv-uv-01-constelacao-800.webp",
  "../codice/assets/rmv-uv-02-grande-espiral-800.webp",
  "../codice/assets/rmv-uv-03-portao-800.webp",
  "../codice/assets/rmv-uv-04-duelo-aurora-800.webp",
  "../codice/assets/rmv-uv-05-trofeu-800.webp",
  "../codice/assets/rmv-uv-06-orbita-800.webp",
  "../codice/assets/rmv-uv-07-ponte-800.webp",
  "../codice/assets/rmv-uv-08-cartografa-800.webp",
  "../codice/assets/rmv-uv-09-frota-800.webp",
  "../codice/assets/rmv-uv-10-eclipse-800.webp",
  "../codice/assets/rmv-uv-11-arvore-800.webp",
  "../codice/assets/rmv-uv-12-biblioteca-800.webp",
  "../codice/assets/rmv-uv-13-sertao-800.webp",
  "../codice/assets/rmv-uv-14-jardins-800.webp",
  "../codice/assets/rmv-uv-15-farol-800.webp",
  "../codice/assets/rmv-uv-16-curadora-800.webp",
  "../codice/assets/rmv-uv-17-penhasco-800.webp",
  "../codice/assets/rmv-uv-18-conselho-800.webp",
  "../codice/assets/rmv-uv-19-forja-800.webp",
  "../codice/assets/rmv-uv-20-uniao-800.webp",
  "./", "agente.js", "app.css", "app.js", "dados/codice.js", "dados/extra.js", "icones/apple-touch-icon.png", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-mascara-512.png", "img/academias.webp", "img/anjo.webp", "img/aurora-sobral.webp", "img/biblioteca.webp", "img/bussola.webp", "img/cacador.webp", "img/carta.webp", "img/chamas.webp", "img/ciclo.webp", "img/conselho.webp", "img/cubo-dentro.webp", "img/duas-rodas.webp", "img/elo.webp", "img/espectro.webp", "img/estrela-manha.webp", "img/genese.webp", "img/hero.webp", "img/insignias.webp", "img/linhagens.webp", "img/luz.webp", "img/memoria.webp", "img/polaridade-v.webp", "img/ponte.webp", "img/protetores.webp", "img/querubins-escada.webp", "img/querubins-fases.webp", "img/querubins-restauracao.webp", "img/querubins-samurai.webp", "img/querubins.webp", "img/racas.webp", "img/reciproca.webp", "img/universidade.webp", "index.html", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('estudo-')&&k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* HTML, JS, CSS e dados: rede primeiro (a atualização chega logo); imagens: cache primeiro. Sem internet, usa a cópia. */
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const base=new URL('./',location).pathname;
  if(!u.pathname.startsWith(base)){
    const shared=ARQUIVOS.some(path=>path.startsWith('../')&&new URL(path,location).pathname===u.pathname);
    if(shared)e.respondWith(caches.open(VERSAO).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)));
    return;
  }
  const guarda=res=>{if(res&&res.ok){const cp=res.clone();caches.open(VERSAO).then(c=>c.put(e.request,cp));}return res;};
  const img=/\.(webp|png|jpe?g|svg|gif|ico)$/i.test(u.pathname);
  if(img){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(guarda)));return;}
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(guarda).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match(new URL('./',location).href):Response.error()))));
});
