/* Códice 360X · Estudo · cópia sem internet. Gerado por build.py. */
const VERSAO='estudo-7140070b88';
const ARQUIVOS=["./", "agente.js", "app.css", "app.js", "dados/codice.js", "dados/extra.js", "icones/apple-touch-icon.png", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-mascara-512.png", "img/academias.webp", "img/anjo.webp", "img/aurora-sobral.webp", "img/biblioteca.webp", "img/bussola.webp", "img/cacador.webp", "img/carta.webp", "img/chamas.webp", "img/ciclo.webp", "img/conselho.webp", "img/cubo-dentro.webp", "img/duas-rodas.webp", "img/elo.webp", "img/espectro.webp", "img/estrela-manha.webp", "img/genese.webp", "img/hero.webp", "img/insignias.webp", "img/linhagens.webp", "img/luz.webp", "img/memoria.webp", "img/polaridade-v.webp", "img/ponte.webp", "img/protetores.webp", "img/querubins-escada.webp", "img/querubins-fases.webp", "img/querubins-restauracao.webp", "img/querubins-samurai.webp", "img/querubins.webp", "img/racas.webp", "img/reciproca.webp", "img/universidade.webp", "index.html", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('estudo-')&&k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok&&u.pathname.startsWith(new URL('./',location).pathname)){const cp=res.clone();caches.open(VERSAO).then(c=>c.put(e.request,cp));}
    return res;
  }).catch(()=>caches.match('./'))));
});
