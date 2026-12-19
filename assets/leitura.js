/* Local-only reading preferences and matching Portuguese / English editions. */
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
    function syncLinks(){
      const suffix=location.search+location.hash;
      const section=location.hash&&document.getElementById(location.hash.slice(1));
      const counterpart=section&&section.dataset.languageAnchor;
      links.forEach(a=>{
        const current=a.dataset.language===(english?'en':'pt');
        if(current){
          a.href=location.pathname+suffix;
          a.setAttribute('aria-current','page');
        }else if(target){
          a.href=target+(counterpart?location.search+'#'+counterpart:suffix);
        }else{
          // A new edition may have no translation. Offer the other language's home explicitly.
          a.href=english?'/realmetaverso/':'/realmetaverso/en/';
          a.textContent=english?'Início em português':'English home';
        }
      });
    }
    syncLinks();
    window.addEventListener('hashchange',syncLinks);
    window.addEventListener('popstate',syncLinks);
    // Search and the guild directory also update the URL via history.replaceState.
    const languages=bar.querySelector('nav');
    ['focusin','pointerdown','click'].forEach(type=>languages.addEventListener(type,syncLinks));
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
