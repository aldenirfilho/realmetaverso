/* Reading preferences (kept on this device) and matching Portuguese / English editions. */
(function(){
  'use strict';
  const root=document.documentElement;
  const english=root.lang.toLowerCase().startsWith('en');
  const get=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
  const put=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
  const params=new URLSearchParams(location.search);
  const comfortable=params.get('reading')==='comfortable';
  // Skin: 'pergaminho' (light parchment) or 'codice' (the native dark Codex style shared with AldenirMed 360X).
  const isOn=key=>key==='pele'?root.getAttribute('data-pele')==='pergaminho':key==='codice'?root.getAttribute('data-pele')!=='pergaminho':root.hasAttribute('data-fonte');
  function sync(){document.querySelectorAll('[data-reading],#b-pele,#b-fonte').forEach(b=>{const key=b.dataset.reading||b.id.slice(2);b.setAttribute('aria-pressed',String(isOn(key)));});}
  function set(key,on){
    if(key==='codice'){key='pele';on=!on;}
    if(key==='pele')root.setAttribute('data-pele',on?'pergaminho':'codice');
    else if(on)root.setAttribute('data-fonte','dys');else root.removeAttribute('data-fonte');
    if(document.body)document.body.classList.remove('pergaminho','leitura');
    put('rmv-'+key,on?'1':'0');
    sync();
  }
  // A saved choice wins; new visitors start with the requested comfortable reading edition.
  set('pele',comfortable||get('rmv-pele')!=='0');
  set('fonte',comfortable||get('rmv-fonte')!=='0');
  function mount(){
    const target=root.dataset.languagePeer;
    const bar=document.createElement('div');
    bar.className='rm-reading-bar';
    const langLabel=english?'Edition language':'Idioma da edição';
    const readLabel=english?'Reading preferences':'Preferências de leitura';
    bar.innerHTML='<nav aria-label="'+langLabel+'"><a data-language="pt" lang="pt-BR" hreflang="pt-BR">Português</a><a data-language="en" lang="en" hreflang="en">English</a></nav><div class="rm-reading-actions" role="group" aria-label="'+readLabel+'"><span class="rm-reading-caption">'+(english?'Your reading, your pace':'Sua leitura, seu ritmo')+'</span><span class="rm-reading-skins" role="group" aria-label="'+(english?'Reading style':'Estilo de leitura')+'"><button type="button" data-reading="codice">🛰️ '+(english?'Codex':'Códice')+'</button><button type="button" data-reading="pele">📜 '+(english?'Parchment':'Pergaminho')+'</button></span><button type="button" data-reading="fonte">OpenDyslexic</button></div>';
    const links=bar.querySelectorAll('[data-language]');
    function syncLinks(){links.forEach(a=>{const current=a.dataset.language===(english?'en':'pt');a.href=current?location.pathname+location.search+location.hash:(target||'/realmetaverso/')+location.search+location.hash;if(current)a.setAttribute('aria-current','page');});}
    syncLinks();window.addEventListener('hashchange',syncLinks);
    // Códice and Pergaminho pick a style; OpenDyslexic toggles.
    bar.querySelectorAll('[data-reading]').forEach(b=>{const key=b.dataset.reading;b.addEventListener('click',()=>set(key,key==='fonte'?!isOn(key):true));});
    document.body.prepend(bar);
    sync();
    root.classList.add('rm-reader-ready');
    document.body.classList.remove('pergaminho','leitura');
    // Earlier standalone pages kept their own click handlers; use one shared preference now.
    document.addEventListener('click',event=>{
      const button=event.target.closest&&event.target.closest('#b-pele,#b-fonte');
      if(!button)return;
      event.preventDefault();event.stopImmediatePropagation();
      const key=button.id==='b-pele'?'pele':'fonte';
      set(key,!isOn(key));
    },true);
    new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-pele','data-fonte']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
}());

/* Contador de visitas anônimo (GoatCounter, a mesma conta do AldenirMed 360X).
   Sem código de terceiros e sem cookies: só um aviso com o endereço da página, o título, a origem da visita
   (sem parâmetros) e a largura da tela. Nada do que a pessoa escreve, marca ou calcula é enviado.
   As páginas que prometem "nada é enviado" (Anjo, Cor, Intuição, Cifra) ficam de fora.
   Para não contar as próprias visitas: abra qualquer página com #toggle-goatcounter no fim do endereço. */
(function(){
  'use strict';
  if(location.hostname!=='aldenirfilho.github.io'||window.top!==window.self||navigator.webdriver)return;
  try{
    if(location.hash==='#toggle-goatcounter'){
      const fora=localStorage.getItem('skipgc')==='t';
      if(fora)localStorage.removeItem('skipgc');else localStorage.setItem('skipgc','t');
      alert(fora?'Contador ligado: suas visitas voltam a ser contadas.':'Contador desligado neste navegador: suas visitas não são contadas.');
      return;
    }
    if(localStorage.getItem('skipgc')==='t')return;
  }catch(_){}
  if(/\/(anjo|cor|intuicao|cifra)\//.test(location.pathname))return;
  const q=new URLSearchParams({p:location.pathname.replace(/index\.html$/,''),t:document.title,r:document.referrer.split(/[?#]/)[0],s:String(screen.width),rnd:Math.random().toString(36).slice(2,8)});
  const img=new Image();
  img.referrerPolicy='no-referrer';
  img.src='https://aldenirrochadeoliveirafilho1989.goatcounter.com/count?'+q;
}());
