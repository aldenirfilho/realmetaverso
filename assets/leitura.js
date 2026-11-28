/* Local-only reading preferences and matching Portuguese / English editions. */
(function(){
  'use strict';
  const root=document.documentElement;
  const english=root.lang.toLowerCase().startsWith('en');
  const get=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
  const put=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
  const params=new URLSearchParams(location.search);
  const comfortable=params.get('reading')==='comfortable';
  function set(key,on){
    const attr=key==='pele'?'data-pele':'data-fonte';
    const val=key==='pele'?'pergaminho':'dys';
    if(on)root.setAttribute(attr,val);else root.removeAttribute(attr);
    if(document.body)document.body.classList.remove('pergaminho','leitura');
    put('rmv-'+key,on?'1':'0');
    document.querySelectorAll('[data-reading="'+key+'"],#b-'+key).forEach(b=>b.setAttribute('aria-pressed',String(on)));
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
    bar.innerHTML='<nav aria-label="'+langLabel+'"><a data-language="pt" lang="pt-BR" hreflang="pt-BR">Português</a><a data-language="en" lang="en" hreflang="en">English</a></nav><div class="rm-reading-actions" role="group" aria-label="'+readLabel+'"><span class="rm-reading-caption">'+(english?'Your reading, your pace':'Sua leitura, seu ritmo')+'</span><button type="button" data-reading="pele">📜 '+(english?'Parchment':'Pergaminho')+'</button><button type="button" data-reading="fonte">OpenDyslexic</button></div>';
    const links=bar.querySelectorAll('[data-language]');
    function syncLinks(){links.forEach(a=>{const current=a.dataset.language===(english?'en':'pt');a.href=current?location.pathname+location.search+location.hash:(target||'/realmetaverso/')+location.search+location.hash;if(current)a.setAttribute('aria-current','page');});}
    syncLinks();window.addEventListener('hashchange',syncLinks);
    bar.querySelectorAll('[data-reading]').forEach(b=>{const key=b.dataset.reading;b.setAttribute('aria-pressed',String(root.hasAttribute(key==='pele'?'data-pele':'data-fonte')));b.addEventListener('click',()=>set(key,!root.hasAttribute(key==='pele'?'data-pele':'data-fonte')));});
    document.body.prepend(bar);
    root.classList.add('rm-reader-ready');
    document.body.classList.remove('pergaminho','leitura');
    // Earlier standalone pages kept their own click handlers; use one shared preference now.
    document.addEventListener('click',event=>{
      const button=event.target.closest&&event.target.closest('#b-pele,#b-fonte');
      if(!button)return;
      event.preventDefault();event.stopImmediatePropagation();
      const key=button.id==='b-pele'?'pele':'fonte';
      set(key,!root.hasAttribute(key==='pele'?'data-pele':'data-fonte'));
    },true);
    new MutationObserver(()=>{bar.querySelectorAll('[data-reading]').forEach(b=>b.setAttribute('aria-pressed',String(root.hasAttribute(b.dataset.reading==='pele'?'data-pele':'data-fonte'))));}).observe(root,{attributes:true,attributeFilter:['data-pele','data-fonte']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
}());
