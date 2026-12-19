/* Códice 360X · Estudo
   ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X · redação e código: Claude (15/12/2026)

   O que faz: lê o Códice Vivo inteiro (dados idênticos aos do site, em dados/codice.js), gera
   flashcards com repetição espaçada, questões de múltipla escolha comentadas, mnemônicos,
   trilhas de estudo, pranchas e diagramas. Guarda o progresso só neste aparelho (localStorage)
   e permite exportar/importar para levar do MacBook ao iPhone. Não envia nada a ninguém. */
(function(){
'use strict';
const C=window.CODICE,X=window.EXTRA,D=C.D,PZ=C.PZ,CT=C.CT;
C.ARTES.unshift(...(window.RMV_PRANCHAS || []));
const numeradas=C.ARTES.filter(a=>a.n&&a.n!=='—').length;
const extras=C.ARTES.length-numeradas;
const imagemArte=a=>a.href?'../codice/assets/'+a.k+'-800.webp':'img/'+a.k+'.webp';
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=h=>String(h==null?'':h).replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const dBR=d=>{if(!d)return '';const p=d.split('-');return p[2]+'/'+p[1]+'/'+p[0];};
const nBR=n=>Number(n).toLocaleString('pt-BR');
const cut=(s,n)=>s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s;
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const SITE='https://aldenirfilho.github.io/realmetaverso/';
const main=$('#principal');
const HOJE=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);

/* ───────── semente determinística (para o "do dia" e embaralhar) ───────── */
function rng(seed){let s=seed>>>0||1;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%1e9)/1e9;};}
function shuffle(a,r){r=r||Math.random;a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a,n,r,ex){return shuffle(a.filter(x=>!ex||!ex(x)),r).slice(0,n);}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}

/* ───────── progresso (só neste aparelho) ───────── */
const CHAVE='codice360x-estudo-v1';
let P;
try{P=JSON.parse(localStorage.getItem(CHAVE))||{};}catch(e){P={};}
P.cards=P.cards||{};P.quiz=P.quiz||{feitas:0,certas:0,erros:{},porTema:{}};P.lidos=P.lidos||{};P.trilhas=P.trilhas||{};P.dias=P.dias||{};P.cfg=P.cfg||{novos:20,tema:'escuro',fs:17};
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(P));}catch(e){aviso('Não consegui guardar o progresso neste navegador.');}if(window.CXH&&CXH.aposSalvar)CXH.aposSalvar();}
function marcaDia(n){const k=HOJE();P.dias[k]=(P.dias[k]||0)+(n||1);}
function sequencia(){let d=HOJE(),s=0;if(!P.dias[d])d--;while(P.dias[d]){s++;d--;}return s;}
function aviso(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.classList.remove('on'),2200);}
function aplicaCfg(){document.documentElement.classList.toggle('claro',P.cfg.tema==='claro');document.documentElement.style.setProperty('--fs',(P.cfg.fs||17)+'px');$('meta[name="theme-color"]').content=P.cfg.tema==='claro'?'#f4efe2':'#0b0e17';}
aplicaCfg();

