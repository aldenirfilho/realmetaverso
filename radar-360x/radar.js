(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const page = document.body.dataset.pagina;
  const home = page === 'jornal';
  const base = home ? './' : '../';
  const raw = 'https://raw.githubusercontent.com/aldenirfilho/realmetaverso/edicoes-radar-360x/radar-360x/edicoes/';
  const launch = '2026-12-31';
  const now = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Fortaleza'}).format(new Date());
  const area = ['Brasil','Ceará e Sobral','Mundo','Economia','Saúde','Tecnologia e IA','Flamengo'];
  const slugs=['brasil','ceara','mundo','economia','saude','tecnologia','flamengo'];
  const query = new URLSearchParams(location.search);
  const selectedDate = query.get('data');
  const fmt = date => date.split('-').reverse().join('/');
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const get = k => {try{return JSON.parse(localStorage.getItem('radar360.'+k))}catch{return null}};
  const save = (k,v) => {try{localStorage.setItem('radar360.'+k,JSON.stringify(v))}catch{}};
  function tag(name, contents, cls) {
    const t = document.createElement(name);
    if (contents != null) t.textContent = contents;
    if (cls) t.className = cls;
    return t;
  }
  function link(url, text) {
    const a = tag('a',text);
    a.href = url;
    return a;
  }
  function size(large) {
    document.documentElement.style.fontSize = large ? '20px':'';
    $('fonte').textContent = large ? 'A−':'A+';
    $('fonte').setAttribute('aria-pressed',String(large));
    $('fonte').setAttribute('aria-label',large ? 'Voltar ao tamanho padrão' : 'Aumentar o texto');
  }
  function font(v) {
    document.documentElement.classList.toggle('dys',v);
    $('leitura').setAttribute('aria-pressed',String(v));
    $('leitura').textContent=v?'Padrão':'Dislexia';
  }
  font(get('dys')===true);
  $('leitura').onclick=()=>{const v=$('leitura').getAttribute('aria-pressed')!=='true';font(v);save('dys',v)};
  size(get('large')===true);
  $('fonte').onclick=()=>{const v=$('fonte').getAttribute('aria-pressed')!=='true';size(v);save('large',v)};
  $('print').onclick=()=>window.print();
  $('share').onclick = async () => {
    let url = new URL(location.href);
    if ($('data')) url.searchParams.set('data',$('data').dateTime);
    if (page==='pautas' && !query.has('nota')) url.search = '';
    try {
      if (navigator.share) await navigator.share({title:document.title,url:url.href});
      else {
        await navigator.clipboard.writeText(url.href);
        $('aviso').textContent='Link copiado.';
        setTimeout(()=>$('aviso').textContent='',3000);
      }
    } catch(err) { if (err.name!=='AbortError') window.prompt('Copie este endereço', url.href) }
  };
  $('opcoes').hidden=false;
  if(!['jornal','buscas','arquivo','pautas','acervo'].includes(page))return;
  // A edição aponta para um texto do acervo. Somente a leitura editorial varia.
  const acervo=page==='acervo';
  const feature=$('axioma-do-dia');
  if(feature&&selectedDate!==null&&selectedDate!==launch)feature.hidden=true;
  async function reflection(d){
    if(!feature)return;
    if(d.data!==launch)feature.hidden=true;
    const date='Edição de '+fmt(d.data);
    const section=base+'acervo/';
    const more=link(section+'#axiomas','Consultar o acervo →');
    const menu=$('menu-acervo');
    if(menu)menu.href=section+'?data='+d.data;
    if(acervo)$('menu-jornal').href='../?data='+d.data;
    const r=d.reflexao;
    if(d.data===launch&&!r){
      feature.hidden=false;
      return;
    }
    try{
      if(!r||!string(r.axioma,80)||!string(r.texto,950)||!string(r.pergunta,280)||
         !Array.isArray(r.notas)||r.notas.length<1||r.notas.length>3||
         !r.notas.every(i=>Number.isInteger(i)&&i>0&&d.noticias[i-1])||
         new Set(r.notas).size!==r.notas.length)throw Error();
      const catalog=await read(section+'axiomas.json');
      const item=catalog.find(a=>a.id===r.axioma&&a.destaque===true);
      if(!item||!string(item.titulo,200)||!string(item.texto,2500)||
          !/^[a-z0-9-]+\/(?:#[a-z0-9-]+)?$/.test(item.href))throw Error();
      const left=tag('div'),right=tag('div');
      const head=tag('h2',item.titulo);
      head.id='axioma-titulo';
      left.append(tag('p','Axioma do dia · '+fmt(d.data),'eyebrow'),head,
        tag('blockquote',item.texto),tag('p',item.grupo+' · Realmetaverso','note'));
      const links=tag('p',null,'row');
      links.append(link(base+'../'+item.href,'Ler na fonte ↗'),
        link(section+'#'+item.id,'Ver no acervo →'));
      left.append(links);
      right.append(tag('h3','Reflexão editorial'),tag('p',r.texto),tag('p',r.pergunta,'pergunta'),
        tag('p','Notícias desta edição','serial'));
      const notes=tag('ul');
      for(const i of r.notas){
        const li=tag('li');
        li.append(link(base+'?data='+d.data+'#nota-'+i,d.noticias[i-1].titulo));
        notes.append(li);
      }
      right.append(notes);
      feature.replaceChildren(left,right);
    }catch{
      if(d.data!==launch){
        const box=tag('div');
        box.append(tag('h2','Axioma do dia'),tag('p',date+' · Reflexão indisponível.'),more);
        feature.replaceChildren(box);
      }
    }
    feature.hidden=false;
  }

  function dateOK(s) {
    return typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) &&
      new Date(s).toISOString().slice(0,10)===s && s<=now;
  }
  const string = (s,n) => typeof s==='string' && s.trim().length>0 && s.length<=n;
  function source(s) {
    try {const u=new URL(s);return string(s,1800)&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
  }
  const isIssue = x=>x && dateOK(x.data) && x.data>=launch && string(x.titulo,260);
  function valid(d) {
    return d && dateOK(d.data) && d.data>=launch && /^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora) &&
      Array.isArray(d.noticias) && d.noticias.length>0 && d.noticias.length<=20 &&
      d.noticias.every(x=>x && area.includes(x.editoria)&&string(x.titulo,260)&&string(x.resumo,1100)&&
       string(x.fonte,110)&&source(x.url)&&dateOK(x.publicada)&&x.publicada<=d.data&&
       ((!x.link&&!x.apoio)||(source(x.link)&&string(x.apoio,110)))) &&
      Array.isArray(d.buscas)&&d.buscas.length<=20&&d.buscas.every(b=>b&&string(b.termo,100)&&
      string(b.volume,36)&&(b.alta===null||(Number.isFinite(b.alta)&&b.alta>=0)));
  }
  async function read(url) {
    const ctrl = new AbortController();
    const delay = setTimeout(()=>ctrl.abort(),6500);
    try {
      const res=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal});
      if(!res.ok)throw Error('Falha de leitura');
      return await res.json();
    } finally {clearTimeout(delay)}
  }
  async function catalog() {
    const rows=await read(raw+'indice.json');
    if(!Array.isArray(rows)||!rows.length||!rows.every(isIssue))throw Error('Índice inválido');
    return rows.sort((a,b)=>b.data.localeCompare(a.data));
  }
  async function archive() {
    let editions;
    try {editions=await catalog();save('indice',editions)}
    catch {
      editions=get('indice');
      $('archive-status').textContent='Não foi possível consultar o arquivo agora. Exibindo as datas disponíveis neste aparelho.';
      if(!Array.isArray(editions)||!editions.length||!editions.every(isIssue))return;
    }
    function filter() {
      const value=normalize($('termo').value), date=$('quando').value;
      const show=editions.filter(x=>(!date||x.data===date)&&normalize(x.titulo).includes(value));
      $('n-ed').textContent=show.length===0?'Nenhuma edição com estes filtros.':show.length===1?'1 edição':show.length+' edições';
      $('arquivo').replaceChildren(...show.map(x=>{
        const li=tag('li'), t=tag('time',fmt(x.data));t.dateTime=x.data;
        li.append(t,link('../?data='+x.data,x.titulo),link('../?data='+x.data+'#axioma-do-dia','Reflexão →'),link('../buscas/?data='+x.data,'Buscas →'));
        return li;
      }));
    }
    $('quando').max=now;
    $('termo').oninput=$('quando').oninput=filter;
    $('limpar').onclick=()=>{$('quando').value=$('termo').value='';filter()};
    $('arq-controles').hidden=false;filter();
  }
  if(page==='pautas'){
    // A oficina recebe somente uma referência de edição, sem importar HTML de terceiros.
    if(dateOK(selectedDate)&&selectedDate>=launch&&/^(?:[1-9]|1[0-9]|20)$/.test(query.get('nota'))){
      document.addEventListener('DOMContentLoaded',async()=>{
        const i=Number(query.get('nota'));
        const box=$('pt-origem');
        try{
          const d=await read(raw+selectedDate+'.json').catch(()=>selectedDate===launch?read('../edicoes/'+launch+'.json'):null);
          if(!valid(d)||d.data!==selectedDate||!d.noticias[i-1])throw Error();
          const x=d.noticias[i-1];
          box.replaceChildren(tag('p','Jornal Radar Diário · '+fmt(d.data),'eyebrow'),tag('h2',x.titulo),tag('p',x.resumo));
          const refs=tag('p',null,'row');
          refs.append(link(x.url,x.fonte+' ↗'));
          if(x.link)refs.append(link(x.link,x.apoio+' ↗'));
          refs.append(link('../?data='+d.data+'#nota-'+i,'Voltar à notícia →'));
          box.append(refs);
          box.hidden=false;
          document.dispatchEvent(new CustomEvent('radar-nota',{detail:{
            titulo:x.titulo,editoria:x.editoria,nota:x.titulo+' — '+x.resumo,
            fonte:x.fonte+' ('+fmt(x.publicada)+') '+x.url+(x.link?' · '+x.apoio+' '+x.link:''),
            edicao:refs.lastChild.href
          }}));
        }catch{
          box.textContent='A notícia de origem não está disponível. Consulte a edição antes de elaborar a pauta.';
          box.hidden=false;
        }
      },{once:true});
    }
    return;
  }
  if(page==='arquivo'){archive();return}
  function trends(rows) {
    const render=()=>{
      const only=!home&&$('fortes').getAttribute('aria-pressed')==='true';
      const shown=home?rows.slice(0,3):rows.filter(x=>!only||x.alta>=100);
      const list=$('destaques');
      list.replaceChildren(...shown.map(b=>{
        const li=tag('li');
        li.append(tag('span',String(rows.indexOf(b)+1).padStart(2,'0'),'serial'),
          link(base+'pautas/?q='+encodeURIComponent(b.termo),b.termo),tag('span',b.volume,'count'));
        if(!home)li.append(tag('span',b.alta===null?'—':'+'+b.alta.toLocaleString('pt-BR')+'%','up'+(b.alta>=100?' high':'')));
        return li;
      }));
      if(!rows.length)list.append(tag('li','Sem coleta confirmada do Google Trends nesta edição.','note'));
      if(!home)$('nt').textContent=rows.length?shown.length+' de '+rows.length+' tendências':'';
    };
    if(!home){
      const button=$('fortes');
      $('op-buscas').hidden=!rows.length;
      button.onclick=()=>{button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));render()};
    }
    render();
  }
  function article(n,i,main){
    const a=tag('article',null,main?'hero':'');a.id='nota-'+(i+1);
    const p=tag('p',null,'credit'), d=tag('time',fmt(n.publicada));d.dateTime=n.publicada;
    p.append(d,link(n.url,n.fonte+' ↗'));
    if(n.link)p.append(link(n.link,n.apoio+' ↗'));
    a.append(tag('p',n.editoria,'eyebrow'),tag(main?'h2':'h3',n.titulo),tag('p',n.resumo),p);
    const paths=tag('p',null,'story-tools');
    const date=$('data').dateTime;
    const full=link('?data='+date+'#nota-'+(i+1),'Link da notícia');
    const pauta=link('pautas/?data='+date+'&nota='+(i+1),'Criar pauta →');
    paths.append(full,pauta);
    a.append(paths);
    return a;
  }
  function news(rows) {
    let active=area[slugs.indexOf(query.get('editoria'))]||'Todas';
    const categories=['Todas',...area.filter(x=>x===active||rows.some(n=>n.editoria===x))];
    const buttons=categories.map(name=>{
      const b=tag('button',name);
      b.onclick=()=>{
        active=name;
        const u=new URL(location.href);
        u.hash='';
        if(name==='Todas')u.searchParams.delete('editoria');
        else u.searchParams.set('editoria',slugs[area.indexOf(name)]);
        try{history.replaceState(null,'',u.href)}catch{}
        render();
      };
      return b;
    });
    $('filtros').replaceChildren(...buttons);
    function render() {
      const q=normalize($('procura').value);
      const all=active==='Todas'&&!q;
      $('lead').hidden=!all;
      $('chamada').textContent=all?'Nesta edição':(q?'Resultados':active);
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===active)));
      const match=rows.filter(x=>(active==='Todas'||x.editoria===active)&&normalize([x.titulo,x.resumo,x.editoria,x.fonte].join(' ')).includes(q));
      $('noticias').replaceChildren(...match.slice(all?1:0).map(n=>article(n,rows.indexOf(n),false)));
      if(!all)$('principal').replaceChildren();
      else $('principal').replaceChildren(article(rows[0],0,true));
      $('total').textContent=all?'':match.length+(match.length===1?' notícia':' notícias');
      $('vazio').hidden=match.length>0;
      $('vazio').textContent=q?'Nenhuma notícia encontrada. Tente outro termo ou limpe a busca.':'Sem notas nesta editoria na data escolhida. Consulte todas as notícias ou o arquivo.';
    }
    $('procura').oninput=render;
    $('ferramentas').hidden=false;render();
  }
  async function outlook(d) {
    if(home||d.data===launch)return;
    const yesterday=new Date(Date.parse(d.data)-86400000).toISOString().slice(0,10);
    $('sinal').textContent='Verificando a edição anterior…';
    try {
      const prev=await read(raw+yesterday+'.json');
      if(!valid(prev)||prev.data!==yesterday||!prev.buscas.length||!d.buscas.length)throw Error();
      const seen=new Set(prev.buscas.map(b=>normalize(b.termo)));
      const keep=d.buscas.filter(b=>seen.has(normalize(b.termo))).map(x=>x.termo);
      $('sinal').textContent=keep.length?'Para acompanhar amanhã, estes termos apareceram nas duas coletas de '+fmt(yesterday)+' e '+fmt(d.data)+'. '+keep.join(' · ')+'.':'Nenhum termo se repetiu nas duas coletas mais recentes. Ainda não há sinal de continuidade.';
    } catch { $('sinal').textContent='Faltam duas coletas consecutivas válidas para fazer a comparação.' }
  }
  async function paint(d,msg) {
    $('data').dateTime=d.data;
    $('data').textContent=home?new Date(d.data+'T12:00:00Z').toLocaleDateString('pt-BR',{dateStyle:'full',timeZone:'America/Fortaleza'}):fmt(d.data);
    $('hora').textContent=(home?'Fechamento às ':'Coleta às ')+d.hora.replace(':','h')+(home?' · '+d.noticias.length+(d.noticias.length===1?' notícia':' notícias'):' · Horário de Fortaleza');
    $('estado').textContent=msg||(!selectedDate&&d.data<now?'A última edição disponível é de '+fmt(d.data)+'. A edição de hoje ainda não está disponível.':'');
    if(acervo){
      document.title='Axiomas e Diários Oficiais · Radar 360X · '+fmt(d.data);
      $('hora').textContent='';
      await reflection(d);
      if(location.hash==='#axioma-do-dia')feature.scrollIntoView();
      else if(location.hash)document.dispatchEvent(new Event('radar-pronto'));
      return;
    }
    document.title=(home?'Jornal Radar Diário':'Buscas Google')+' 360X · '+fmt(d.data);
    trends(d.buscas);
    outlook(d);
    if(home){
      $('lista-link').href='buscas/?data='+d.data;
      $('permanente').href='?data='+d.data;
      news(d.noticias);
      await reflection(d);
    }
    const hash=location.hash.slice(1);
    if(hash&&$(hash))$(hash).scrollIntoView();
  }
  async function start(){
    const cache=get('ultima');
    let wanted=selectedDate;
    try{
      if(wanted===null){
        const idx=await catalog();
        save('indice',idx);
        wanted=idx[0].data;
        if(valid(cache)&&cache.data>wanted)throw Error('Atualização em andamento');
      }
      if(!dateOK(wanted)||wanted<launch)throw Error('Data fora do arquivo');
      const d=await read(raw+wanted+'.json');
      if(!valid(d)||d.data!==wanted)throw Error('Edição inválida');
      if(!selectedDate)save('ultima',d);
      await paint(d,'');
    }catch{
      const d=valid(cache)&&(!selectedDate||cache.data===selectedDate)?cache:await read(base+'edicoes/'+launch+'.json').catch(()=>null);
      if(selectedDate!==null&&(!valid(d)||d.data!==selectedDate)){
        $('estado').replaceChildren('Edição indisponível para a data solicitada. ',link(base+'arquivo/','Consultar arquivo →'));
        for(const id of ['ir-axioma','axioma-do-dia','lead','noticias','dia','hora','data','permanente','chamada','persistencia'])if($(id))$(id).hidden=true;
        return;
      }
      const msg='Não foi possível consultar a publicação mais recente. Exibindo a cópia de '+fmt(d?.data||launch)+'.';
      if(valid(d))await paint(d,selectedDate?'Exibindo a cópia local desta edição.':msg);else $('estado').textContent=msg;
    }
  }
  start();
})();
