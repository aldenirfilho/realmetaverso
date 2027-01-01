(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const query=$('consulta'), series=$('colecao');
  const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/n[º°]/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
  const groups=[...document.querySelectorAll('[data-serie]')];
  const items=[...document.querySelectorAll('.registro')].map(el=>({
    el,group:el.closest('[data-serie]'),
    text:normalize(Array.from(el.children,node=>node.textContent).join(' '))+ ' '+normalize(el.dataset.chaves||'')
  }));
  const counts=$('resultados');
  function byNumber(el,group,[,kind,number]){
    const n=Number(number);
    if(kind==='ato')return (' '+(el.dataset.chaves||'')+' ').includes(' ato '+n+' ');
    if(kind==='diario'||kind==='edicao')return el.id==='diario-'+String(n).padStart(3,'0');
    if(kind==='amb')return el.id==='amb-'+n;
    return group.dataset.serie==='axiomas'&&el.id.endsWith('-'+n);
  }
  function draw(){
    const scope=series.value;
    const normalized=normalize(query.value);
    const code=normalized.match(/^(diario|edicao|ato|amb|axioma) (\d+)$/);
    const terms=normalized.split(/ +/).filter(Boolean);
    let n=0;
    for(const {el,group,text} of items){
      const matched=code?byNumber(el,group,code):
        terms.every(q=>/^\d+$/.test(q)?text.split(' ').some(w=>/^\d+$/.test(w)&&Number(w)===Number(q)):text.includes(q));
      const ok=matched&&(!scope||scope===group.id||scope===group.dataset.serie);
      el.hidden=!ok;
      if(ok)n++;
    }
    for(const group of groups)group.hidden=!group.querySelector('.registro:not([hidden])');
    $('axiomas').hidden=groups.every(g=>g.dataset.serie!=='axiomas'||g.hidden);
    counts.textContent=n? n+(n===1?' registro encontrado':' registros encontrados'):'Nenhum resultado. Tente outro termo ou remova o filtro.';
    for(const a of document.querySelectorAll('[data-filtro]')){
      if(a.dataset.filtro===scope)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
  }
  function reset(v=''){query.value='';series.value=v;draw()}
  function go(){
    const id=location.hash.slice(1),target=$(id);
    if(!target)return;
    if(['diarios','axiomas','catalogo'].includes(id)||target.hasAttribute('data-serie')){
      reset(id==='catalogo'?'':id);
      $('catalogo').scrollIntoView();
    }else if(target.classList.contains('registro')){
      reset(target.closest('[data-serie]').id);
      target.scrollIntoView({block:'center'});
    }
  }
  function clearHash(){
    if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  }
  function filter(){clearHash();draw()}
  query.oninput=filter;
  series.onchange=filter;
  $('limpar-acervo').onclick=()=>{clearHash();reset();query.focus()};
  for(const a of document.querySelectorAll('[data-filtro]'))a.addEventListener('click',event=>{
    if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&location.hash===a.hash){event.preventDefault();go()}
  });
  window.addEventListener('hashchange',go);
  $('pesquisa-acervo').hidden=false;
  document.addEventListener('radar-pronto',()=>{if(!query.value)go()});
  draw();go();
})();