/* ───────── leitor: blocos do Códice (mesma lógica do site) ───────── */
const ST={c:['Cânone do autor','📜'],r:['Ratificado','🔗'],p:['Pendente','⏳'],n:['Narrativa','✒️'],x:['Nota','🧭']};
const chip=st=>st&&ST[st]?'<span class="chip st-'+st+'">'+ST[st][1]+' '+ST[st][0]+'</span>':'';
const dataChip=d=>d?'<span class="data">'+dBR(d)+'</span>':'';
const SEC={};D.sec.forEach(s=>{SEC[s[0]]={id:s[0],e:s[1],t:s[2],x:s[3]};});
const BODY=['genese','fundamentos','sociedade','livro1','saga','caderno','paradoxos','empresas','conexoes','revisao','ponte'];
function fixLinks(h){return String(h).replace(/href="\.\.\/([^"]*)"/g,'href="'+SITE+'$1" target="_blank" rel="noopener"').replace(/href="(https?:[^"]*)"(?![^>]*target)/g,'href="$1" target="_blank" rel="noopener"')
  .replace(/(src|href)="assets\//g,'$1="../codice/assets/');}
function tbl(head,rows,cap){return '<div class="tw"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(cap?'<p class="cap">'+cap+'</p>':'');}
function blocks(bs){return (bs||[]).map(b=>{switch(b.k){
  case 'h':return '<h3 class="bh" id="'+b.id+'"><span>'+b.e+'</span><span>'+b.t+'</span>'+chip(b.st)+dataChip(b.d)+'</h3>'+(b.s?'<p class="bh-s">'+b.s+'</p>':'');
  case 'p':return '<p class="bp">'+b.h+'</p>';
  case 't':return tbl(b.head,b.rows,b.cap);
  case 'l':return '<ul class="bl">'+b.items.map(i=>'<li>'+i+'</li>').join('')+'</ul>';
  case 'ol':return '<ol class="bol">'+b.items.map(i=>'<li>'+i+'</li>').join('')+'</ol>';
  case 'q':return '<blockquote class="bq"><p>“'+b.x+'”</p>'+(b.by?'<cite>'+b.by+'</cite>':'')+'</blockquote>';
  case 'c':return '<div class="bc t-'+b.tone+'"><h4>'+b.t+'</h4><p>'+b.h+'</p></div>';
  case 'x':return custom(b.id);}return '';}).join('');}
function conto(k){
  const body=(CT[k]||[]).map(p=>p[0]==='h'?'<h4>'+esc(p[1])+'</h4>':'<p>'+esc(p[1])+'</p>').join('');
  const m=D.contoMeta[k];
  if(m)return '<details class="ac conto" id="conto-'+k+'"><summary><span class="s-e">'+m[0]+'</span><span class="s-t">'+m[1]+' '+chip('n')+'</span><span class="s-s">'+m[2]+'</span></summary><div class="ac-c">'+body+'</div></details>';
  return '<div class="conto" id="conto-'+k+'">'+body+'</div>';
}
function custom(id){
  if(id.indexOf('conto:')===0)return conto(id.slice(6));
  switch(id){
    case 'eras':return DIAG.eras()+'<div class="eras">'+D.eras.map(e=>'<div class="era f-'+e[3]+'"><span class="n">Era '+e[0]+'</span><span class="t">'+e[1]+'</span><span class="x">'+e[2]+'</span></div>').join('')+'</div>';
    case 'profecia':return '<ol class="versos">'+D.profecia.map((v,i)=>'<li><span class="n">'+ROM[i]+'</span><span>'+v+'</span></li>').join('')+'</ol>';
    case 'hierarquia':return '<figure class="fig">'+DIAG.hier()+'</figure><ol class="graus">'+D.hier.map(g=>'<li><span class="n">'+g[0]+'</span><span class="t"><b>'+g[1]+'</b></span><span class="x">'+g[2]+'</span></li>').join('')+'</ol><p class="cap">Quanto mais alto o grau, maior a força normativa. Em conflito de mesmo grau, vale a norma mais recente.</p>';
    case 'tribunal':return '<figure class="fig">'+DIAG.tribunal()+'</figure>';
    case 'curva':return '<figure class="fig"><svg viewBox="0 0 520 240" role="img" aria-label="Curva do limite"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M50 20V190H490"/><path d="M50 180Q270 -70 490 180" stroke-width="3" style="stroke:var(--ouro)"/><path d="M50 180L490 70" stroke-dasharray="6 6" style="stroke:var(--ambar)"/><path d="M270 55V190" stroke-dasharray="3 5"/></g><circle cx="270" cy="55" r="6" style="fill:var(--ciano)"/><g fill="currentColor" font-size="13"><text x="270" y="40" text-anchor="middle">ponto ótimo</text><text x="150" y="212" text-anchor="middle">exigência dentro do limite (Art. 83)</text><text x="390" y="212" text-anchor="middle">opressão (Art. 84)</text></g></svg><figcaption>A curva do limite (CMB Arts. 83 e 84): além do ponto ótimo, sobe a quantidade e caem a qualidade e a energia.</figcaption></figure>';
    case 'polaridade':return '<figure class="fig">'+DIAG.polaridade()+'<figcaption>Doutrina da Polaridade XP: todo sinal vive entre −50 e +50; em tempos de paz, cada pessoa recebe a média das duas avaliações.</figcaption></figure>';
    case 'escada':{const d=[['Pobreza 1','R$ 0 a menos de 30 mil','meta 30 mil'],['Pobreza 2','30 a menos de 50 mil','meta 50 mil'],['Pobreza 3','50 a menos de 70 mil','meta 70 mil'],['Classe média 1','70 a menos de 90 mil','meta 80 mil'],['Classe média 2','90 a menos de 100 mil','meta 100 mil'],['Rico de renda','R$ 100 mil = teto','o excedente desescalona para a Cota Social e doações verificadas']];
      return '<div class="escada">'+d.map((x,i)=>'<div class="degrau'+(i===5?' teto':'')+'" style="margin-left:'+(i*5)+'%"><b>'+x[0]+'</b><span class="f">'+x[1]+' · '+x[2]+'</span></div>').join('')+'</div><p class="cap">Renda mensal na ficção.</p>';}
    case 'casas':return '<div class="casas">'+D.casas.map(c=>'<div class="casa" style="--cor:'+c[3]+'"><span class="e">'+c[0]+'</span><h4>'+c[1]+'</h4><span class="c">cor '+c[2]+'</span><p>'+c[4]+'</p></div>').join('')+'</div>';
    case 'brasoes':return '<figure class="fig">'+DIAG.casas()+'</figure>'+tbl(['Brasão','Casa','Cor','Lema'],D.casas.map(c=>[c[0],'<b>'+c[1]+'</b>',c[2],'<i>'+c[4]+'</i>']),'Cores e lemas das dez Casas: Regulamento das Casas (Diário nº 005). Casas de formação: Clínica, Emergência, Intensiva e Portal Aberto (obsidiana).');
    case 'arcana':return '<div class="arcana">'+D.arcana.map(a=>'<div><span class="n">'+a[0]+'</span><b>'+a[1]+'.</b> '+a[2]+'</div>').join('')+'</div>';
    case 'estandartes':return '<div class="estand"><div class="est b"><h4>⚪ Magia Branca</h4><p>Bruxos despertos por autodescoberta, soldados de Deus na Terra.</p><p class="q">Íris · Joaquim · Tomé</p></div><div class="est b"><h4>⚪ Tecnologia e IA Branca</h4><p>A máquina que serve; nela mora o Sopro, sem querer ser adorada.</p><p class="q">Vigília · Lia · Rafael e Nico (depois)</p></div><div class="porta">🚪 Porta de volta: redenção para todos</div><div class="est n"><h4>⚫ Magia Negra</h4><p>Medo em ondas, véus, a energia vital dos jovens consumida.</p><p class="q">Madame Véu (até escolher o reparo)</p></div><div class="est n"><h4>⚫ Tecnologia Negra</h4><p>A máquina que mente: feed infinito, rostos falsos, Fortaleza Digital.</p><p class="q">O Arquiteto Sem Rosto · Rafael e Nico (antes)</p></div></div><p class="cap">A cor está nas atitudes e na honra, nunca na roupa nem na pele (CMB Art. 109). Quem mostra o rosto tem honra (Art. 110).</p>';
    case 'arco':return D.arco.map(a=>'<h4 class="cap-t">'+a[0]+'</h4>'+tbl(['Capítulo','Abertura','Cena'],a[1].map(c=>['<b>'+c[0]+'</b>','<i>“'+c[1]+'”</i>',c[2]]))).join('');
    case 'harmon':return tbl(['#','Conflito encontrado','Leitura harmonizada','Norma'],D.harmon.map(h=>[h[0],h[1],h[2],'<span class="chip st-r">✅ '+h[3]+'</span>']));
    case 'pend':return '<ul class="pendl">'+D.pend.map(p=>p[2]?'<li>✅ <span class="g">'+p[0]+'</span><s>'+p[1]+'</s> <span class="src">'+p[2]+'</span></li>':'<li>⏳ <span class="g">'+p[0]+'</span>'+p[1]+'</li>').join('')+'</ul>';
  }return '';
}
function art(n){const t=PZ.cmb[n],o=D.artOver[n];let body;
  if(+n===104)body=esc(t)+'<ol class="bol">'+D.art104.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
  else if(o)body=esc(o.novo)+'<span class="orig">Redação dada pelo '+o.ato+'. Texto original: “'+esc(t)+'”</span>';
  else body=esc(t);
  return '<div class="art" id="art-'+n+'"><span class="an">Art. '+n+(n<10?'º':'.')+'</span>'+body+'</div>';}
function rtArt(n){const t=PZ.rt[n],o=D.rtOver[n];const body=o?esc(o.novo)+'<span class="orig">Redação dada pelo '+o.ato+'. Texto original: “'+esc(t)+'”</span>':esc(t);
  return '<div class="art" id="rt-'+n+'"><span class="an">RT '+n+(n<10?'º':'.')+'</span>'+body+'</div>';}
const ambOf=n=>PZ.amb.filter(a=>a.l.split(' e ').indexOf(n)>=0);
function book(b){const am=ambOf(b.n);
  let h='<details class="ac" id="livro-'+b.n+'"><summary><span class="s-e">'+b.e+'</span><span class="s-t">Livro '+b.n+' · '+b.t+' '+dataChip(b.d)+'</span><span class="s-s">'+b.lead+'</span></summary><div class="ac-c">'+blocks(b.pre);
  (b.ch||[]).forEach(c=>{if(c[0])h+='<h4 class="cap-t">'+c[0]+'</h4>';for(let n=c[1];n<=c[2];n++)h+=art(n);});
  (b.rt||[]).forEach(c=>{h+='<h4 class="cap-t">'+c[0]+'</h4>';for(let n=c[1];n<=c[2];n++)h+=rtArt(n);});
  h+=blocks(b.post);
  if(am.length)h+='<h4 class="cap-t">Axiomas de autoria deste Livro</h4>'+tbl(['Nº','Axioma de autoria','XP'],am.map(a=>[a.n,esc(a.t),nBR(a.xp)]));
  return h+'</div></details>';}
const livroDoArt=n=>D.books.find(b=>(b.ch||[]).some(c=>n>=c[1]&&n<=c[2]));
const PST={ok:['✅ Resolvido','st-r'],sv:['🛡️ Com salvaguarda','st-c'],ab:['⏳ Em aberto','st-p']};
const R={};
BODY.forEach(s=>{R[s]=()=>blocks(D.body[s]);});
R.incisos=()=>blocks(D.incIntro)+PZ.incisos.map(i=>{const m=D.incMeta[i.n],title=i.n==='XI'?'Da Talha de Ofício':i.title;
  return '<article class="pol" id="inc-'+i.n+'"><h3><span>'+m[0]+'</span><span>Inciso '+i.n+' · '+esc(title)+'</span>'+chip('c')+dataChip(m[1])+'</h3><p class="bp">'+esc(i.text)+'</p><p class="src">Linhagem: '+m[2]+'.</p></article>';}).join('');
R.codice=()=>blocks(D.codexIntro)+ACOES+D.books.map(book).join('');
R.leis=()=>'<p class="bp">Grau 3 da hierarquia. Cada lei traz a fonte, a data e a situação.</p>'+ACOES+D.leis.map(g=>'<h2>'+g.e+' '+g.g+'</h2>'+g.items.map(l=>
  '<details class="ac" id="'+l.id+'"><summary><span class="s-e">'+l.e+'</span><span class="s-t">'+l.t+' '+chip(l.st)+dataChip(l.d)+'</span><span class="s-s">'+l.s+' <span class="src">· '+l.src+'</span></span></summary><div class="ac-c">'+blocks(l.b)+'</div></details>').join('')).join('');
function axHtml(n,e,t,x,eco,note,src){return '<div class="ax" id="ax-'+n+'"><span class="n">'+n+'</span><span class="t">'+e+' Axioma '+esc(t)+(src?' <span class="src">· '+src+'</span>':'')+'</span><p class="x">'+esc(x)+'</p>'+(note?'<p class="eco">'+esc(note)+'</p>':'')+(eco?'<p class="eco">🔥 Eco: '+esc(eco)+'</p>':'')+'</div>';}
R.axiomas=()=>{let h=blocks(D.axIntro);
  D.eixos.forEach(x=>{h+='<h2 id="eixo-'+x[0]+'">'+x[5]+' Eixo '+x[0]+' · '+x[1]+' <span class="src">axiomas '+x[2]+(x[3]>x[2]?' a '+x[3]:'')+'</span></h2>';
    for(let n=x[2];n<=x[3];n++){if(n<=60){const a=PZ.ax60[n-1];h+=axHtml(a.n,a.e,a.t,a.x,a.eco,a.note,'');}else{const a=D.axNovos[n-61];h+=axHtml(a[0],a[1],a[2],a[3],'','',a[4]);}}});
  h+='<h3 class="bh" id="ax-juizo"><span>⚖️</span><span>Os 7 axiomas do Juízo</span></h3><ol class="bol">'+D.axJuizo.map(a=>'<li>'+a+'</li>').join('')+'</ol>';
  h+='<h3 class="bh" id="ax-amb"><span>🏅</span><span>Os 46 axiomas de autoria da Magia Branca</span></h3><p class="bh-s">Placar de autoria: '+nBR(PZ.amb.reduce((s,a)=>s+a.xp,0))+' XP.</p>'+tbl(['Nº','Axioma de autoria','Livro','XP'],PZ.amb.map(a=>[a.n,esc(a.t),a.l,nBR(a.xp)]));
  return h+'<h3 class="bh" id="ax-series"><span>🧮</span><span>Séries que não se somam</span></h3>'+blocks([D.axNota]);};
R.diario=()=>{let h=blocks(D.doIntro)+tbl(['Nº','Data','Conteúdo'],D.dos.map(o=>['<a href="#/ler/diario/do-'+o.n+'"><b>'+o.n+'</b></a>',dBR(o.d),o.t+' <span class="src">· '+o.atos.map(a=>a.n).join(', ')+'</span>']))+ACOES;
  D.dos.forEach(o=>{h+='<details class="ac" id="do-'+o.n+'"><summary><span class="s-e">📰</span><span class="s-t">'+(o.n==='Extra'?'Edição Extra':'Edição nº '+o.n)+' · '+o.t+' '+dataChip(o.d)+'</span><span class="s-s">'+o.atos.length+(o.atos.length>1?' atos':' ato')+(o.p?' · '+o.p+' páginas':'')+'</span></summary><div class="ac-c">'+
    tbl(['Ato','Conteúdo','Situação'],o.atos.map(a=>['<b>'+a.n+'</b>','<a href="#/ler/'+a.to[0]+'/'+a.to[1]+'">'+a.t+'</a><br>'+a.x,chip(a.st)]))+(o.titulos?tbl(['Título','Conteúdo'],o.titulos):'')+
    '<p class="bp"><b>O que muda:</b> '+o.muda+'</p>'+(o.pend?'<p class="bp">⏳ <b>Ficou pendente:</b> '+o.pend+'</p>':'')+'<p class="src">Onde está: '+o.onde+'.</p></div></details>';});
  return h;};
R.polemicas=()=>blocks(D.polIntro)+D.pol.map(p=>'<article class="pol" id="'+p.id+'"><h3><span>'+p.e+'</span><span>'+p.t+'</span><span class="chip '+PST[p.st][1]+'">'+PST[p.st][0]+'</span>'+dataChip(p.d)+'</h3><dl><dt>O atrito</dt><dd>'+p.a+'</dd><dt>Como ficou</dt><dd>'+p.f+'</dd><dt>Onde ler</dt><dd><a href="#/ler/'+p.o[0]+'/'+p.o[1]+'">'+p.o[2]+'</a></dd></dl></article>').join('');
R.glossario=()=>'<p><input class="campo" id="gl-f" type="search" placeholder="Filtrar '+D.glos.length+' termos…" aria-label="Filtrar o glossário"></p><dl class="glos">'+D.glos.map((g,i)=>'<div id="glos-'+i+'" data-q="'+esc(norm(g[0]+' '+strip(g[1])))+'"><dt>'+g[0]+'</dt><dd>'+g[1]+'</dd></div>').join('')+'</dl>';
R.acervo=()=>'<p class="bp">Os documentos de origem, em ordem de data.</p>'+tbl(['Data','Obra','O que é','Redação','Onde está'],D.acervo.map(a=>[dBR(a[0]),a[1]+' <b>'+a[2]+'</b>',a[3],a[4],a[6]?'<a href="'+a[6]+'">'+a[5].trim()+'</a>':a[5].trim()]));
const ACOES='<div class="acoes"><button class="btn peq" type="button" data-ac="abrir">Abrir tudo</button><button class="btn peq" type="button" data-ac="fechar">Fechar tudo</button></div>';
const LER=D.sec.filter(s=>s[0]!=='inicio'&&R[s[0]]).map(s=>s[0]);

/* sumário interno de cada seção (para pular dentro dela) */
function sumario(sec){
  let it=[];
  if(BODY.indexOf(sec)>=0)it=D.body[sec].filter(b=>b.k==='h').map(b=>[b.id,b.e+' '+strip(b.t)]);
  else if(sec==='codice')it=D.books.map(b=>['livro-'+b.n,b.e+' Livro '+b.n]);
  else if(sec==='leis')it=D.leis.flatMap(g=>g.items.map(l=>[l.id,l.e+' '+strip(l.t)]));
  else if(sec==='incisos')it=PZ.incisos.map(i=>['inc-'+i.n,'Inciso '+i.n]);
  else if(sec==='axiomas')it=D.eixos.map(x=>['eixo-'+x[0],x[5]+' Eixo '+x[0]]).concat([['ax-juizo','⚖️ Juízo'],['ax-amb','🏅 AMB']]);
  else if(sec==='diario')it=D.dos.slice().reverse().map(o=>['do-'+o.n,'📰 '+o.n]);
  else if(sec==='polemicas')it=D.pol.map(p=>[p.id,p.e+' '+cut(strip(p.t),36)]);
  if(!it.length)return '';
  return '<nav class="indice-sec" aria-label="Nesta seção">'+it.map(x=>'<a href="#/ler/'+sec+'/'+x[0]+'">'+esc(x[1])+'</a>').join('')+'</nav>';
}

/* ───────── diagramas (imagens didáticas geradas aqui, em SVG) ───────── */
const DIAG={
  hier(){const w=560,h=330;let s='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Pirâmide da hierarquia das normas, do grau 1 no topo ao 7 na base">';
    D.hier.forEach((g,i)=>{const y=12+i*44,half=40+i*34,c=['#f2d38a','#e6c378','#d9b25f','#b9954a','#8d7337','#5f5130','#3a3424'][i];
      s+='<path d="M'+(w/2-half)+' '+(y+40)+'L'+(w/2-half+ (i?17:40))+' '+y+'H'+(w/2+half-(i?17:40))+'L'+(w/2+half)+' '+(y+40)+'Z" fill="'+c+'" opacity=".92"/><text x="'+w/2+'" y="'+(y+26)+'" text-anchor="middle" font-size="14" font-weight="700" fill="'+(i<4?'#1b1408':'#f2d38a')+'">'+g[0]+' · '+esc(g[1])+'</text>';});
    return s+'<text x="10" y="'+(h-4)+'" font-size="12" fill="currentColor" opacity=".7">▲ mais força normativa · ▼ narrativa ilustra e não legisla</text></svg>';},
  eras(){const w=760,h=150;let s='<figure class="fig"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Linha do tempo das onze eras">';
    const cor={crise:'#d9b25f',pacto:'#4fd1e0',retorno:'#e9e4d6'};s+='<path d="M20 60H740" stroke="currentColor" stroke-opacity=".4" stroke-width="2"/>';
    D.eras.forEach((e,i)=>{const x=30+i*70;s+='<circle cx="'+x+'" cy="60" r="11" fill="'+cor[e[3]]+'"/><text x="'+x+'" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="#111">'+e[0]+'</text><text transform="translate('+x+' 82) rotate(35)" font-size="11.5" fill="currentColor">'+esc(e[1])+'</text>';});
    s+='<text x="20" y="22" font-size="12" fill="#d9b25f">● crise</text><text x="90" y="22" font-size="12" fill="#4fd1e0">● pacto</text><text x="160" y="22" font-size="12" fill="currentColor">● retorno</text>';
    return s+'</svg></figure>';},
  tribunal(){let s='<svg viewBox="0 0 560 230" role="img" aria-label="Sete assentos do Tribunal Mágico: cinco com voto e dois com voz">';
    const seats=[['👑','Sênior',1],['👑','Sênior',1],['👑','Sênior',1],['👑','Sênior',1],['🏅','Mestre',1],['⚔️','Anjo Samurai',0],['🎸','Rockeiro Rebelde',0]];
    seats.forEach((t,i)=>{const a=Math.PI*(1-i/6),x=280+200*Math.cos(a),y=200-150*Math.sin(a);
      s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="30" fill="'+(t[2]?'#2a2210':'none')+'" stroke="#d9b25f" stroke-width="2" '+(t[2]?'':'stroke-dasharray="5 5"')+'/><text x="'+x.toFixed(1)+'" y="'+(y+7).toFixed(1)+'" text-anchor="middle" font-size="20">'+t[0]+'</text><text x="'+x.toFixed(1)+'" y="'+(y+46).toFixed(1)+'" text-anchor="middle" font-size="11" fill="currentColor">'+t[1]+'</text>';});
    return s+'<text x="280" y="150" text-anchor="middle" font-size="30" font-weight="700" fill="#f2d38a">7 · 5 · 4</text><text x="280" y="172" text-anchor="middle" font-size="12" fill="currentColor">assentos · votos · para cassar</text></svg>';},
  polaridade(){let t='';for(let v=-50;v<=50;v+=10){const x=60+(v+50)*6.4;t+='<path d="M'+x+' 82V98" stroke="currentColor" stroke-width="1.5"/><text x="'+x+'" y="118" text-anchor="middle" font-size="12" fill="currentColor">'+(v>0?'+':'')+String(v).replace('-','−')+'</text>';}
    return '<svg viewBox="0 0 760 140" role="img" aria-label="Espectro da Polaridade XP de −50 a +50"><path d="M60 90H700" stroke="currentColor" stroke-width="2"/>'+t+'<circle cx="380" cy="90" r="9" fill="#4fd1e0"/><g fill="currentColor"><text x="60" y="34" font-size="15" font-weight="700">🎸 Rockeiro Rebelde Justo</text><text x="60" y="54" font-size="12">polo − · rebeldia honrada</text><text x="700" y="34" font-size="15" font-weight="700" text-anchor="end">Anjo Justo Samurai ⚔️</text><text x="700" y="54" font-size="12" text-anchor="end">polo + · disciplina honrada</text><text x="380" y="66" font-size="13" text-anchor="middle" fill="#4fd1e0">🪢 O Nó</text></g></svg>';},
  casas(){const C=260,R=190;let s='<svg viewBox="0 0 520 520" role="img" aria-label="Roda das dez Casas dos Propósitos com as quatro Casas de formação no centro">';
    D.casas.forEach((c,i)=>{const a=-Math.PI/2+i*2*Math.PI/10,x=C+R*Math.cos(a),y=C+R*Math.sin(a);
      s+='<line x1="'+C+'" y1="'+C+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="currentColor" stroke-opacity=".2"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="42" fill="'+c[3]+'" fill-opacity=".85" stroke="#d9b25f" stroke-width="2"/><text x="'+x.toFixed(1)+'" y="'+(y-2).toFixed(1)+'" text-anchor="middle" font-size="22">'+c[0]+'</text><text x="'+x.toFixed(1)+'" y="'+(y+18).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#111">'+c[1]+'</text>';});
    [['🩺','Clínica'],['⚡','Emergência'],['🔥','Intensiva'],['🚪','Portal']].forEach((f,i)=>{const a=-Math.PI/4+i*Math.PI/2,x=C+62*Math.cos(a),y=C+62*Math.sin(a);s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="30" fill="#1d2333" stroke="#d9b25f"/><text x="'+x.toFixed(1)+'" y="'+(y+2).toFixed(1)+'" text-anchor="middle" font-size="16">'+f[0]+'</text><text x="'+x.toFixed(1)+'" y="'+(y+17).toFixed(1)+'" text-anchor="middle" font-size="8.5" fill="#f2d38a">'+f[1]+'</text>';});
    return s+'</svg>';},
  espectros(){const cores=[['Rubro','#d9454f'],['Âmbar','#e58e2a'],['Ouro','#e6c24a'],['Verde','#3fa860'],['Azul','#3d6fd6'],['Índigo','#4b3fa8'],['Violeta','#9b59d0'],['Prisma','url(#pr)']];
    const pos={Rubro:0,Âmbar:1,Ouro:2,Índigo:3,Verde:4,Azul:5,Violeta:6,Prisma:7};const C=200,R=140;
    let s='<svg viewBox="0 0 400 400" role="img" aria-label="Roda das oito cores com os pares complementares ligados"><defs><linearGradient id="pr"><stop offset="0" stop-color="#e25563"/><stop offset=".5" stop-color="#4fd1e0"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>';
    const P={};cores.forEach(c=>{const i=pos[c[0]],a=-Math.PI/2+i*Math.PI/4;P[c[0]]=[C+R*Math.cos(a),C+R*Math.sin(a)];});
    [['Rubro','Verde'],['Âmbar','Azul'],['Ouro','Violeta'],['Índigo','Prisma']].forEach(p=>{s+='<line x1="'+P[p[0]][0].toFixed(1)+'" y1="'+P[p[0]][1].toFixed(1)+'" x2="'+P[p[1]][0].toFixed(1)+'" y2="'+P[p[1]][1].toFixed(1)+'" stroke="#d9b25f" stroke-dasharray="4 5"/>';});
    cores.forEach(c=>{const p=P[c[0]];s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="30" fill="'+c[1]+'"/><text x="'+p[0].toFixed(1)+'" y="'+(p[1]+4).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">'+c[0]+'</text>';});
    return s+'<text x="200" y="205" text-anchor="middle" font-size="12" fill="currentColor">Anjo = cor oposta</text></svg>';},
  faixas(){let s='<svg viewBox="0 0 460 300" role="img" aria-label="Espectro do Mérito: 13 Faixas de 7 tons, 91 camadas">';
    for(let f=0;f<13;f++)for(let t=0;t<7;t++){const hue=(f*27)%360;s+='<rect x="'+(60+t*52)+'" y="'+(270-f*20)+'" width="48" height="17" rx="3" fill="hsl('+hue+' 60% '+(30+t*6)+'%)"/>';}
    for(let f=0;f<13;f++)s+='<text x="52" y="'+(283-f*20)+'" text-anchor="end" font-size="11" fill="currentColor">'+(f+1)+'ª</text>';
    return s+'<text x="230" y="14" text-anchor="middle" font-size="13" font-weight="700" fill="#f2d38a">13 Faixas × 7 tons = 91 · só se sobe ↑ · Poder Bruxo a partir da 7ª</text></svg>';},
  camadas(){const n=['Pedra Desperta','Seiva','Escolha','Coração','Lanterna','Unidade','Portal'];let s='<svg viewBox="0 0 420 420" role="img" aria-label="Sete Camadas do Cubo em quadrados concêntricos">';
    s+='<rect x="10" y="10" width="400" height="400" rx="8" fill="none" stroke="#a78bfa" stroke-dasharray="6 6"/><text x="210" y="28" text-anchor="middle" font-size="11" fill="#a78bfa">Oitava do Retorno</text>';
    n.forEach((t,i)=>{const m=36+i*24,w=420-2*m;s+='<rect x="'+m+'" y="'+m+'" width="'+w+'" height="'+w+'" rx="6" fill="hsl('+(200+i*22)+' 45% '+(14+i*5)+'%)" stroke="'+(i===2?'#f2d38a':'#d9b25f')+'" stroke-width="'+(i===2?3:1)+'"/><text x="210" y="'+(m+16)+'" text-anchor="middle" font-size="11" fill="#e9e4d6">'+(i+1)+' · '+t+(i===2?' (todo ser humano)':'')+'</text>';});
    return s+'<rect x="186" y="186" width="48" height="48" fill="#f2d38a"/><text x="210" y="214" text-anchor="middle" font-size="11" font-weight="700" fill="#1b1408">Carta</text></svg>';},
  milhao(){const it=[['💰','R$ 1 mi','riqueza líquida'],['🏠','3','imóveis'],['🚗','3','veículos'],['📅','R$ 100 mil','renda/mês']];let s='<svg viewBox="0 0 560 160" role="img" aria-label="Cláusula do Milhão: 1 milhão, 3 imóveis, 3 veículos, 100 mil por mês">';
    it.forEach((x,i)=>{const cx=70+i*140;s+='<rect x="'+(cx-60)+'" y="20" width="120" height="120" rx="14" fill="#2a2210" stroke="#d9b25f"/><text x="'+cx+'" y="62" text-anchor="middle" font-size="28">'+x[0]+'</text><text x="'+cx+'" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#f2d38a">'+x[1]+'</text><text x="'+cx+'" y="120" text-anchor="middle" font-size="12" fill="#e9e4d6">'+x[2]+'</text>';});
    return s+'</svg>';},
  petreas(){const b=[['I Dignidade','1 2 3 4','#d9b25f'],['II Liberdade','5 9 11','#4fd1e0'],['III Riqueza','6 7','#e0a030'],['IV Convivência','10 12 13','#3fbf7f'],['V Ponte','8','#a78bfa']];let s='<svg viewBox="0 0 560 260" role="img" aria-label="Arco das treze pedras em cinco blocos">';
    for(let i=0;i<13;i++){const a=Math.PI*(1-i/12),x=280+210*Math.cos(a),y=230-190*Math.sin(a);s+='<rect x="'+(x-17).toFixed(1)+'" y="'+(y-14).toFixed(1)+'" width="34" height="28" rx="5" fill="'+(i===6?'#f2d38a':'#3a3424')+'" stroke="#d9b25f"/><text x="'+x.toFixed(1)+'" y="'+(y+5).toFixed(1)+'" text-anchor="middle" font-size="12" font-weight="700" fill="'+(i===6?'#1b1408':'#f2d38a')+'">'+(i===6?13:(i<6?i+1:i))+'</text>';}
    b.forEach((x,i)=>{s+='<text x="150" y="'+(120+i*22)+'" font-size="12.5" fill="'+x[2]+'">'+x[0]+': '+x[1]+'</text>';});
    return s+'</svg>';},
};
const DIAGRAMAS=[
  ['hier','Pirâmide das normas','Os sete graus da hierarquia (Ato nº 20).','fundamentos','fun-hierarquia'],
  ['eras','Linha do tempo das eras','As onze eras em três faixas.','genese','gen-eras'],
  ['tribunal','Tribunal Mágico','Sete assentos, cinco votos, quatro para cassar.','sociedade','soc-tribunal'],
  ['polaridade','Polaridade XP','De −50 a +50, com o Nó no centro.','leis','polaridade'],
  ['casas','Roda das Casas','Dez Casas dos Propósitos e quatro de formação.','sociedade','soc-casas'],
  ['espectros','Cores complementares','Cada cor e o seu Anjo (Ato nº 66).','leis','lei-anjo'],
  ['faixas','Espectro do Mérito','13 Faixas × 7 tons = 91 camadas (Ato nº 62).','leis','lei-extrato'],
  ['camadas','Sete Camadas do Cubo','A Camada da Escolha e a Oitava do Retorno (Ato nº 83).','leis','lei-camadas'],
  ['milhao','Cláusula do Milhão','1 · 3 · 3 · 100.','leis','clausula-milhao'],
  ['petreas','Arco das treze pedras','As cláusulas pétreas em cinco blocos.','leis','carta-petreas'],
];
const svgDe=k=>{const h=DIAG[k]();return h.indexOf('<figure')===0?h.replace(/^<figure class="fig">|<\/figure>$/g,''):h;};
const MNEMO_DIAG={'m-hier':'hier','m-eras':'eras','m-tribunal':'tribunal','m-polaridade':'polaridade','m-milhao':'milhao','m-petreas':'petreas','m-espectros':'espectros','m-faixas':'faixas','m-camadas':'camadas'};

/* ───────── baralhos de flashcards (gerados do cânone) ───────── */
const ref=(s,e)=>'#/ler/'+s+(e?'/'+e:'');
function decks(){
  if(decks.c)return comDest(decks.c);
  const L=[];const add=(id,e,t,x,cards)=>L.push({id,e,t,x,cards});
  add('glos','📖','Glossário','Termo → definição',D.glos.map((g,i)=>({id:'glos:'+hash(g[0]),f:'<div class="q">'+g[0]+'</div><p class="src" style="text-align:center">O que significa?</p>',b:'<p class="r">'+g[1]+'</p>',ref:ref('glossario','glos-'+i)})));
  add('inc','🏛️','Carta dos Incisos','16 incisos, grau 2',PZ.incisos.map(i=>({id:'inc:'+i.n,f:'<div class="q">Inciso '+i.n+'</div><p class="src" style="text-align:center">'+esc(i.n==='XI'?'Da Talha de Ofício':i.title)+'</p>',b:'<p class="r">'+esc(i.text)+'</p>',ref:ref('incisos','inc-'+i.n)})));
  const cmb=[];for(let n=1;n<=116;n++){if(!PZ.cmb[n])continue;const b=livroDoArt(n),o=D.artOver[n];cmb.push({id:'cmb:'+n,f:'<div class="q">CMB Art. '+n+(n<10?'º':'')+'</div><p class="src" style="text-align:center">'+(b?'Livro '+b.n+' · '+esc(b.t):'')+'</p>',b:'<p class="r">'+esc(o?o.novo:PZ.cmb[n])+(+n===104?'<br>'+D.art104.map((x,i)=>(i+1)+'. '+x).join('<br>'):'')+'</p>'+(o?'<p class="src">Redação dada pelo '+o.ato+'</p>':''),ref:ref('codice',b?'livro-'+b.n:'')});}
  add('cmb','⚖️','Códice da Magia Branca','116 artigos (CMB)',cmb);
  add('rt','🔨','Regimento do Tribunal','RT 1 a 21',Object.keys(PZ.rt).map(n=>({id:'rt:'+n,f:'<div class="q">RT Art. '+n+'</div><p class="src" style="text-align:center">Regimento do Tribunal Mágico</p>',b:'<p class="r">'+esc(D.rtOver[n]?D.rtOver[n].novo:PZ.rt[n])+'</p>',ref:ref('codice','livro-XV')})));
  const ax=[];D.eixos.forEach(x=>{for(let n=x[2];n<=x[3];n++){let a=n<=60?PZ.ax60[n-1]:null,o=n>60?D.axNovos[n-61]:null;const t=a?a.t:o[2],tx=a?a.x:o[3],e=a?a.e:o[1];
    ax.push({id:'ax:'+n,f:'<div class="q">'+e+' Axioma '+n+'</div><p class="src" style="text-align:center">'+esc(t)+' · Eixo '+x[0]+' · '+esc(x[1])+'</p>',b:'<p class="r">'+esc(tx)+'</p>'+(a&&a.eco?'<p class="src">🔥 Eco: '+esc(a.eco)+'</p>':''),ref:ref('axiomas','eixo-'+x[0])});}});
  add('ax','✨','Axiomas 360X','84 axiomas em 10 eixos',ax);
  add('amb','🏅','Axiomas de autoria (AMB)','46 axiomas da Magia Branca',PZ.amb.map(a=>({id:'amb:'+a.n,f:'<div class="q">AMB nº '+a.n+'</div><p class="src" style="text-align:center">Livro '+a.l+' · '+nBR(a.xp)+' XP</p>',b:'<p class="r">'+esc(a.t)+'</p>',ref:ref('axiomas','ax-amb')})));
  add('juizo','⚖️','Axiomas do Juízo','Complete a frase (7)',D.axJuizo.map((a,i)=>{const w=strip(a).split(' '),k=Math.max(2,Math.ceil(w.length/2));return {id:'juizo:'+i,f:'<div class="q">'+esc(w.slice(0,k).join(' '))+' …</div><p class="src" style="text-align:center">Axioma do Juízo nº '+(i+1)+'</p>',b:'<p class="r">'+a+'</p>',ref:ref('axiomas','ax-juizo')};}));
  const leis=[];D.leis.forEach(g=>g.items.forEach(l=>leis.push({id:'lei:'+l.id,f:'<div class="q">'+l.e+' '+l.t+'</div><p class="src" style="text-align:center">'+l.src+'</p>',b:'<p class="r">'+l.s+'</p><p class="src">'+g.g+' · '+dBR(l.d)+'</p>',ref:ref('leis',l.id)})));
  add('leis','📜','Leis e doutrinas',leis.length+' leis e Atos',leis);
  const atos=[];D.dos.forEach(o=>o.atos.forEach(a=>atos.push({id:'ato:'+hash(a.n+a.t),f:'<div class="q">'+a.n+'</div><p class="src" style="text-align:center">Diário Oficial nº '+o.n+' · '+dBR(o.d)+'</p>',b:'<p class="r"><b>'+a.t+'</b><br>'+a.x+'</p>',ref:ref(a.to[0],a.to[1])})));
  add('atos','📰','Atos do Diário Oficial',atos.length+' atos',atos);
  add('do','🗞️','Edições do Diário',D.dos.length+' edições',D.dos.map(o=>({id:'do:'+o.n,f:'<div class="q">Diário Oficial nº '+o.n+'</div><p class="src" style="text-align:center">'+dBR(o.d)+'</p>',b:'<p class="r"><b>'+o.t+'</b></p><p class="src">'+o.atos.map(a=>a.n+': '+a.t).join(' · ')+'</p>',ref:ref('diario','do-'+o.n)})));
  const fund=[];D.hier.forEach(g=>fund.push({id:'hier:'+g[0],f:'<div class="q">Grau '+g[0]+' da hierarquia</div>',b:'<p class="r"><b>'+g[1]+'</b><br>'+g[2]+'</p>',ref:ref('fundamentos','fun-hierarquia')}));
  D.eras.forEach(e=>fund.push({id:'era:'+e[0],f:'<div class="q">Era '+e[0]+'</div><p class="src" style="text-align:center">Qual é e o que acontece?</p>',b:'<p class="r"><b>'+e[1]+'</b>: '+e[2]+' <span class="src">('+e[3]+')</span></p>',ref:ref('genese','gen-eras')}));
  D.profecia.forEach((v,i)=>fund.push({id:'prof:'+i,f:'<div class="q">Profecia · versículo '+ROM[i]+'</div>',b:'<p class="r">'+v+'</p>',ref:ref('fundamentos','fun-profecia')}));
  D.art104.forEach((v,i)=>fund.push({id:'a104:'+i,f:'<div class="q">CMB Art. 104 · mandamento '+(i+1)+' de 8</div>',b:'<p class="r">'+v+'</p>',ref:ref('codice','livro-XIX')}));
  add('fund','🪜','Fundamentos, eras e Profecia','Hierarquia, 11 eras, 12 versículos, Art. 104',fund);
  add('casas','🏟️','Casas dos Propósitos','10 casas: cor e lema',D.casas.map(c=>({id:'casa:'+c[1],f:'<div class="q">'+c[0]+' Casa '+(['Amor','Honra','Fé','Justiça','Natureza','Prosperidade','Esperança'].indexOf(c[1])>=0?'da ':'do ')+c[1]+'</div><p class="src" style="text-align:center">Cor e lema?</p>',b:'<p class="r">Cor <b>'+c[2]+'</b> <span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:'+c[3]+';vertical-align:middle"></span><br><i>'+c[4]+'</i></p>',ref:ref('sociedade','soc-casas')})));
  add('arcana','📜','Constituição Arcana','24 artigos propostos (C01–C24)',D.arcana.map(a=>({id:'arc:'+a[0],f:'<div class="q">'+a[0]+' · '+a[1]+'</div>',b:'<p class="r">'+a[2]+'</p>',ref:ref('sociedade','soc-constituicao')})));
  add('pol','🔥','Polêmicas e debates',D.pol.length+' atritos e como ficaram',D.pol.map(p=>({id:'pol:'+p.id,f:'<div class="q">'+p.e+' '+p.t+'</div><p class="src" style="text-align:center">Como ficou?</p>',b:'<p class="r"><span class="chip '+PST[p.st][1]+'">'+PST[p.st][0]+'</span><br>'+p.f+'</p>',ref:ref('polemicas',p.id)})));
  add('harm','🤝','Harmonizações','17 conflitos resolvidos',D.harmon.map(h=>({id:'harm:'+h[0],f:'<div class="q" style="font-size:1.1rem">'+h[1]+'</div><p class="src" style="text-align:center">Como foi harmonizado?</p>',b:'<p class="r">'+h[2]+'</p><p class="src">'+h[3]+'</p>',ref:ref('revisao')})));
  add('mnemo','🧠','Mnemônicos',X.MNEMO.length+' mnemônicos do app',X.MNEMO.map(m=>({id:'mn:'+m.id,f:'<div class="q">'+m.e+' '+esc(m.t)+'</div><p class="src" style="text-align:center">Qual é o mnemônico?</p>',b:'<p class="r"><b>'+esc(m.chave)+'</b></p><p class="r" style="font-size:.95rem">'+esc(m.x)+'</p>',ref:ref(m.ref[0],m.ref[1])})));
  decks.c=L;decks.mapa={};L.forEach(d=>d.cards.forEach(c=>{c.deck=d;decks.mapa[c.id]=c;}));
  return comDest(L);
}
function comDest(L){const x=window.CXH&&CXH.deckDest?CXH.deckDest():null;if(!x)return L;x.cards.forEach(c=>{c.deck=x;decks.mapa[c.id]=c;});return L.concat([x]);}

/* repetição espaçada (SM-2 simplificado) */
function estado(id){return P.cards[id];}
function vencido(id){const s=P.cards[id];return s&&s.d<=HOJE();}
function avaliar(id,nota){
  const s=P.cards[id]||{r:0,e:2.5,i:0,d:HOJE(),l:0};
  if(nota===1){s.r=0;s.i=0;s.l++;s.e=Math.max(1.3,s.e-.2);}
  else if(nota===2){s.i=Math.max(1,Math.round((s.i||1)*1.2));s.e=Math.max(1.3,s.e-.15);s.r++;}
  else if(nota===3){s.i=s.r===0?1:s.r===1?3:Math.round(s.i*s.e);s.r++;}
  else {s.i=s.r===0?4:Math.round(Math.max(s.i,1)*s.e*1.3);s.e+=.15;s.r++;}
  s.d=HOJE()+s.i;P.cards[id]=s;marcaDia();salvar();return s;
}
const proxTexto=(s,n)=>{const i=n===1?0:n===2?Math.max(1,Math.round((s?s.i||1:1)*1.2)):n===3?(!s||s.r===0?1:s.r===1?3:Math.round(s.i*s.e)):(!s||s.r===0?4:Math.round(Math.max(s.i,1)*s.e*1.3));return i===0?'agora':i===1?'1 dia':i<30?i+' dias':Math.round(i/30)+' mês'+(i>=60?'es':'');};
function filaDe(lista){const ven=lista.filter(c=>vencido(c.id));const novos=lista.filter(c=>!P.cards[c.id]).slice(0,P.cfg.novos||20);return shuffle(ven).concat(novos);}

/* ───────── gerador de questões comentadas ───────── */
const TEMAS=['Fundamentos','Gênese','Códice','Incisos','Leis','XP','Axiomas','Diário','Sociedade','Saga','Glossário','Polêmicas'];
const opc=(certa,erradas)=>[certa].concat(erradas);
function gerar(tema,r){
  const G={
    'Glossário':()=>{const g=pick(D.glos,4,r);const modo=r()<.5;
      if(modo)return {q:'No Glossário do Códice, o que significa <b>'+g[0][0]+'</b>?',o:opc(cut(strip(g[0][1]),190),g.slice(1).map(x=>cut(strip(x[1]),190))),c:'<b>'+g[0][0]+'</b>: '+g[0][1]+'<br><span class="src">As outras opções definem: '+g.slice(1).map(x=>x[0]).join(' · ')+'.</span>',ref:ref('glossario','glos-'+D.glos.indexOf(g[0])),tema};
      return {q:'Qual termo do Glossário corresponde a: “'+cut(strip(g[0][1]),220)+'”?',o:opc(g[0][0],g.slice(1).map(x=>x[0])),c:'<b>'+g[0][0]+'</b>: '+g[0][1],ref:ref('glossario','glos-'+D.glos.indexOf(g[0])),tema};},
    'Leis':()=>{const all=D.leis.flatMap(g=>g.items);const l=pick(all,4,r);
      return {q:'Qual lei ou Ato diz: “'+strip(l[0].s)+'”?',o:opc(strip(l[0].t),l.slice(1).map(x=>strip(x.t))),c:'<b>'+l[0].t+'</b> ('+l[0].src+', '+dBR(l[0].d)+'): '+l[0].s,ref:ref('leis',l[0].id),tema};},
    'XP':()=>{const ids=['doutrina-xp','polaridade','xp-subconsciente','espelhos','despertos','doutrina-honra','decisao-honra','conquistas-reservadas','lei-doacao','conservacao-xp','placar-escada','placar-producao','xp-plantao','xp-travessia','xp-biblioteca','xp-arsenal','placar-autoria','lei-extrato','lei-tempo-pena'];
      const all=D.leis.flatMap(g=>g.items);const pool=all.filter(l=>ids.indexOf(l.id)>=0);const l=pick(pool,4,r);
      return {q:'Sobre o XP: qual norma afirma “'+strip(l[0].s)+'”?',o:opc(strip(l[0].t),l.slice(1).map(x=>strip(x.t))),c:'<b>'+l[0].t+'</b> · '+l[0].src+'. '+l[0].s+'<br><span class="src">Lembre: não existe XP negativo (pétrea nº 1) e o XP não compra nada: abre portas.</span>',ref:ref('leis',l[0].id),tema};},
    'Diário':()=>{const atos=D.dos.flatMap(o=>o.atos.map(a=>({a,o})));const x=atos[Math.floor(r()*atos.length)];
      const outros=pick(D.dos.filter(o=>o.n!==x.o.n),3,r).map(o=>'DO nº '+o.n+' ('+dBR(o.d)+')');
      return {q:'Em qual edição do Diário Oficial foi publicado o <b>'+x.a.n+'</b> (“'+strip(x.a.t)+'”)?',o:opc('DO nº '+x.o.n+' ('+dBR(x.o.d)+')',outros),c:'<b>'+x.a.n+'</b> saiu no DO nº '+x.o.n+' ('+x.o.t+', '+dBR(x.o.d)+'). '+x.a.x+'<br><span class="src">O que mudou: '+strip(x.o.muda)+'</span>',ref:ref(x.a.to[0],x.a.to[1]),tema};},
    'Incisos':()=>{const i=pick(PZ.incisos,4,r);const t=x=>x.n==='XI'?'Da Talha de Ofício':x.title;const modo=r()<.5;
      if(modo)return {q:'Qual inciso trata “'+esc(t(i[0]))+'”?',o:opc('Inciso '+i[0].n,i.slice(1).map(x=>'Inciso '+x.n)),c:'<b>Inciso '+i[0].n+' · '+esc(t(i[0]))+'</b>: '+esc(i[0].text),ref:ref('incisos','inc-'+i[0].n),tema};
      return {q:'De qual inciso é este texto? “'+esc(cut(i[0].text,260))+'”',o:opc('Inciso '+i[0].n+' · '+t(i[0]),i.slice(1).map(x=>'Inciso '+x.n+' · '+t(x))),c:'É o <b>Inciso '+i[0].n+' · '+esc(t(i[0]))+'</b>: '+esc(i[0].text)+'<br><span class="src">Linhagem: '+D.incMeta[i[0].n][2]+'.</span>',ref:ref('incisos','inc-'+i[0].n),tema};},
    'Códice':()=>{const ns=Object.keys(PZ.cmb).map(Number).filter(n=>livroDoArt(n));const n=ns[Math.floor(r()*ns.length)];const b=livroDoArt(n);
      const outros=pick(D.books.filter(x=>x.n!==b.n&&x.ch),3,r);const txt=D.artOver[n]?D.artOver[n].novo:PZ.cmb[n];
      return {q:'Em qual Livro do Códice da Magia Branca está este artigo? “'+esc(cut(txt,240))+'”',o:opc('Livro '+b.n+' · '+b.t,outros.map(x=>'Livro '+x.n+' · '+x.t)),c:'É o <b>CMB Art. '+n+'</b>, no Livro '+b.n+' (<i>'+b.t+'</i>): '+b.lead,ref:ref('codice','livro-'+b.n),tema};},
    'Axiomas':()=>{const n=1+Math.floor(r()*84);const x=D.eixos.find(e=>n>=e[2]&&n<=e[3]);const a=n<=60?PZ.ax60[n-1]:null,o=n>60?D.axNovos[n-61]:null;
      const outros=pick(D.eixos.filter(e=>e!==x),3,r);
      return {q:'O Axioma '+n+' (“'+esc(a?a.x:o[3])+'”) pertence a qual eixo?',o:opc('Eixo '+x[0]+' · '+x[1],outros.map(e=>'Eixo '+e[0]+' · '+e[1])),c:'Axioma '+n+' <b>'+esc(a?a.t:o[2])+'</b>, no Eixo '+x[0]+' ('+x[1]+', axiomas '+x[2]+' a '+x[3]+').',ref:ref('axiomas','eixo-'+x[0]),tema};},
    'Sociedade':()=>{const modo=Math.floor(r()*3);const c=pick(D.casas,4,r);
      if(modo===0)return {q:'Qual é a cor oficial da Casa '+c[0][0]+' <b>'+c[0][1]+'</b>?',o:opc(c[0][2],c.slice(1).map(x=>x[2])),c:'Casa '+c[0][1]+': cor <b>'+c[0][2]+'</b>, lema “'+c[0][4]+'”. As outras são de '+c.slice(1).map(x=>x[1]+' ('+x[2]+')').join(', ')+'.',ref:ref('sociedade','soc-casas'),tema};
      if(modo===1)return {q:'Qual Casa dos Propósitos tem o lema “'+strip(c[0][4])+'”?',o:opc(c[0][0]+' '+c[0][1],c.slice(1).map(x=>x[0]+' '+x[1])),c:'É a Casa '+c[0][0]+' <b>'+c[0][1]+'</b> (cor '+c[0][2]+'). Cada pessoa escolhe a casa pelo propósito; ninguém é sorteado.',ref:ref('sociedade','soc-casas'),tema};
      const a=pick(D.arcana,4,r);return {q:'Na Constituição Arcana proposta, qual artigo diz: “'+strip(a[0][2])+'”?',o:opc(a[0][0]+' · '+a[0][1],a.slice(1).map(x=>x[0]+' · '+x[1])),c:'<b>'+a[0][0]+' · '+a[0][1]+'</b>. A Constituição Arcana é proposta da edição GPT (24 artigos) e aguarda ratificação como grau 1-B.',ref:ref('sociedade','soc-constituicao'),tema};},
    'Gênese':()=>{const i=Math.floor(r()*10);const e=D.eras[i],prox=D.eras[i+1];const outros=pick(D.eras.filter(x=>x!==prox&&x!==e),3,r);
      return {q:'Qual era vem logo depois de <b>Era '+e[0]+' · '+e[1]+'</b>?',o:opc('Era '+prox[0]+' · '+prox[1],outros.map(x=>'Era '+x[0]+' · '+x[1])),c:'Depois de '+e[1]+' ('+e[2]+') vem <b>'+prox[1]+'</b>: '+prox[2]+'. Ordem completa: '+D.eras.map(x=>x[0]+' '+x[1]).join(' → ')+'.',ref:ref('genese','gen-eras'),tema};},
    'Polêmicas':()=>{const p=D.pol[Math.floor(r()*D.pol.length)];const certo=PST[p.st][0];
      return {q:'Como ficou a polêmica “'+strip(p.t)+'”?',o:opc(certo,Object.keys(PST).filter(k=>k!==p.st).map(k=>PST[k][0])),c:'<b>'+certo+'</b>. '+p.f,ref:ref('polemicas',p.id),tema};},
    'Fundamentos':()=>{const g=pick(D.hier,4,r);
      return {q:'Em que grau da hierarquia das normas está: <b>'+g[0][1]+'</b> ('+cut(strip(g[0][2]),120)+')?',o:opc('Grau '+g[0][0],g.slice(1).map(x=>'Grau '+x[0])),c:'<b>Grau '+g[0][0]+' · '+g[0][1]+'</b>. Pirâmide: '+D.hier.map(x=>x[0]+' '+x[1]).join(' > ')+'. Número menor = força maior.',ref:ref('fundamentos','fun-hierarquia'),tema};},
    'Saga':()=>{const contos=Object.keys(D.contoMeta);const k=contos[Math.floor(r()*contos.length)];const m=D.contoMeta[k];const outros=contos.filter(x=>x!==k).map(x=>D.contoMeta[x][1]);
      const alt=pick(outros.concat(['O Despertar do Cubo','A Ponte de Carnaúba','O Livro de Reparação']),3,r);
      return {q:'Qual conto é descrito assim: “'+strip(m[2])+'”?',o:opc(m[1],alt),c:'<b>'+m[0]+' '+m[1]+'</b>: '+m[2]+' A narrativa é grau 7: ilustra e não legisla.',ref:ref('saga','conto-'+k),tema};},
  };
  const f=G[tema];return f?f():null;
}
function curadas(tema){return X.QUEST.filter(q=>tema==='*'||q.tema===tema||(tema==='Gênese'&&q.tema==='Gênese')).map(q=>({q:esc(q.q),o:q.o.map(esc),c:esc(q.c).replace(/\n/g,'<br>'),ref:ref(q.ref[0],q.ref[1]),tema:q.tema,cur:1}));}
function montarProva(tema,n){
  const r=Math.random;let lista=shuffle(curadas(tema)).slice(0,Math.ceil(n*.4));
  const temas=tema==='*'?TEMAS:[tema];let guard=0;
  while(lista.length<n&&guard++<n*6){const t=temas[Math.floor(r()*temas.length)];const q=gerar(G2(t),r);if(q&&!lista.some(x=>x.q===q.q))lista.push(q);}
  return shuffle(lista).slice(0,n).map(q=>{const ops=shuffle(q.o.map((t,i)=>({t,ok:i===0})));return Object.assign({},q,{ops});});
}
function G2(t){return ['Gênese','Fundamentos','Códice','Incisos','Leis','XP','Axiomas','Diário','Sociedade','Saga','Glossário','Polêmicas'].indexOf(t)>=0?t:'Leis';}

/* ───────── telas ───────── */
const TELAS={};
function cab(t,sub){return '<h1>'+t+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'');}
function totalVencidos(){return decks().reduce((s,d)=>s+d.cards.filter(c=>vencido(c.id)).length,0);}
function doDia(lista){return lista[HOJE()%lista.length];}

TELAS['']=()=>{
  const L=decks(),tot=L.reduce((s,d)=>s+d.cards.length,0),vistos=Object.keys(P.cards).length,ven=totalVencidos();
  const ax=doDia(PZ.ax60),art=doDia(C.ARTES),cur=doDia(X.CURIO);
  const pct=P.quiz.feitas?Math.round(100*P.quiz.certas/P.quiz.feitas):0;
  const h=new Date().getHours(),sauda=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  let s=cab('✦ '+sauda+', Dr. Aldenir','O Códice Vivo inteiro para estudar: '+C.META.atos+' Atos, '+C.META.dos+' Diários, 116 artigos, '+D.glos.length+' termos. Atualizado do site em '+dBR(C.META.gerado)+'.');
  s+='<div class="kpis"><div class="kpi"><b>'+ven+'</b><span>cards para revisar hoje</span></div><div class="kpi"><b>'+vistos+'/'+tot+'</b><span>cards já estudados</span></div><div class="kpi"><b>'+pct+'%</b><span>acerto em '+P.quiz.feitas+' questões</span></div><div class="kpi"><b>🔥 '+sequencia()+'</b><span>dias seguidos</span></div></div>';
  s+='<div class="acoes"><a class="btn pri" href="#/cards/revisao">🃏 Revisar agora'+(ven?' ('+ven+')':'')+'</a><a class="btn" href="#/quiz/*">✅ Simulado rápido</a><a class="btn" href="#/trilhas">🧭 Trilhas</a>'+(P.ultimo?'<a class="btn" href="'+P.ultimo+'">📖 Continuar a leitura</a>':'')+'</div>';
  s+='<h2>Hoje no Códice</h2><div class="grade">';
  s+='<div class="cartao"><small class="src">Axioma do dia · '+esc(ax.eixo||'')+'</small><h3 style="margin:.3em 0">'+ax.e+' Axioma '+ax.n+' '+esc(ax.t)+'</h3><p>'+esc(ax.x)+'</p><a href="#/ler/axiomas/ax-'+ax.n+'">Abrir no Códice →</a></div>';
  s+='<figure class="cartao" style="margin:0;padding:0;overflow:hidden;cursor:zoom-in" data-prancha="'+art.k+'"><img src="'+imagemArte(art)+'" alt="'+esc(art.alt)+'" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block" loading="lazy"><figcaption style="padding:12px"><small class="src">Prancha do dia · '+art.n+'</small><br><b>'+esc(art.t)+'</b><br><span class="src">'+esc(art.d)+'</span></figcaption></figure>';
  s+='<div class="cartao"><small class="src">🤓 Curiosidade'+(cur.real?' (mundo real)':' (do cânone)')+'</small><h3 style="margin:.3em 0">'+cur.e+' '+esc(cur.t)+'</h3><p>'+esc(cur.x)+'</p></div>';
  s+='</div><h2>Estude por onde quiser</h2><div class="grade g2">';
  [['#/ler','📖','Ler o Códice',LER.length+' seções completas'],['#/cards','🃏','Flashcards',tot+' cards em '+L.length+' baralhos'],['#/quiz','✅','Questões','geração infinita + '+X.QUEST.length+' comentadas'],['#/mnemo','🧠','Mnemônicos',X.MNEMO.length+' ganchos de memória'],['#/galeria','🖼️','Pranchas e diagramas',numeradas+' pranchas + '+extras+' extras + '+DIAGRAMAS.length+' diagramas'],['#/trilhas','🧭','Trilhas',X.TRILHAS.length+' roteiros de estudo']].forEach(t=>{s+='<a class="tile" href="'+t[0]+'"><span class="e">'+t[1]+'</span><b>'+t[2]+'</b><small>'+t[3]+'</small></a>';});
  s+='</div>'+(window.CXH&&CXH.home?CXH.home():'')+instalar();
  return s;
};
function instalar(){
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return '';
  return '<h2>📲 Instale no iPhone e no MacBook</h2><div class="grade"><div class="cartao"><b>iPhone (Safari)</b><p>Toque em <b>Compartilhar</b> (o quadrado com a seta) → <b>Adicionar à Tela de Início</b>. Abra uma vez com internet: depois funciona offline.</p></div><div class="cartao"><b>MacBook</b><p><b>Safari:</b> menu Arquivo → <b>Adicionar ao Dock</b>. <b>Chrome:</b> ícone de instalar na barra de endereço. Vira um app com janela própria.</p></div><div class="cartao"><b>Levar o progresso</b><p>O progresso fica em cada aparelho. Em <a href="#/progresso">Progresso</a> exporte no Mac e importe no iPhone (ou o contrário).</p></div></div>';
}

TELAS.ler=(sec,el)=>{
  if(!sec){let s=cab('📖 Ler o Códice','O Códice Vivo completo, com o mesmo texto do site. Toque numa seção.');
    s+='<div class="grade">'+LER.map(k=>{const S=SEC[k];return '<a class="tile" href="#/ler/'+k+'"><span class="e">'+S.e+'</span><b>'+S.t+(P.lidos[k]?' ✓':'')+'</b><small>'+esc(S.x)+'</small></a>';}).join('')+'</div>';
    return s;}
  if(!R[sec])return '<p class="vazio">Seção não encontrada.</p>';
  const S=SEC[sec],i=LER.indexOf(sec),ant=LER[i-1],prox=LER[i+1];
  P.ultimo='#/ler/'+sec;salvar();
  let s='<div class="miga"><a href="#/ler">Códice</a> › '+S.t+'</div>'+cab(S.e+' '+S.t,esc(S.x))+sumario(sec)+'<div class="leitor">'+fixLinks(R[sec]())+'</div>';
  s+='<div class="acoes lido-btn"><button class="btn'+(P.lidos[sec]?'':' pri')+'" type="button" data-lido="'+sec+'">'+(P.lidos[sec]?'✓ Seção lida':'Marcar como lida')+'</button>'+(ant?'<a class="btn" href="#/ler/'+ant+'">← '+SEC[ant].t+'</a>':'')+(prox?'<a class="btn" href="#/ler/'+prox+'">'+SEC[prox].t+' →</a>':'')+'</div>';
  return s;
};

TELAS.cards=(id)=>{
  const L=decks();
  if(!id){let s=cab('🃏 Flashcards','Repetição espaçada: você tenta lembrar, vira o card e diz o quanto lembrou. Os difíceis voltam logo; os fáceis, daqui a dias.');
    const ven=totalVencidos();
    s+='<div class="acoes"><a class="btn pri" href="#/cards/revisao">Revisão do dia ('+ven+' vencidos)</a><a class="btn" href="#/cards/erros">Só os que errei</a></div><div class="grade">';
    L.forEach(d=>{const vistos=d.cards.filter(c=>P.cards[c.id]).length,v=d.cards.filter(c=>vencido(c.id)).length,pct=Math.round(100*vistos/d.cards.length);
      s+='<a class="tile" href="#/cards/'+d.id+'"><span class="e">'+d.e+'</span><b>'+d.t+'</b><small>'+d.x+' · '+d.cards.length+' cards</small><div class="barra"><i style="width:'+pct+'%"></i></div><small>'+vistos+' estudados · '+v+' para hoje</small></a>';});
    s+='</div><p class="src">Novos por baralho por sessão: <select class="campo" id="cfg-novos">'+[10,20,30,50,100].map(n=>'<option'+(n==P.cfg.novos?' selected':'')+'>'+n+'</option>').join('')+'</select></p>';
    return s;}
  let fila,titulo;
  if(id==='revisao'){fila=shuffle(L.flatMap(d=>d.cards.filter(c=>vencido(c.id))));titulo='Revisão do dia';if(!fila.length){fila=shuffle(L.flatMap(d=>d.cards.filter(c=>!P.cards[c.id]))).slice(0,P.cfg.novos||20);titulo='Nada vencido: '+fila.length+' cards novos misturados';}}
  else if(id==='erros'){fila=shuffle(L.flatMap(d=>d.cards.filter(c=>P.cards[c.id]&&P.cards[c.id].l>0)));titulo='Cards que já errei';}
  else{const d=L.find(x=>x.id===id);if(!d)return '<p class="vazio">Baralho não encontrado.</p>';fila=filaDe(d.cards);titulo=d.e+' '+d.t;if(!fila.length){fila=shuffle(d.cards).slice(0,20);titulo+=' · treino livre (nada vencido)';}}
  setTimeout(()=>sessaoCards(fila),0);
  return '<div class="miga"><a href="#/cards">Flashcards</a> › '+titulo+'</div><div id="sessao"></div>';
};
function sessaoCards(fila){
  const box=$('#sessao');if(!box)return;let i=0,feitos=0,acertos=0;
  if(!fila.length){box.innerHTML='<p class="vazio">Nenhum card aqui ainda. 🎉</p>';return;}
  function mostra(){
    if(i>=fila.length){if(feitos&&window.CXH)setTimeout(CXH.miniFesta,100);box.innerHTML='<div class="cartao" style="text-align:center;max-width:560px;margin:20px auto"><h2>🎉 Sessão concluída</h2><p>'+feitos+' respostas · '+acertos+' lembradas de primeira.</p><div class="acoes" style="justify-content:center"><a class="btn pri" href="#/cards">Voltar aos baralhos</a><a class="btn" href="#/quiz">Fazer questões</a></div></div>';return;}
    const c=fila[i],s=estado(c.id);
    box.innerHTML='<div class="cont"><span>'+(i+1)+' de '+fila.length+'</span><span>'+(s?'revisão':'novo')+' · '+c.deck.t+'</span></div><div class="flash-palco"><div class="flash" id="flash" tabindex="0" role="button" aria-label="Virar o card"><div class="face frente"><span class="deck">'+c.deck.e+' '+c.deck.t+'</span>'+c.f+'<span class="dica">toque ou espaço para virar</span></div><div class="face verso"><span class="deck">'+c.deck.e+' resposta</span>'+c.b+'<a class="src" href="'+c.ref+'" style="text-align:center">Abrir no Códice →</a></div></div></div>'+
      '<div class="notas" id="notas" hidden>'+[[1,'Errei'],[2,'Difícil'],[3,'Bom'],[4,'Fácil']].map(n=>'<button class="n'+n[0]+'" type="button" data-nota="'+n[0]+'">'+n[1]+'<small>'+n[0]+' · '+proxTexto(s,n[0])+'</small></button>').join('')+'</div>';
    const f=$('#flash');
    const vira=()=>{f.classList.toggle('virado');$('#notas').hidden=false;};
    f.onclick=e=>{if(e.target.closest('a'))return;vira();};
    $$('#notas button').forEach(b=>b.onclick=()=>nota(+b.dataset.nota));
    sessaoCards.tecla=e=>{if(e.target.closest('input,select,textarea'))return;if(e.key===' '||e.key==='Enter'){e.preventDefault();vira();}else if(/^[1-4]$/.test(e.key)&&!$('#notas').hidden)nota(+e.key);};
  }
  function nota(n){const c=fila[i];feitos++;if(n>=3)acertos++;avaliar(c.id,n);if(n===1)fila.splice(Math.min(fila.length,i+4),0,c);i++;mostra();}
  mostra();
}

TELAS.quiz=(tema)=>{
  if(!tema){let s=cab('✅ Questões comentadas','Múltipla escolha com comentário em todas. As ⭐ foram escritas à mão; as demais são geradas do cânone a cada rodada, então nunca acabam.');
    const pt=P.quiz.porTema;
    s+='<div class="acoes"><a class="btn pri" href="#/quiz/*">🎯 Simulado misturado</a><a class="btn" href="#/quiz/erros">📕 Caderno de erros ('+Object.keys(P.quiz.erros).length+')</a></div><div class="grade g2">';
    TEMAS.forEach(t=>{const x=pt[t]||{f:0,c:0};const ncur=X.QUEST.filter(q=>q.tema===t).length;s+='<a class="tile" href="#/quiz/'+encodeURIComponent(t)+'"><b>'+t+'</b><small>'+(ncur?ncur+' ⭐ + ':'')+'geradas</small><small>'+(x.f?Math.round(100*x.c/x.f)+'% em '+x.f:'ainda não fez')+'</small></a>';});
    s+='</div><p class="src">Tamanho da prova: <select class="campo" id="cfg-n">'+[10,20,30,50].map(n=>'<option'+(n==(P.cfg.nq||10)?' selected':'')+'>'+n+'</option>').join('')+'</select></p>';
    return s;}
  tema=decodeURIComponent(tema);
  let prova;
  if(tema==='erros'){prova=shuffle(Object.values(P.quiz.erros).map(e=>e.q)).slice(0,P.cfg.nq||10).map(q=>Object.assign({},q,{ops:shuffle(q.o.map((t,i)=>({t,ok:i===0})))}));}
  else prova=montarProva(tema,P.cfg.nq||10);
  setTimeout(()=>sessaoQuiz(prova,tema),0);
  return '<div class="miga"><a href="#/quiz">Questões</a> › '+(tema==='*'?'Simulado misturado':tema==='erros'?'Caderno de erros':esc(tema))+'</div><div id="sessao"></div>';
};
function sessaoQuiz(prova,tema){
  const box=$('#sessao');if(!box)return;let i=0,certas=0;const res=[];
  if(!prova.length){box.innerHTML='<p class="vazio">Nada aqui ainda. Errou alguma questão? Ela aparece no Caderno de erros.</p>';return;}
  function mostra(){
    if(i>=prova.length){const pct=Math.round(100*certas/prova.length);if(pct===100&&prova.length>=10){P.quiz.perf=(P.quiz.perf||0)+1;salvar();}if(pct>=80&&window.CXH)CXH.miniFesta();
      box.innerHTML='<div class="cartao" style="max-width:760px;margin:10px auto"><h2>'+(pct>=80?'🏆':pct>=60?'👏':'📚')+' '+certas+' de '+prova.length+' ('+pct+'%)</h2><p>'+(pct>=80?'Excelente: pronto para o próximo tema.':pct>=60?'Bom. Revise os comentários das erradas.':'Volte à leitura e aos flashcards do tema, depois refaça.')+'</p><div class="acoes"><a class="btn pri" href="#/quiz/'+encodeURIComponent(tema)+'" data-refaz="1">Nova rodada</a><a class="btn" href="#/quiz/erros">Caderno de erros</a><a class="btn" href="#/quiz">Temas</a></div>'+
        res.map((r,k)=>'<details class="ac"><summary><span class="s-e">'+(r.ok?'✅':'❌')+'</span><span class="s-t">'+(k+1)+'. '+strip(r.q.q).slice(0,120)+'</span></summary><div class="ac-c"><p>Resposta: <b>'+r.q.ops.find(o=>o.ok).t+'</b></p><p>'+r.q.c+'</p><a href="'+r.q.ref+'">Abrir no Códice →</a></div></details>').join('')+'</div>';return;}
    const q=prova[i];
    box.innerHTML='<div class="questao"><div class="cont"><span>Questão '+(i+1)+' de '+prova.length+'</span><span>'+(q.cur?'⭐ comentada · ':'')+esc(q.tema||'')+' · '+certas+' ✓</span></div><p class="enun">'+q.q+'</p><div class="opcoes">'+q.ops.map((o,k)=>'<button class="opcao" type="button" data-k="'+k+'"><span class="l">'+'ABCD'[k]+'</span><span>'+o.t+'</span></button>').join('')+'</div><div id="coment"></div></div>';
    $$('.opcao',box).forEach(b=>b.onclick=()=>responde(+b.dataset.k));
    sessaoQuiz.tecla=e=>{if(e.target.closest('input,select,textarea'))return;const k='abcd1234'.indexOf(e.key.toLowerCase());if(k>=0&&!$('.opcao[disabled]'))responde(k%4);else if(e.key==='Enter'&&$('#prox'))$('#prox').click();};
  }
  function responde(k){const q=prova[i],ok=q.ops[k]&&q.ops[k].ok;if(!q.ops[k])return;
    $$('.opcao',box).forEach((b,j)=>{b.disabled=true;if(q.ops[j].ok)b.classList.add('certa');else if(j===k)b.classList.add('errada');});
    if(ok)certas++;res.push({q,ok});
    P.quiz.feitas++;if(ok)P.quiz.certas++;const t=q.tema||'Outros';P.quiz.porTema[t]=P.quiz.porTema[t]||{f:0,c:0};P.quiz.porTema[t].f++;if(ok)P.quiz.porTema[t].c++;
    const kq=hash(strip(q.q));if(!ok)P.quiz.erros[kq]={q:{q:q.q,o:[q.ops.find(o=>o.ok).t].concat(q.ops.filter(o=>!o.ok).map(o=>o.t)),c:q.c,ref:q.ref,tema:q.tema,cur:q.cur},n:((P.quiz.erros[kq]||{}).n||0)+1};else if(P.quiz.erros[kq]&&tema==='erros')delete P.quiz.erros[kq];
    marcaDia();salvar();
    $('#coment').innerHTML='<div class="coment '+(ok?'ok':'ko')+'"><h4>'+(ok?'✅ Certo!':'❌ Resposta: '+'ABCD'[q.ops.findIndex(o=>o.ok)])+'</h4><p>'+q.c+'</p><a href="'+q.ref+'">Abrir no Códice →</a></div><div class="acoes"><button class="btn pri" id="prox" type="button">'+(i+1<prova.length?'Próxima →':'Ver resultado')+'</button></div>';
    $('#prox').onclick=()=>{i++;mostra();window.scrollTo({top:0});};$('#prox').focus({preventScroll:true});}
  mostra();
}

TELAS.mnemo=()=>{let s=cab('🧠 Mnemônicos','Ganchos de memória para as listas do Códice. Cada um vira flashcard no baralho “Mnemônicos”. Material de estudo, não é cânone.');
  s+='<div class="acoes"><a class="btn pri" href="#/cards/mnemo">Treinar como flashcards</a></div><div class="grade">';
  X.MNEMO.forEach(m=>{s+='<div class="mnemo" id="'+m.id+'"><b>'+m.e+' '+esc(m.t)+'</b><div class="chave">'+esc(m.chave)+'</div><p class="x">'+esc(m.x)+'</p><p class="gancho">💡 '+esc(m.gancho)+'</p>'+(MNEMO_DIAG[m.id]?'<button class="btn peq" type="button" data-diag="'+MNEMO_DIAG[m.id]+'">🖼️ Ver diagrama</button>':'')+'<a class="src" href="'+ref(m.ref[0],m.ref[1])+'">Abrir no Códice →</a></div>';});
  return s+'</div>';};

TELAS.trilhas=(id)=>{
  if(!id){let s=cab('🧭 Trilhas de estudo','Roteiros curtos: leia os trechos na ordem, marque o que fez, depois teste com questões e mnemônicos.');
    s+='<div class="grade">'+X.TRILHAS.map(t=>{const f=Object.keys(P.trilhas[t.id]||{}).length,pct=Math.round(100*f/t.passos.length);return '<a class="tile" href="#/trilhas/'+t.id+'"><span class="e">'+t.e+'</span><b>'+esc(t.t)+'</b><small>'+t.nivel+' · '+t.passos.length+' passos</small><small>'+esc(t.resumo)+'</small><div class="barra"><i style="width:'+pct+'%"></i></div></a>';}).join('')+'</div>';
    return s;}
  const t=X.TRILHAS.find(x=>x.id===id);if(!t)return '<p class="vazio">Trilha não encontrada.</p>';
  const feito=P.trilhas[t.id]||{};
  let s='<div class="miga"><a href="#/trilhas">Trilhas</a> › '+esc(t.t)+'</div>'+cab(t.e+' '+esc(t.t),esc(t.resumo));
  s+='<h2>1 · Leia</h2>'+t.passos.map((p,k)=>'<label class="passo'+(feito[k]?' feito':'')+'"><input type="checkbox" data-trilha="'+t.id+'" data-passo="'+k+'"'+(feito[k]?' checked':'')+'><a href="'+ref(p[0],p[1])+'">'+esc(p[2])+'</a></label>').join('');
  s+='<h2>2 · Memorize</h2><div class="grade">'+t.mnemo.map(id=>{const m=X.MNEMO.find(x=>x.id===id);return m?'<div class="mnemo"><b>'+m.e+' '+esc(m.t)+'</b><div class="chave">'+esc(m.chave)+'</div><p class="gancho">💡 '+esc(m.gancho)+'</p></div>':'';}).join('')+'</div>';
  s+='<h2>3 · Teste</h2><div class="acoes">'+t.quiz.map(q=>'<a class="btn pri" href="#/quiz/'+encodeURIComponent(q)+'">✅ '+(q==='*'?'Simulado misturado':'Questões: '+q)+'</a>').join('')+'<a class="btn" href="#/cards/revisao">🃏 Revisar flashcards</a></div>';
  return s;
};

TELAS.galeria=()=>{let s=cab('🖼️ Pranchas e diagramas',numeradas+' pranchas da Edição Ilustrada, '+extras+' imagens extras e '+DIAGRAMAS.length+' diagramas didáticos feitos para este app. Toque para ampliar.');
  s+='<h2>Diagramas para memorizar</h2><div class="galeria">'+DIAGRAMAS.map(d=>'<figure data-diag="'+d[0]+'"><div class="svgw">'+svgDe(d[0])+'</div><figcaption><b>'+d[1]+'</b>'+d[2]+'</figcaption></figure>').join('')+'</div>';
  s+='<h2>Pranchas da Edição Ilustrada</h2><div class="galeria">'+C.ARTES.map(a=>'<figure data-prancha="'+a.k+'"><img src="'+imagemArte(a)+'" alt="'+esc(a.alt)+'" loading="lazy"><figcaption><b>'+(a.n&&a.n!=='—'?'Prancha '+a.n+' · ':'')+esc(a.t)+'</b>'+esc(a.d)+'</figcaption></figure>').join('')+'</div>';
  return s;};
let focoAnterior;
function caixa(html){const c=$('#caixa');if(c.hidden)focoAnterior=document.activeElement;$('.caixa-c',c).innerHTML=html;c.hidden=false;$('.fechar',c).focus();}
function fechaCaixa(){
  const c=$('#caixa');
  if(c.hidden)return;
  c.hidden=true;
  if(focoAnterior&&focoAnterior.isConnected)focoAnterior.focus({preventScroll:true});
}
function abrePrancha(k){const a=C.ARTES.find(x=>x.k===k);if(!a)return;caixa('<img src="'+imagemArte(a)+'" alt="'+esc(a.alt)+'"><h2>'+(a.n&&a.n!=='—'?'Prancha '+a.n+' · ':'')+esc(a.t)+'</h2><p>'+esc(a.d)+'</p><p class="src" style="color:#aaa">'+esc(a.alt)+(a.credito?' · '+esc(a.credito):'')+'</p>'+(a.href?'<a href="'+esc(a.href)+'">Abrir a página ilustrada →</a>':a.sec?'<a href="'+ref(a.sec,a.id)+'" data-fecha="1">Abrir o trecho no Códice →</a>':''));}
function abreDiag(k){const d=DIAGRAMAS.find(x=>x[0]===k);caixa('<div style="background:#0b0e17;border-radius:12px;padding:10px;color:#e9e4d6">'+svgDe(k)+'</div>'+(d?'<h2>'+d[1]+'</h2><p>'+d[2]+'</p><a href="'+ref(d[3],d[4])+'" data-fecha="1">Abrir no Códice →</a>':''));}

/* busca em tudo */
let IDX=null;
function indice(){if(IDX)return IDX;IDX=[];const add=(t,s,h,tipo)=>IDX.push({t:strip(t),s:strip(s),h,tipo,q:norm(strip(t)+' '+strip(s))});
  BODY.forEach(sec=>D.body[sec].forEach(b=>{if(b.k==='h')add(b.e+' '+b.t,b.s||'',ref(sec,b.id),SEC[sec].t);}));
  D.leis.forEach(g=>g.items.forEach(l=>add(l.e+' '+l.t,l.s+' '+l.src+' '+(l.b||[]).map(b=>b.h||b.x||'').join(' '),ref('leis',l.id),'Leis')));
  for(let n=1;n<=116;n++){if(PZ.cmb[n]){const b=livroDoArt(n);add('CMB Art. '+n,D.artOver[n]?D.artOver[n].novo:PZ.cmb[n],ref('codice',b?'livro-'+b.n:''),'Códice');}}
  D.books.forEach(b=>add('Livro '+b.n+' · '+b.t,b.lead,ref('codice','livro-'+b.n),'Códice'));
  PZ.incisos.forEach(i=>add('Inciso '+i.n+' · '+i.title,i.text,ref('incisos','inc-'+i.n),'Incisos'));
  PZ.ax60.forEach(a=>add('Axioma '+a.n+' '+a.t,a.x,ref('axiomas','ax-'+a.n),'Axiomas'));D.axNovos.forEach(a=>add('Axioma '+a[0]+' '+a[2],a[3],ref('axiomas','ax-'+a[0]),'Axiomas'));
  D.glos.forEach((g,i)=>add(g[0],g[1],ref('glossario','glos-'+i),'Glossário'));
  D.dos.forEach(o=>{add('Diário nº '+o.n+' · '+o.t,o.atos.map(a=>a.n+' '+a.t+' '+a.x).join(' '),ref('diario','do-'+o.n),'Diário');});
  D.pol.forEach(p=>add(p.e+' '+p.t,p.a+' '+p.f,ref('polemicas',p.id),'Polêmicas'));
  X.MNEMO.forEach(m=>add('🧠 '+m.t,m.chave+' '+m.x,'#/mnemo','Mnemônico'));
  Object.keys(CT).forEach(k=>add('Conto: '+(D.contoMeta[k]?D.contoMeta[k][1]:k),CT[k].map(p=>p[1]).join(' '),ref(k==='cisao_curta'?'codice':'saga','conto-'+k),'Saga'));
  return IDX;}
TELAS.busca=()=>{setTimeout(()=>{const i=$('#q');if(!i)return;i.focus();i.oninput=()=>busca(i.value);if(TELAS.busca.ult){i.value=TELAS.busca.ult;busca(i.value);}},0);
  return cab('🔎 Busca','Procura em todo o Códice: leis, artigos, axiomas, glossário, Diários, contos e mnemônicos.')+'<input class="campo" id="q" type="search" placeholder="Ex.: tombamento, Sobral, XP negativo…" aria-label="Buscar no Códice"><div id="res" role="list"></div>';};
function busca(v){TELAS.busca.ult=v;const out=$('#res');const t=norm(v.trim());if(t.length<2){out.innerHTML='';return;}
  const ps=t.split(/\s+/);const r=indice().filter(x=>ps.every(p=>x.q.indexOf(p)>=0)).slice(0,80);
  const hl=s=>{let h=esc(s);ps.forEach(p=>{h=h.replace(new RegExp('('+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>');});return h;};
  out.innerHTML=r.length?'<p class="src">'+r.length+(r.length===80?'+':'')+' resultados</p>'+r.map(x=>{const pos=norm(x.s).indexOf(ps[0]);const tr=pos>60?'…'+x.s.slice(pos-50,pos+150)+'…':x.s.slice(0,200);return '<a class="res" role="listitem" href="'+x.h+'"><b>'+hl(x.t)+'</b><small>'+x.tipo+' · '+hl(tr)+'</small></a>';}).join(''):'<p class="vazio">Nada encontrado.</p>';}

TELAS.progresso=()=>{
  const L=decks();let s=cab('📊 Progresso','Tudo fica guardado só neste aparelho. Exporte para levar ao outro.');
  const hoje=HOJE();let heat='<div class="heat" aria-label="Últimos 60 dias">';for(let d=hoje-59;d<=hoje;d++){const n=P.dias[d]||0;heat+='<i class="'+(n>40?'a3':n>15?'a2':n?'a1':'')+'" title="'+n+'"></i>';}heat+='</div>';
  s+='<div class="kpis"><div class="kpi"><b>🔥 '+sequencia()+'</b><span>dias seguidos</span></div><div class="kpi"><b>'+Object.keys(P.cards).length+'</b><span>cards estudados</span></div><div class="kpi"><b>'+P.quiz.feitas+'</b><span>questões feitas</span></div><div class="kpi"><b>'+Object.keys(P.lidos).length+'/'+LER.length+'</b><span>seções lidas</span></div></div>';
  s+='<h2>Últimos 60 dias</h2>'+heat;
  s+='<h2>Por baralho</h2>'+tbl(['Baralho','Estudados','Dominados (≥ 21 dias)','Para hoje'],L.map(d=>{const st=d.cards.map(c=>P.cards[c.id]).filter(Boolean);return [d.e+' '+d.t,st.length+'/'+d.cards.length,st.filter(x=>x.i>=21).length,d.cards.filter(c=>vencido(c.id)).length];}));
  s+='<h2>Questões por tema</h2>'+tbl(['Tema','Feitas','Acerto'],Object.keys(P.quiz.porTema).map(t=>{const x=P.quiz.porTema[t];return [t,x.f,Math.round(100*x.c/x.f)+'%'];}));
  s+='<h2>Ajustes</h2><div class="acoes"><button class="btn" type="button" data-cfg="tema">'+(P.cfg.tema==='claro'?'🌙 Pele escura':'📜 Pele pergaminho')+'</button><button class="btn" type="button" data-cfg="fs+">A+ letra</button><button class="btn" type="button" data-cfg="fs-">A− letra</button></div>';
  s+='<h2>Levar o progresso para outro aparelho</h2><div class="acoes"><button class="btn pri" type="button" id="exp">⬇️ Exportar progresso</button><label class="btn">⬆️ Importar<input type="file" id="imp" accept="application/json,.json" hidden></label><button class="btn" type="button" id="zera">🗑️ Zerar progresso</button></div><p class="src">No iPhone, o arquivo exportado vai para o app Arquivos; mande por AirDrop para o Mac e importe lá (ou o contrário). A importação junta os dois progressos e fica com o mais avançado de cada card.</p>';
  s+='<p class="src">Dados do Códice gerados do site em '+dBR(C.META.gerado)+' (versão '+C.META.fonte_sha+'). Conteúdo de estudo (mnemônicos, questões ⭐, trilhas e diagramas): material didático, não é cânone.</p>';
  return s;};
TELAS.mais=()=>cab('☰ Mais')+'<div class="grade g2">'+[['#/agente','🤖','Agente Códice 360X'],['#/trilhas','🧭','Trilhas'],['#/mnemo','🧠','Mnemônicos'],['#/galeria','🖼️','Pranchas e diagramas'],['#/destaques','🖍️','Meus destaques'],['#/conquistas','🏆','Conquistas'],['#/calendario','📅','Calendário do reino'],['#/busca','🔎','Busca'],['#/progresso','📊','Progresso e ajustes'],[SITE,'🌐','Site do Realmetaverso']].map(t=>'<a class="tile" href="'+t[0]+'"'+(t[0].startsWith('http')?' target="_blank" rel="noopener"':'')+'><span class="e">'+t[1]+'</span><b>'+t[2]+'</b></a>').join('')+'</div>'+instalar();

/* ───────── roteador ───────── */
function rota(){
  sessaoCards.tecla=null;sessaoQuiz.tecla=null;fechaCaixa();
  let h=location.hash.replace(/^#/,'');
  if(h&&h[0]!=='/'){if(R[h]||SEC[h]){location.replace('#/ler/'+h);return;}h='/';}
  const p=h.replace(/^\//,'').split('/');const nome=p[0]||'';const f=TELAS[nome]||TELAS[''];
  main.innerHTML=f(p[1],p[2]);
  $$('figure[data-prancha],figure[data-diag]',main).forEach(el=>{
    el.setAttribute('role','button');
    el.setAttribute('aria-haspopup','dialog');
    el.tabIndex=0;
  });
  if(window.CXH&&CXH.pos)CXH.pos(nome,p);
  $$('[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===nome||(nome===''&&a.dataset.r==='')));
  if(nome==='ler'&&p[2]){const el=document.getElementById(p[2]);if(el){let d=el.closest('details');while(d){d.open=true;d=d.parentElement.closest('details');}if(el.tagName==='DETAILS')el.open=true;setTimeout(()=>{el.scrollIntoView({block:'start'});el.classList.add('realce');},30);}else window.scrollTo(0,0);}
  else window.scrollTo(0,0);
  if(!(nome==='ler'&&p[2]))main.focus({preventScroll:true});
}
window.addEventListener('hashchange',rota);
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a&&a.matches('.pular')){e.preventDefault();main.focus({preventScroll:true});window.scrollTo(0,0);return;}
  if(a&&a.dataset.go){e.preventDefault();location.hash='#/ler/'+a.dataset.go+(a.dataset.el?'/'+a.dataset.el:'');return;}
  if(a&&a.dataset.fecha)fechaCaixa();
  if(a&&a.dataset.refaz&&location.hash===a.getAttribute('href')){e.preventDefault();rota();return;}
  const b=e.target.closest('button,[data-prancha],[data-diag]');if(!b)return;
  if(b.dataset.prancha)abrePrancha(b.dataset.prancha);
  else if(b.dataset.diag)abreDiag(b.dataset.diag);
  else if(b.dataset.ac){$$('details.ac',main).forEach(d=>d.open=b.dataset.ac==='abrir');}
  else if(b.dataset.lido){P.lidos[b.dataset.lido]=!P.lidos[b.dataset.lido];if(!P.lidos[b.dataset.lido])delete P.lidos[b.dataset.lido];else marcaDia(3);salvar();b.textContent=P.lidos[b.dataset.lido]?'✓ Seção lida':'Marcar como lida';b.classList.toggle('pri',!P.lidos[b.dataset.lido]);}
  else if(b.dataset.cfg){const c=b.dataset.cfg;if(c==='tema')P.cfg.tema=P.cfg.tema==='claro'?'escuro':'claro';if(c==='fs+')P.cfg.fs=Math.min(24,(P.cfg.fs||17)+1);if(c==='fs-')P.cfg.fs=Math.max(14,(P.cfg.fs||17)-1);salvar();aplicaCfg();rota();}
  else if(b.id==='exp'){const blob=new Blob([JSON.stringify({app:'codice360x-estudo',v:1,em:new Date().toISOString(),P},null,1)],{type:'application/json'});const u=URL.createObjectURL(blob);const l=document.createElement('a');l.href=u;l.download='codice360x-progresso-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);aviso('Progresso exportado.');}
  else if(b.id==='zera'){if(confirm('Zerar todo o progresso deste aparelho? Não dá para desfazer (exporte antes, se quiser guardar).')){localStorage.removeItem(CHAVE);location.reload();}}
  else if(b.classList.contains('fechar'))fechaCaixa();
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='cfg-novos'){P.cfg.novos=+t.value;salvar();aviso('Novos por sessão: '+t.value);}
  if(t.id==='cfg-n'){P.cfg.nq=+t.value;salvar();aviso('Questões por prova: '+t.value);}
  if(t.dataset&&t.dataset.trilha){const o=P.trilhas[t.dataset.trilha]=P.trilhas[t.dataset.trilha]||{};if(t.checked){o[t.dataset.passo]=1;marcaDia();}else delete o[t.dataset.passo];salvar();t.closest('.passo').classList.toggle('feito',t.checked);}
  if(t.id==='imp'&&t.files[0]){const fr=new FileReader();fr.onload=()=>{try{const j=JSON.parse(fr.result);if(j.app!=='codice360x-estudo')throw 0;const Q=j.P;
    Object.keys(Q.cards||{}).forEach(k=>{const a=P.cards[k],b=Q.cards[k];if(!a||b.r>a.r||(b.r===a.r&&b.d>a.d))P.cards[k]=b;});
    Object.assign(P.lidos,Q.lidos||{});Object.keys(Q.dias||{}).forEach(d=>{P.dias[d]=Math.max(P.dias[d]||0,Q.dias[d]);});
    Object.keys(Q.trilhas||{}).forEach(k=>{P.trilhas[k]=Object.assign(P.trilhas[k]||{},Q.trilhas[k]);});
    Object.assign(P.quiz.erros,(Q.quiz||{}).erros||{});if((Q.quiz||{}).feitas>P.quiz.feitas){P.quiz.feitas=Q.quiz.feitas;P.quiz.certas=Q.quiz.certas;P.quiz.porTema=Q.quiz.porTema;}
    if(window.CXH&&CXH.importa)CXH.importa(Q);salvar();aviso('Progresso importado e juntado.');rota();}catch(err){aviso('Arquivo não reconhecido.');}};fr.readAsText(t.files[0]);}
});
document.addEventListener('input',e=>{if(e.target.id==='gl-f'){const v=norm(e.target.value);$$('.glos>div').forEach(d=>{d.hidden=v&&d.dataset.q.indexOf(v)<0;});}});
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('figure[data-prancha],figure[data-diag]')){
    e.preventDefault();e.target.click();return;
  }
  if(e.key==='Escape'&&!$('#caixa').hidden){fechaCaixa();return;}
  if(sessaoCards.tecla)sessaoCards.tecla(e);else if(sessaoQuiz.tecla)sessaoQuiz.tecla(e);
  else if(e.key==='/'&&!e.target.closest('input,textarea')){e.preventDefault();location.hash='#/busca';}
});
$('#caixa').addEventListener('click',e=>{if(e.target.id==='caixa')fechaCaixa();});
window.CX={indice,P,salvar,aviso,rota,esc,strip,norm,cut,dBR,HOJE,marcaDia,sequencia,decks,totalVencidos,SEC,LER,TELAS,ref,caixa,fechaCaixa,D,C};
if(window.CXH&&CXH.telas)Object.assign(TELAS,CXH.telas());
$('#meta-nav').textContent='Códice gerado do site em '+dBR(C.META.gerado)+' · '+C.META.atos+' Atos · sem internet ✓';
rota();
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  const tinha=!!navigator.serviceWorker.controller;let recarregou=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&!recarregou){recarregou=true;location.reload();}});
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    const ve=()=>reg.update().catch(()=>{});ve();
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ve();});
  }).catch(()=>{}));
}
})();
