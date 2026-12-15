/* Códice 360X · Estudo · módulo do Agente Códice
   Destaques (marca-texto em frases e parágrafos, com nota), conquistas com celebração,
   calendário comemorativo do reino. Carrega ANTES do app.js e usa window.CX (exposto pelo
   app.js) só na hora de rodar. Tudo fica neste aparelho (localStorage), como o resto do app. */
(function(){
'use strict';
const H=window.CXH={};
const cx=()=>window.CX;

/* ═════════════ 1 · DESTAQUES (leitor com barra de marca-texto) ═════════════ */
const CORES=[
  ['amarelo','💛','Importante','A'],
  ['verde','💚','Entendi','A'],
  ['rosa','💗','Amei','A'],
  ['azul','💙','Definição','A'],
  ['estrela','⭐','Estrela','★'],
  ['sub','🖊️','Sublinhado','U'],
  ['laranja','🧡','Revisar','A'],
];
const NA_BARRA=['amarelo','verde','rosa','azul','estrela','sub'];
const COR=k=>CORES.find(c=>c[0]===k)||CORES[0];
const MODOS=[['sel','✋','Seleção','Selecione um trecho com o dedo ou o mouse e escolha a cor. Toque num destaque para nota ou cor.'],['frase','💬','Frase','Toque numa frase para marcá-la inteira. Toque de novo para desmarcar.'],['par','¶','Parágrafo','Toque num parágrafo para marcá-lo inteiro. Toque de novo para desmarcar.']];
const BLK='p,li,h2,h3,h4,blockquote,dd,dt,td,th,figcaption,.x,.eco,.t';
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const leitor=()=>document.querySelector('#principal .leitor');
function blocos(raiz){return Array.from(raiz.querySelectorAll(BLK)).filter(b=>!b.querySelector(BLK)&&!b.closest('summary')&&b.textContent.trim());}
function D_(){const P=cx().P;P.dest=P.dest||{};return P.dest;}
function secAtual(){const m=location.hash.match(/^#\/ler\/([^/]+)/);return m?m[1]:null;}
const cfg=()=>cx().P.cfg;
const modo=()=>cfg().hlTool||'sel';
const ferramenta=()=>cfg().hlCor||'amarelo';
let DESFAZ=[];

function offEm(bloco,no,off){const r=document.createRange();r.setStart(bloco,0);r.setEnd(no,off);return r.toString().length;}
function apara(t,s,e){while(s<e&&/\s/.test(t[s]))s++;while(e>s&&/\s/.test(t[e-1]))e--;return [s,e];}
function nosTexto(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const a=[];let n;while((n=w.nextNode()))a.push(n);return a;}

function embrulha(bloco,s,e,h){
  let pos=0;const fatias=[];
  nosTexto(bloco).forEach(n=>{const a=pos,b=pos+n.data.length;pos=b;const i=Math.max(s,a),f=Math.min(e,b);if(f>i)fatias.push([n,i-a,f-a]);});
  fatias.forEach(([n,i,f],k)=>{let alvo=n;if(i>0)alvo=alvo.splitText(i);if(f-i<alvo.data.length)alvo.splitText(f-i);
    const m=document.createElement('mark');m.className='hl hl-'+h.cor+(h.nota?' com-nota':'')+(k===0?' hl-ini':'');m.dataset.h=h.id;if(k===0)m.id='hl-'+h.id;
    alvo.parentNode.insertBefore(m,alvo);m.appendChild(alvo);});
}
function desembrulha(id){document.querySelectorAll('mark.hl[data-h="'+id+'"]').forEach(m=>{const p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize();});}
function acha(lista,h){
  const b=lista[h.bi];if(b&&b.textContent.slice(h.s,h.e)===h.q)return [b,h.s,h.e];
  for(const x of lista){const i=x.textContent.indexOf(h.q);if(i>=0)return [x,i,i+h.q.length];}
  return null;
}
function pintaUm(h){const L=leitor();if(!L)return;const r=acha(blocos(L),h);if(r)embrulha(r[0],r[1],r[2],h);}
function contaSec(){return Object.values(D_()).filter(h=>h.sec===secAtual()).length;}

/* barra do leitor, no modelo do autor: modos, marca-textos, estrela, sublinhado, borracha, desfazer, busca, zoom, noite, página, índice, contador, tela cheia */
function barraLeitor(){
  const X=cx(),sec=secAtual(),S=X.SEC[sec]||{t:'📖 Leitor do Códice'};
  const fer=ferramenta(),m=modo(),off=sec?'':' disabled';
  const b=document.createElement('div');b.className='rb';b.id='rb';
  b.innerHTML='<div class="rb-l1"><a class="rb-btn" href="#/ler" aria-label="Voltar ao índice do Códice">◀</a><b class="rb-tit">'+X.esc(S.t)+'</b><span class="rb-pag" id="rb-pag">p. 1/1</span>'+
    '<button class="rb-btn" type="button"'+off+' data-rb="indice" aria-label="Índice da seção" title="Índice">≡</button>'+
    '<a class="rb-btn rb-cont" href="#/destaques/'+sec+'" title="Marcações nesta seção" aria-label="Marcações nesta seção">🗒️ <span id="rb-n">'+contaSec()+'</span></a>'+
    '<button class="rb-btn" type="button" data-rb="cheia" aria-label="Tela cheia" title="Tela cheia">⛶</button></div>'+
    '<div class="rb-l2" role="toolbar" aria-label="Ferramentas de leitura"><span class="rb-grp rb-modos">'+MODOS.map(x=>'<button type="button"'+off+' class="rb-modo'+(x[0]===m?' on':'')+'" data-rbmodo="'+x[0]+'" aria-pressed="'+(x[0]===m)+'">'+x[1]+' '+x[2]+'</button>').join('')+'</span>'+
    '<span class="rb-grp">'+NA_BARRA.map(k=>{const c=COR(k);return '<button type="button"'+off+' class="rb-cor rb-'+k+(k===fer?' on':'')+'" data-rbcor="'+k+'" title="'+(k==='estrela'?'Estrela':k==='sub'?'Sublinhado':'Marca-texto '+k+' · '+c[2])+'" aria-label="'+(k==='estrela'?'Estrela':k==='sub'?'Sublinhado':'Marca-texto '+k)+'">'+c[3]+'</button>';}).join('')+
    '<button type="button"'+off+' class="rb-cor rb-borracha'+(fer==='borracha'?' on':'')+'" data-rbcor="borracha" title="Borracha: toque num destaque para apagar" aria-label="Borracha">🧽</button></span>'+
    '<span class="rb-grp"><button type="button"'+off+' class="rb-btn" data-rb="desfaz" title="Desfazer" aria-label="Desfazer">↶</button><button type="button"'+off+' class="rb-btn" data-rb="busca" title="Procurar nesta seção" aria-label="Procurar nesta seção">🔍</button>'+
    '<button type="button" class="rb-btn" data-rb="menos" title="Letra menor" aria-label="Letra menor">−</button><button type="button" class="rb-btn" data-rb="mais" title="Letra maior" aria-label="Letra maior">+</button>'+
    '<button type="button" class="rb-btn" data-rb="noite" title="Modo noturno / pergaminho" aria-label="Alternar modo noturno">🌗</button></span></div>'+
    '<div class="rb-busca" id="rb-busca" hidden><input class="campo" id="rb-q" type="search" placeholder="Procurar nesta seção…" aria-label="Procurar nesta seção"><button class="rb-btn" type="button" data-rb="ant" aria-label="Anterior">↑</button><button class="rb-btn" type="button" data-rb="prox" aria-label="Próximo">↓</button><span class="src" id="rb-qn"></span></div>'+
    '<p class="rb-dica" id="rb-dica">'+(sec?dica():'👇 Escolha uma seção: modos, cores e borracha ficam ativos ao abrir o texto.')+'</p><div class="rb-prog"><i id="rb-prog"></i></div>';
  return b;
}
function dica(){const f=ferramenta();if(f==='borracha')return '🧽 Borracha: toque num destaque para apagar. ↶ desfaz.';const md=MODOS.find(x=>x[0]===modo());return md[1]+' '+md[3]+(f==='estrela'?' (⭐ estrela)':f==='sub'?' (sublinhado)':'');}
function atualizaBarra(){const r=document.getElementById('rb');if(!r)return;
  r.querySelectorAll('[data-rbmodo]').forEach(x=>{x.classList.toggle('on',x.dataset.rbmodo===modo());x.setAttribute('aria-pressed',x.dataset.rbmodo===modo());});
  r.querySelectorAll('[data-rbcor]').forEach(x=>x.classList.toggle('on',x.dataset.rbcor===ferramenta()));
  const d=document.getElementById('rb-dica');if(d&&secAtual())d.textContent=dica();const n=document.getElementById('rb-n');if(n)n.textContent=contaSec();
  document.documentElement.classList.toggle('modo-toque',modo()!=='sel'||ferramenta()==='borracha');}
function pagina(){const L=leitor(),p=document.getElementById('rb-pag');if(!L||!p)return;
  const r=L.getBoundingClientRect(),vh=innerHeight*.85,tot=Math.max(1,Math.ceil(r.height/vh)),at=Math.min(tot,Math.max(1,Math.floor((-r.top+innerHeight*.3)/vh)+1));
  p.textContent='p. '+at+'/'+tot;const g=document.getElementById('rb-prog');if(g)g.style.width=Math.min(100,Math.max(0,100*(-r.top+innerHeight)/r.height))+'%';}
addEventListener('scroll',()=>{if(!pagina.t)pagina.t=requestAnimationFrame(()=>{pagina.t=0;pagina();});},{passive:true});

function pintaIndice(){
  if(document.getElementById('rb'))return;const m=document.querySelector('#principal');if(!m)return;
  const bar=barraLeitor();const alvo=m.querySelector('.miga')||m.firstElementChild;if(alvo)alvo.before(bar);else m.prepend(bar);atualizaBarra();
}
function pinta(){
  const L=leitor(),sec=secAtual();if(!L||!sec)return;
  const lista=blocos(L);
  Object.values(D_()).filter(h=>h.sec===sec).sort((a,b)=>(b.e-b.s)-(a.e-a.s)).forEach(h=>{const r=acha(lista,h);if(r){embrulha(r[0],r[1],r[2],h);delete h.perdido;}else h.perdido=1;});
  if(!document.getElementById('rb')){const miga=document.querySelector('#principal .miga');const bar=barraLeitor();(miga||L).before(bar);}
  atualizaBarra();setTimeout(pagina,60);
}

/* frase sob o dedo */
function caretEm(x,y){if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);return r&&[r.startContainer,r.startOffset];}if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);return p&&[p.offsetNode,p.offset];}return null;}
function fraseEm(t,i){
  const fim=/[.!?…;:](?=["”’)\]]*(\s|$))|\n/g;let s=0,e=t.length,m;
  while((m=fim.exec(t))){const k=m.index+m[0].length;if(k<=i)s=k;else{e=k;break;}}
  return apara(t,s,e);
}

/* barra flutuante da seleção (modo Seleção) */
let pend=null,escondeT=null;
function barra(){
  let b=document.getElementById('hl-bar');if(b)return b;
  b=document.createElement('div');b.id='hl-bar';b.className='hl-bar';b.hidden=true;b.setAttribute('role','toolbar');b.setAttribute('aria-label','Marcar o trecho');
  b.innerHTML=NA_BARRA.map(k=>{const c=COR(k);return '<button type="button"'+off+' class="rb-cor rb-'+k+'" data-marca="'+k+'" aria-label="'+c[2]+'" title="'+c[2]+'">'+c[3]+'</button>';}).join('')+
    '<button type="button" class="hl-b" data-marca="par" title="Marcar o parágrafo inteiro">¶</button><button type="button" class="hl-b" data-marca="nota" title="Marcar com nota">📝</button><button type="button" class="hl-b" data-marca="copia" title="Copiar">📋</button><button type="button" class="hl-b" data-marca="sai" aria-label="Fechar">✕</button>';
  b.addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(escondeT);});
  b.addEventListener('click',e=>{const k=e.target.closest('[data-marca]');if(!k||!pend)return;const a=k.dataset.marca;
    if(a==='sai'){fechaBar();return;}
    if(a==='copia'){copia(pend.map(p=>p.q).join(' '));fechaBar();return;}
    if(a==='par')pend=pend.map(p=>{const t=p.b.textContent,[s,e]=apara(t,0,t.length);return Object.assign({},p,{s,e,q:t.slice(s,e)});});
    const f=ferramenta(),cor=(a==='par'||a==='nota')?(f==='borracha'?'amarelo':f):a;
    const ids=cria(pend,cor);fechaBar();
    if(a==='nota'&&ids[0])abre(ids[0],true);
  });
  document.body.appendChild(b);return b;
}
function fechaBar(){pend=null;const b=document.getElementById('hl-bar');if(b)b.hidden=true;const s=getSelection();if(s&&!s.isCollapsed)s.removeAllRanges();}
function lerSelecao(){
  const L=leitor(),sel=getSelection();
  if(!L||!sel||sel.isCollapsed||!sel.rangeCount){const bb=document.getElementById('hl-bar');if(pend||(bb&&!bb.hidden)){clearTimeout(escondeT);escondeT=setTimeout(()=>{const b=document.getElementById('hl-bar');if(b)b.hidden=true;pend=null;},900);}return;}
  const r=sel.getRangeAt(0);if(!L.contains(r.commonAncestorContainer))return;
  const lista=blocos(L),sec=secAtual(),out=[];
  lista.forEach((b,bi)=>{if(!r.intersectsNode(b))return;const t=b.textContent;
    let s=b.contains(r.startContainer)?offEm(b,r.startContainer,r.startOffset):0,e=b.contains(r.endContainer)?offEm(b,r.endContainer,r.endOffset):t.length;
    [s,e]=apara(t,s,e);if(e>s)out.push({b,bi,s,e,q:t.slice(s,e),sec});});
  if(!out.length)return;
  clearTimeout(escondeT);pend=out;const b=barra();b.hidden=false;
}
function cria(lista,cor,semAviso){
  const P=cx().P,D=D_(),g=lista.length>1?novoId():null,ids=[];
  const bb=document.getElementById('hl-bar');if(bb)bb.hidden=true;
  lista.forEach(p=>{const id=novoId();D[id]={id,sec:p.sec,bi:p.bi,s:p.s,e:p.e,q:p.q,cor,nota:'',em:Date.now(),g,card:1};embrulha(p.b,p.s,p.e,D[id]);ids.push(id);});
  DESFAZ.push({t:'add',ids});
  P.cfg.hlUsadas=P.cfg.hlUsadas||{};P.cfg.hlUsadas[cor]=1;
  cx().marcaDia();cx().salvar();atualizaBarra();
  if(!semAviso)cx().aviso(COR(cor)[1]+' Marcado'+(lista.length>1?' ('+lista.length+' trechos)':''));
  return ids;
}
function apaga(id,quieto){const h=D_()[id];if(!h)return;DESFAZ.push({t:'del',h:Object.assign({},h)});delete D_()[id];const P=cx().P;if(P.cards)delete P.cards['hl:'+id];desembrulha(id);cx().salvar();atualizaBarra();if(!quieto)cx().aviso('🧽 Desmarcado');}
function desfaz(){const a=DESFAZ.pop();if(!a){cx().aviso('Nada para desfazer');return;}
  if(a.t==='add'){a.ids.forEach(id=>{delete D_()[id];desembrulha(id);});cx().aviso('↶ Marcação desfeita');}
  else{D_()[a.h.id]=a.h;pintaUm(a.h);cx().aviso('↶ Destaque de volta');}
  cx().salvar();atualizaBarra();}
function copia(t){const txt='“'+t+'” · Códice 360X';if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>cx().aviso('📋 Copiado'),()=>cx().aviso('Não consegui copiar'));}

/* janela de um destaque */
function abre(id,focaNota){
  const h=D_()[id];if(!h)return;const S=cx().SEC[h.sec]||{e:'📖',t:h.sec};
  cx().caixa('<div class="hl-pop"><p class="src">'+S.e+' '+cx().esc(S.t)+' · '+new Date(h.em).toLocaleDateString('pt-BR')+'</p>'+
    '<blockquote class="hl-q hl-'+h.cor+'">'+cx().esc(h.q)+'</blockquote>'+
    '<div class="hl-cores" role="group" aria-label="Trocar a cor">'+NA_BARRA.map(k=>{const c=COR(k);return '<button type="button" class="hl-chip hl-'+k+(k===h.cor?' on':'')+'" data-hlset="'+k+'">'+c[1]+' '+c[2]+'</button>';}).join('')+'</div>'+
    '<label class="src" for="hl-nota">📝 Sua nota</label><textarea class="campo hl-nota" id="hl-nota" rows="3" placeholder="Por que marcou? Uma ligação com outro Ato, uma dúvida…">'+cx().esc(h.nota||'')+'</textarea>'+
    '<label class="hl-ck"><input type="checkbox" id="hl-card"'+(h.card!==0?' checked':'')+'> Virar flashcard no baralho “Meus destaques”</label>'+
    '<div class="acoes"><button class="btn pri" type="button" data-hlok="'+id+'">Salvar</button><button class="btn" type="button" data-hlcopia="'+id+'">📋 Copiar</button>'+(navigator.share?'<button class="btn" type="button" data-hlshare="'+id+'">📤 Compartilhar</button>':'')+'<button class="btn" type="button" data-hldel="'+id+'">🗑️ Apagar</button></div></div>');
  if(focaNota)setTimeout(()=>{const t=document.getElementById('hl-nota');if(t)t.focus();},50);
}
function salvaPop(id){const h=D_()[id];if(!h)return;const t=document.getElementById('hl-nota'),c=document.getElementById('hl-card');
  if(t)h.nota=t.value.trim();if(c)h.card=c.checked?1:0;
  document.querySelectorAll('mark.hl[data-h="'+id+'"]').forEach((m,k)=>{m.className='hl hl-'+h.cor+(h.nota?' com-nota':'')+(k===0?' hl-ini':'');});
  cx().salvar();}

/* busca dentro da seção */
let ACHADOS=[],AK=-1;
function procura(v){document.querySelectorAll('mark.achado').forEach(m=>{const p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize();});ACHADOS=[];AK=-1;
  const L=leitor(),n=document.getElementById('rb-qn');if(!L||!v||v.length<2){if(n)n.textContent='';return;}
  const q=cx().norm(v);const nos=nosTexto(L);
  nos.forEach(t=>{const tx=cx().norm(t.data);let i=tx.indexOf(q),off=0,no=t;const pos=[];while(i>=0){pos.push(i);i=tx.indexOf(q,i+q.length);}
    pos.forEach(p=>{const a=no.splitText(p-off);a.splitText(q.length);const m=document.createElement('mark');m.className='achado';a.parentNode.insertBefore(m,a);m.appendChild(a);ACHADOS.push(m);no=m.nextSibling;off=p+q.length;});});
  if(n)n.textContent=ACHADOS.length?ACHADOS.length+' achado'+(ACHADOS.length>1?'s':''):'nada';if(ACHADOS.length)vai(1);}
function vai(d){if(!ACHADOS.length)return;ACHADOS.forEach(m=>m.classList.remove('atual'));AK=(AK+d+ACHADOS.length)%ACHADOS.length;const m=ACHADOS[AK];let x=m.closest('details');while(x){x.open=true;x=x.parentElement.closest('details');}m.classList.add('atual');m.scrollIntoView({block:'center'});const n=document.getElementById('rb-qn');if(n)n.textContent=(AK+1)+' de '+ACHADOS.length;}
document.addEventListener('input',e=>{if(e.target.id==='rb-q'){clearTimeout(procura.t);procura.t=setTimeout(()=>procura(e.target.value),250);}});
document.addEventListener('keydown',e=>{if(e.target.id==='rb-q'&&e.key==='Enter'){e.preventDefault();vai(e.shiftKey?-1:1);}});

function indicePop(){const L=leitor();if(!L)return;const hs=Array.from(L.querySelectorAll('h2[id],h3[id],details[id]>summary')).slice(0,120);
  cx().caixa('<h2>≡ Índice da seção</h2><nav class="rb-ind">'+(hs.length?hs.map(h=>{const el=h.tagName==='SUMMARY'?h.parentElement:h;return '<a href="#/ler/'+secAtual()+'/'+el.id+'" data-fecha="1" class="'+(h.tagName==='H2'?'n1':'n2')+'">'+cx().esc(cx().cut(h.textContent.trim(),80))+'</a>';}).join(''):'<p>Esta seção não tem subtítulos.</p>')+'</nav>');}
function telaCheia(){const d=document.documentElement;if(d.requestFullscreen&&!document.fullscreenElement&&!/iPhone|iPad/.test(navigator.userAgent)){d.requestFullscreen().catch(()=>d.classList.toggle('foco'));d.classList.add('foco');}else if(document.fullscreenElement){document.exitFullscreen();d.classList.remove('foco');}else d.classList.toggle('foco');}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.documentElement.classList.remove('foco');});
addEventListener('hashchange',()=>{if(!/^#\/ler\/[^/]+/.test(location.hash))document.documentElement.classList.remove('modo-toque');});

document.addEventListener('selectionchange',()=>{if(modo()!=='sel')return;clearTimeout(lerSelecao.t);lerSelecao.t=setTimeout(lerSelecao,220);});
document.addEventListener('click',e=>{
  const t=e.target,X=cx();
  const set=t.closest('[data-hlset]');if(set){const pop=set.closest('.hl-pop'),id=pop.querySelector('[data-hlok]').dataset.hlok,h=D_()[id];h.cor=set.dataset.hlset;
    pop.querySelectorAll('.hl-chip').forEach(x=>x.classList.toggle('on',x===set));pop.querySelector('.hl-q').className='hl-q hl-'+h.cor;salvaPop(id);return;}
  const ok=t.closest('[data-hlok]');if(ok){salvaPop(ok.dataset.hlok);X.fechaCaixa();X.aviso('Salvo ✓');if(location.hash.indexOf('#/destaques')===0)X.rota();return;}
  const cp=t.closest('[data-hlcopia]');if(cp){copia(D_()[cp.dataset.hlcopia].q);return;}
  const sh=t.closest('[data-hlshare]');if(sh){const h=D_()[sh.dataset.hlshare];navigator.share({text:'“'+h.q+'” · Códice 360X'+(h.nota?'\n📝 '+h.nota:'')}).catch(()=>{});return;}
  const del=t.closest('[data-hldel]');if(del){if(!confirm('Apagar este destaque?'))return;apaga(del.dataset.hldel,1);X.fechaCaixa();X.aviso('Destaque apagado');if(location.hash.indexOf('#/destaques')===0)X.rota();return;}
  const md=t.closest('[data-rbmodo]');if(md){cfg().hlTool=md.dataset.rbmodo;if(ferramenta()==='borracha')cfg().hlCor='amarelo';X.salvar();atualizaBarra();return;}
  const fc=t.closest('[data-rbcor]');if(fc){cfg().hlCor=fc.dataset.rbcor;X.salvar();atualizaBarra();return;}
  const rb=t.closest('[data-rb]');if(rb){const a=rb.dataset.rb;
    if(a==='desfaz')desfaz();
    else if(a==='busca'){const bx=document.getElementById('rb-busca');bx.hidden=!bx.hidden;if(!bx.hidden)document.getElementById('rb-q').focus();else procura('');}
    else if(a==='prox')vai(1);else if(a==='ant')vai(-1);
    else if(a==='menos'||a==='mais'){const P=X.P;P.cfg.fs=Math.max(13,Math.min(26,(P.cfg.fs||17)+(a==='mais'?1:-1)));document.documentElement.style.setProperty('--fs',P.cfg.fs+'px');X.salvar();X.aviso('Letra '+P.cfg.fs+' px');pagina();}
    else if(a==='noite'){const P=X.P;P.cfg.tema=P.cfg.tema==='claro'?'escuro':'claro';document.documentElement.classList.toggle('claro',P.cfg.tema==='claro');const tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.content=P.cfg.tema==='claro'?'#f4efe2':'#0b0e17';X.salvar();X.aviso(P.cfg.tema==='claro'?'📜 Pergaminho':'🌙 Noturno');}
    else if(a==='indice')indicePop();
    else if(a==='cheia')telaCheia();
    return;}
  const L=leitor();if(!L||!L.contains(t))return;
  const sel=getSelection();if(sel&&!sel.isCollapsed)return;
  const m=t.closest('mark.hl');
  if(m&&(ferramenta()==='borracha'||modo()!=='sel')){e.preventDefault();e.stopPropagation();apaga(m.dataset.h);return;}
  if(m){e.preventDefault();abre(m.dataset.h);return;}
  if(ferramenta()==='borracha'||modo()==='sel')return;
  if(t.closest('a,button,summary,input,select,textarea,[data-prancha],[data-diag],svg'))return;
  const b=t.closest(BLK);const lista=blocos(L);const bi=lista.indexOf(b);if(bi<0)return;
  const tx=b.textContent;let s,ee;
  if(modo()==='par')[s,ee]=apara(tx,0,tx.length);
  else{const c=caretEm(e.clientX,e.clientY);let i=0;if(c&&b.contains(c[0]))i=offEm(b,c[0],c[1]);[s,ee]=fraseEm(tx,i);}
  if(ee>s)cria([{b,bi,s,e:ee,q:tx.slice(s,ee),sec:secAtual()}],ferramenta(),1);
},true);
/* tela: meus destaques */
function telaDestaques(filtroSec){
  const X=cx(),esc=X.esc,todos=Object.values(D_()).sort((a,b)=>b.em-a.em);
  let s='<h1>🖍️ Meus destaques</h1><p class="sub">'+todos.length+' trechos marcados no Códice, com as suas notas. Cada um vira flashcard no baralho “Meus destaques”.</p>';
  if(!todos.length)return s+'<div class="cartao vazio-dest"><p>Nada marcado ainda. 🖍️</p><p>Abra <a href="#/ler">Ler o Códice</a>, use a barra do leitor: <b>✋ Seleção</b> para escolher o trecho, <b>💬 Frase</b> para marcar a frase inteira com um toque, ou <b>¶ Parágrafo</b> para o parágrafo inteiro.</p><p class="src">Cores: '+CORES.map(c=>c[1]+' '+c[2]).join(' · ')+'</p></div>';
  const cont={};todos.forEach(h=>{cont[h.cor]=(cont[h.cor]||0)+1;});
  s+='<div class="acoes"><input class="campo" id="hl-f" type="search" placeholder="Procurar nos destaques e notas…" aria-label="Procurar nos destaques"><a class="btn pri" href="#/cards/dest">🃏 Treinar como flashcards</a><button class="btn" type="button" id="hl-md">⬇️ Baixar (.md)</button><button class="btn" type="button" id="hl-cpall">📋 Copiar tudo</button></div>';
  s+='<div class="hl-filtros" role="group" aria-label="Filtrar por cor"><button type="button" class="hl-chip on" data-hlf="">Todas ('+todos.length+')</button>'+CORES.filter(c=>cont[c[0]]).map(c=>'<button type="button" class="hl-chip hl-'+c[0]+'" data-hlf="'+c[0]+'">'+c[1]+' '+c[2]+' ('+cont[c[0]]+')</button>').join('')+'</div>';
  const porSec={};todos.forEach(h=>{(porSec[h.sec]=porSec[h.sec]||[]).push(h);});
  const ordem=X.LER.filter(k=>porSec[k]).concat(Object.keys(porSec).filter(k=>X.LER.indexOf(k)<0));
  ordem.forEach(k=>{const S=X.SEC[k]||{e:'📖',t:k};
    s+='<section class="hl-sec'+(filtroSec&&filtroSec!==k?' hl-fora':'')+'" id="hs-'+k+'"><h2>'+S.e+' '+esc(S.t)+' <span class="src">· '+porSec[k].length+'</span></h2>'+
      porSec[k].map(h=>'<article class="hl-item hl-b-'+h.cor+'" data-cor="'+h.cor+'" data-q="'+esc(X.norm(h.q+' '+(h.nota||'')))+'"><blockquote>'+esc(h.q)+'</blockquote>'+(h.nota?'<p class="hl-n">📝 '+esc(h.nota)+'</p>':'')+
        '<p class="src">'+COR(h.cor)[1]+' '+COR(h.cor)[2]+' · '+new Date(h.em).toLocaleDateString('pt-BR')+(h.perdido?' · ⚠️ o texto mudou no site':'')+'</p><div class="acoes"><a class="btn peq" href="#/ler/'+k+'/hl-'+h.id+'">Abrir no Códice →</a><button class="btn peq" type="button" data-hledit="'+h.id+'">✏️ Nota e cor</button></div></article>').join('')+'</section>';});
  if(filtroSec)setTimeout(()=>{const el=document.getElementById('hs-'+filtroSec);if(el)el.scrollIntoView({block:'start'});},40);
  return s;
}
function mdTudo(){const X=cx(),todos=Object.values(D_()).sort((a,b)=>X.LER.indexOf(a.sec)-X.LER.indexOf(b.sec)||a.bi-b.bi||a.s-b.s);let md='# Meus destaques do Códice 360X\n\n_Exportado em '+new Date().toLocaleString('pt-BR')+'_\n';let at='';
  todos.forEach(h=>{if(h.sec!==at){at=h.sec;const S=X.SEC[at]||{e:'',t:at};md+='\n## '+S.e+' '+S.t+'\n';}md+='\n> '+h.q.replace(/\n/g,' ')+'\n\n'+COR(h.cor)[1]+' '+COR(h.cor)[2]+(h.nota?' · 📝 '+h.nota:'')+'\n';});return md;}
document.addEventListener('click',e=>{
  const t=e.target;
  const ed=t.closest('[data-hledit]');if(ed){abre(ed.dataset.hledit);return;}
  const f=t.closest('[data-hlf]');if(f){document.querySelectorAll('[data-hlf]').forEach(x=>x.classList.toggle('on',x===f));filtra();return;}
  if(t.closest('#hl-md')){const b=new Blob([mdTudo()],{type:'text/markdown'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='destaques-codice360x.md';document.body.appendChild(a);a.click();a.remove();return;}
  if(t.closest('#hl-cpall')){if(navigator.clipboard)navigator.clipboard.writeText(mdTudo()).then(()=>cx().aviso('📋 Todos os destaques copiados'));return;}
});
function filtra(){const v=cx().norm((document.getElementById('hl-f')||{}).value||''),c=(document.querySelector('[data-hlf].on')||{dataset:{}}).dataset.hlf||'';
  document.querySelectorAll('.hl-item').forEach(a=>{a.hidden=(c&&a.dataset.cor!==c)||(v&&a.dataset.q.indexOf(v)<0);});
  document.querySelectorAll('.hl-sec').forEach(s=>{s.hidden=!s.querySelector('.hl-item:not([hidden])');s.classList.remove('hl-fora');});}
document.addEventListener('input',e=>{if(e.target.id==='hl-f')filtra();});

/* baralho dos destaques: lacuna na palavra mais longa */
H.deckDest=()=>{
  const X=cx(),esc=X.esc,hs=Object.values(D_()).filter(h=>h.card!==0&&h.q.length>=12);
  if(!hs.length)return null;
  return {id:'dest',e:'🖍️',t:'Meus destaques',x:'Seus trechos marcados, com lacuna',cards:hs.map(h=>{
    const pal=h.q.match(/[A-Za-zÀ-ÿ]{5,}/g)||[];const alvo=pal.slice().sort((a,b)=>b.length-a.length)[0];
    const S=X.SEC[h.sec]||{e:'📖',t:h.sec};
    const fr=alvo&&h.q.split(/\s+/).length>=4?esc(h.q).replace(esc(alvo),'<span class="lacuna">'+'_'.repeat(Math.min(12,alvo.length))+'</span>'):esc(X.cut(h.q,60));
    return {id:'hl:'+h.id,f:'<div class="q" style="font-size:1.05rem;line-height:1.5">'+fr+'</div><p class="src" style="text-align:center">'+S.e+' '+esc(S.t)+(alvo?' · complete a lacuna':'')+'</p>',
      b:'<p class="r">'+esc(h.q).replace(alvo?esc(alvo):'\u0000','<b class="hl hl-'+h.cor+'">'+(alvo?esc(alvo):'')+'</b>')+'</p>'+(h.nota?'<p class="src">📝 '+esc(h.nota)+'</p>':''),ref:'#/ler/'+h.sec+'/hl-'+h.id};})};
};

/* ═════════════ 2 · CONQUISTAS DO AGENTE CÓDICE ═════════════ */
const FALAS=[
  'O que você marca, você guarda. ✦',
  'Todo dia é dia de ser feliz, e hoje foi dia de estudar. ☀️',
  'Constância vence pressa: um card por vez. 🧊',
  'A memória também é um Códice: você acabou de escrever nele. 📜',
  'Honra é fazer bem feito mesmo quando ninguém vê. 🛡️',
  'Quem revisa não esquece; quem esquece, revisa de novo, sem culpa. 🔁',
  'Mais um degrau na escada. Quem põe a escada é o Céu; quem sobe é você. 🪜',
  'Pequenas vitórias seguidas viram hábito, e hábito vira caráter. 🌱',
];
const SELOS=[
  ['primeiro','🌅','Primeira luz','Avaliou o primeiro flashcard',X=>nCards(X)>=1],
  ['c50','🃏','Mão firme','50 flashcards estudados',X=>nCards(X)>=50],
  ['c200','📚','Guardião das cartas','200 flashcards estudados',X=>nCards(X)>=200],
  ['c500','🏛️','Arquivista do reino','500 flashcards estudados',X=>nCards(X)>=500],
  ['ctodos','👑','Códice inteiro na mão','Estudou todos os flashcards do cânone',X=>nCards(X)>=totalCanon(X)],
  ['zerada','🧹','Caixa zerada','Nenhum card vencido, com 30 ou mais já estudados',X=>nCards(X)>=30&&X.totalVencidos()===0],
  ['s3','🔥','Três dias de chama','3 dias seguidos de estudo',X=>X.sequencia()>=3],
  ['s7','🔥','Semana de constância','7 dias seguidos de estudo',X=>X.sequencia()>=7],
  ['s30','☀️','Mês da Constância','30 dias seguidos de estudo',X=>X.sequencia()>=30],
  ['q10','✅','Primeiras respostas','10 questões respondidas',X=>X.P.quiz.feitas>=10],
  ['q100','🎯','Cem questões','100 questões respondidas',X=>X.P.quiz.feitas>=100],
  ['q500','🏹','Caçador de questões','500 questões respondidas',X=>X.P.quiz.feitas>=500],
  ['perfeita','🏆','Prova perfeita','100% numa prova de 10 ou mais questões',X=>(X.P.quiz.perf||0)>=1],
  ['l1','📖','Primeira seção','Marcou uma seção como lida',X=>Object.keys(X.P.lidos).length>=1],
  ['l5','📜','Leitor do Códice','5 seções lidas',X=>Object.keys(X.P.lidos).length>=5],
  ['lall','🌌','Leu o Códice inteiro','Todas as seções lidas',X=>X.LER.every(k=>X.P.lidos[k])],
  ['trilha','🧭','Trilha completa','Terminou todos os passos de uma trilha',X=>(window.EXTRA.TRILHAS||[]).some(t=>Object.keys(X.P.trilhas[t.id]||{}).length>=t.passos.length)],
  ['h1','🖍️','Primeiro destaque','Marcou o primeiro trecho',X=>nDest()>=1],
  ['h25','✍️','Mão de marca-texto','25 trechos marcados',X=>nDest()>=25],
  ['h100','🗂️','Códice anotado','100 trechos marcados',X=>nDest()>=100],
  ['nota','📝','Primeira nota','Escreveu uma nota num destaque',X=>Object.values(D_()).some(h=>h.nota)],
  ['arco','🌈','Arco das cores','Usou 5 ferramentas de marcação (cores, estrela, sublinhado)',X=>Object.keys(X.P.cfg.hlUsadas||{}).length>=5],
  ['agente','🤖','Conversa com o Agente','Fez 5 perguntas ao Agente Códice 360X',X=>(X.P.cfg.perguntas||0)>=5],
  ['coruja','🦉','Coruja do Códice','Estudou depois das 23 h',X=>X.P.cfg.coruja],
  ['luz','☀️','Testemunha da Luz','Estudou num 29 de maio, Dia da Luz que Curvou',X=>X.P.cfg.diaLuz],
];
const NIVEIS=[[0,'🌱','Aprendiz do Códice'],[3,'📜','Leitor do Códice'],[6,'🛡️','Escudeiro da Constância'],[10,'⚔️','Cavaleiro da Memória'],[15,'🏛️','Guardião do Códice'],[21,'♾️','Mestre do Códice']];
function nivel(n){let k=0;NIVEIS.forEach((x,i)=>{if(n>=x[0])k=i;});return {i:k,n:NIVEIS[k],prox:NIVEIS[k+1]};}
function nCards(X){return Object.keys(X.P.cards).filter(k=>k.indexOf('hl:')!==0).length;}
function nDest(){return Object.keys(D_()).length;}
function totalCanon(X){return X.decks().filter(d=>d.id!=='dest').reduce((s,d)=>s+d.cards.length,0);}
let guarda=false;
H.aposSalvar=()=>{
  if(guarda||!cx())return;guarda=true;
  try{const X=cx(),P=X.P;P.selos=P.selos||{};
    const agora=new Date(),hoje=X.HOJE();
    if(P.dias&&P.dias[hoje]){if(agora.getHours()>=23&&!P.cfg.coruja)P.cfg.coruja=1;if(agora.getDate()===29&&agora.getMonth()===4&&!P.cfg.diaLuz)P.cfg.diaLuz=1;}
    const novos=SELOS.filter(s=>!P.selos[s[0]]&&ok(s,X));
    if(novos.length){const antes=nivel(Object.keys(P.selos).length).i;novos.forEach(s=>{P.selos[s[0]]=Date.now();});const nv=nivel(Object.keys(P.selos).length);
      const lista=novos.slice();if(nv.i>antes)lista.push(['nivel',nv.n[1],'Novo nível: '+nv.n[2],'Você subiu de nível no estudo do Códice',()=>0]);
      X.salvar();if(!P.cfg.semFesta)setTimeout(()=>festa(lista),350);}
  }finally{guarda=false;}
};
function ok(s,X){try{return !!s[4](X);}catch(e){return false;}}

/* confete leve, sem biblioteca; respeita "reduzir movimento" */
function confete(n){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=document.createElement('canvas');c.className='confete';const W=c.width=innerWidth*devicePixelRatio,Hh=c.height=innerHeight*devicePixelRatio;document.body.appendChild(c);
  const g=c.getContext('2d'),cores=['#f2d38a','#d9b25f','#4fd1e0','#e25563','#3fbf7f','#a78bfa','#e0a030'],ps=[];
  for(let i=0;i<(n||140);i++)ps.push({x:W/2+(Math.random()-.5)*W*.3,y:Hh*.35,vx:(Math.random()-.5)*16*devicePixelRatio,vy:(-Math.random()*16-6)*devicePixelRatio,r:(4+Math.random()*5)*devicePixelRatio,c:cores[i%cores.length],a:Math.random()*6,va:(Math.random()-.5)*.3,f:Math.random()<.3});
  let t=0;(function passo(){g.clearRect(0,0,W,Hh);ps.forEach(p=>{p.vy+=.45*devicePixelRatio;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;
    if(p.f){g.font=(p.r*3)+'px serif';g.fillText('✦',0,0);}else g.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);g.restore();});
    if(++t<170)requestAnimationFrame(passo);else c.remove();})();
}
function festa(novos){
  confete(novos.length>1?220:150);if(navigator.vibrate)navigator.vibrate([30,40,30]);
  const X=cx(),fala=FALAS[(X.HOJE()+nDest()+Object.keys(X.P.selos).length)%FALAS.length];
  let o=document.getElementById('festa');if(o)o.remove();
  o=document.createElement('div');o.id='festa';o.className='festa';o.setAttribute('role','dialog');o.setAttribute('aria-label','Conquista');
  o.innerHTML='<div class="festa-c"><div class="festa-agente"><span class="selo">✦</span><b>Agente Códice 360X</b></div>'+
    novos.map(s=>'<div class="festa-selo"><span class="festa-e">'+s[1]+'</span><div><small>Selo conquistado</small><h2>'+s[2]+'</h2><p>'+s[3]+'</p></div></div>').join('')+
    '<p class="festa-fala">“'+fala+'”</p><div class="acoes"><button class="btn pri" type="button" data-festa="ok">Continuar ✨</button><a class="btn" href="#/conquistas" data-festa="ver">🏆 Ver conquistas</a></div></div>';
  document.body.appendChild(o);o.querySelector('button').focus();
}
document.addEventListener('click',e=>{const f=e.target.closest('[data-festa]');if(f||e.target.id==='festa'){const o=document.getElementById('festa');if(o)o.remove();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=document.getElementById('festa');if(o)o.remove();}},true);
H.miniFesta=()=>{if(!cx().P.cfg.semFesta)confete(70);};

function telaConquistas(){
  const X=cx(),P=X.P;P.selos=P.selos||{};const ganhos=SELOS.filter(s=>P.selos[s[0]]).length;
  let s='<h1>🏆 Conquistas</h1><p class="sub">Os selos do Agente Códice 360X: '+ganhos+' de '+SELOS.length+'. Cada um chega com celebração.</p>';
  s+='<div class="cartao festa-mini"><span class="selo">✦</span><div><b>Agente Códice 360X</b><p>“'+FALAS[X.HOJE()%FALAS.length]+'”</p></div></div>';
  const nv=nivel(ganhos);s+='<div class="cartao nivel-c"><span class="e">'+nv.n[1]+'</span><div><small class="src">Seu nível</small><h3 style="margin:.1em 0">'+nv.n[2]+'</h3><small>'+(nv.prox?'Faltam '+(nv.prox[0]-ganhos)+' selo(s) para '+nv.prox[1]+' '+nv.prox[2]:'Nível máximo. 👑')+'</small></div></div>';
  s+='<div class="barra grande"><i style="width:'+Math.round(100*ganhos/SELOS.length)+'%"></i></div>';
  s+='<div class="selos">'+SELOS.map(x=>{const g=P.selos[x[0]];return '<div class="selo-c'+(g?' ganho':'')+'"><span class="e">'+(g?x[1]:'🔒')+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small>'+(g?'<small class="src">'+new Date(g).toLocaleDateString('pt-BR')+'</small>':'')+'</div>';}).join('')+'</div>';
  s+='<div class="acoes" style="margin-top:18px"><button class="btn" type="button" id="festa-teste">🎉 Celebrar de novo</button><label class="hl-ck"><input type="checkbox" id="cfg-festa"'+(P.cfg.semFesta?'':' checked')+'> Confete e celebração ao ganhar selos</label></div>';
  s+='<p class="src">🤓 Por que selos e não XP? No cânone, o XP é contado pelo Céu, não pela pessoa (Extrato de Honra, Ato nº 62), e prêmio externo pode gastar a motivação interna (Lepper, Greene e Nisbett, 1973). Os selos aqui são só espelho do seu estudo, como os placares da obra.</p>';
  return s;
}
document.addEventListener('click',e=>{if(e.target.closest('#festa-teste')){const P=cx().P;const g=SELOS.filter(s=>P.selos&&P.selos[s[0]]);festa(g.length?[g[g.length-1]]:[['','✦','Você está aqui','Abrir o Códice já é o primeiro passo']]);}});
document.addEventListener('change',e=>{if(e.target.id==='cfg-festa'){cx().P.cfg.semFesta=!e.target.checked;cx().salvar();cx().aviso(e.target.checked?'🎉 Celebrações ligadas':'Celebrações desligadas');}});

/* ═════════════ 3 · CALENDÁRIO COMEMORATIVO DO REINO ═════════════ */
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function datas(){
  const X=cx(),D=X.D,L=[];
  L.push({m:5,d:29,e:'☀️',t:'Dia da Luz que Curvou',x:'Aniversário do eclipse de 29/05/1919 em Sobral, que confirmou a curvatura da luz prevista por Einstein. Dia de honrar a ciência, os cientistas e o povo de Sobral (Ato nº 51, Art. 10; ratificado pelo Ato nº 52). Também é a 6ª das Sete Frestas (Ato nº 83).',ref:'#/ler/leis/lei-origem',grande:1,ano:1919});
  L.push({m:7,d:5,e:'🏛️',t:'Ano Zero do reino',x:'05/07/1773, marco inicial do calendário da Cidade-Origem, ratificado pelo Ato nº 52.',ref:'#/ler/leis/lei-origem',ano:1773,grande:1});
  L.push({m:11,d:14,e:'📰',t:'Aniversário do Diário Oficial',x:'Em 14/11/2026 saiu o Diário Oficial nº 001, com o Inciso XIV do Dia Sagrado e do Dia de Boa.',ref:'#/ler/diario/do-001',ano:2026,grande:1});
  D.dos.forEach(o=>{if(!o.d)return;const p=o.d.split('-');L.push({m:+p[1],d:+p[2],e:'🗞️',t:(o.n==='Extra'?'Edição Extra':'Diário nº '+o.n)+' · '+o.t,x:o.atos.map(a=>a.n+': '+a.t).join(' · '),ref:'#/ler/diario/do-'+o.n,ano:+p[0]});});
  return L;
}
function diasAte(m,d){const h=new Date();h.setHours(0,0,0,0);let a=new Date(h.getFullYear(),m-1,d);if(a<h)a=new Date(h.getFullYear()+1,m-1,d);return Math.round((a-h)/864e5);}
function telaCalendario(){
  const X=cx(),esc=X.esc,L=datas(),hoje=new Date();
  let s='<h1>📅 Calendário do reino</h1><p class="sub">As datas comemorativas do Realmetaverso e o aniversário de cada Diário Oficial. O Dia Sagrado não tem data: é o dia mais de boa de cada pessoa (Inciso XIV).</p>';
  const prox=L.filter(x=>x.grande).map(x=>Object.assign({n:diasAte(x.m,x.d)},x)).sort((a,b)=>a.n-b.n);
  s+='<div class="grade">'+prox.map(x=>'<div class="cartao cal-gr"><span class="cal-e">'+x.e+'</span><b>'+esc(x.t)+'</b><span class="cal-d">'+x.d+' de '+MES[x.m-1]+'</span><span class="cal-n">'+(x.n===0?'🎉 É hoje!':'faltam '+x.n+' dia'+(x.n===1?'':'s'))+'</span><small>'+esc(x.x)+'</small></div>').join('')+'</div>';
  s+='<div class="acoes"><button class="btn" type="button" id="cal-ics">📆 Pôr as datas no calendário do iPhone/Mac (.ics)</button></div>';
  for(let m=1;m<=12;m++){const doMes=L.filter(x=>x.m===m).sort((a,b)=>a.d-b.d);if(!doMes.length)continue;
    s+='<h2>'+MES[m-1][0].toUpperCase()+MES[m-1].slice(1)+'</h2><ul class="cal-lista">'+doMes.map(x=>{const eh=x.m===hoje.getMonth()+1&&x.d===hoje.getDate();return '<li'+(eh?' class="hoje"':'')+'><span class="cal-dia">'+String(x.d).padStart(2,'0')+'</span><span>'+x.e+' '+(x.ref?'<a href="'+x.ref+'">'+esc(x.t)+'</a>':'<b>'+esc(x.t)+'</b>')+(x.ano?' <span class="src">('+x.ano+')</span>':'')+(eh?' <span class="chip">hoje</span>':'')+'<br><small>'+esc(X.cut(x.x,180))+'</small></span></li>';}).join('')+'</ul>';}
  s+='<p class="src">🤓 Em 29/05/1919, as equipes de Andrew Crommelin e Charles Davidson fotografaram em Sobral as estrelas das Híades ao redor do Sol eclipsado; o desvio medido ficou perto dos 1,75″ previstos pela relatividade geral. Einstein teria dito que a questão concebida por sua mente foi respondida pelo céu luminoso do Brasil.</p>';
  return s;
}
function ics(){
  const L=datas().filter(x=>x.grande);const z=n=>String(n).padStart(2,'0');const ano=new Date().getFullYear();
  let t='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Codice 360X//Estudo//PT\r\nCALSCALE:GREGORIAN\r\n';
  L.forEach((x,i)=>{t+='BEGIN:VEVENT\r\nUID:codice360x-'+i+'@realmetaverso\r\nDTSTAMP:'+ano+'0101T000000Z\r\nDTSTART;VALUE=DATE:'+ano+z(x.m)+z(x.d)+'\r\nRRULE:FREQ=YEARLY\r\nSUMMARY:'+x.e+' '+x.t+'\r\nDESCRIPTION:'+x.x.replace(/[,;]/g,'\\$&')+'\r\nEND:VEVENT\r\n';});
  t+='END:VCALENDAR\r\n';
  const b=new Blob([t],{type:'text/calendar'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='calendario-realmetaverso.ics';document.body.appendChild(a);a.click();a.remove();
}
document.addEventListener('click',e=>{if(e.target.closest('#cal-ics'))ics();});

/* ═════════════ 4 · AGENTE CÓDICE 360X (conversa, sem internet) ═════════════ */
const PARE=new Set('a o e é de da do das dos que qual quais quem como onde quando por para pra com sem um uma uns umas no na nos nas ao aos se me fale sobre explique explica diga mostre o que significa significado oq isso essa esse sao são ser foi tem há ha the'.split(' '));
function responde(txt){
  const X=cx(),esc=X.esc,P=X.P,n=X.norm(txt).replace(/[?!.,;:]/g,' ').trim();
  const lk=(h,t)=>'<a href="'+h+'">'+t+'</a>';
  if(!n)return 'Escreva uma pergunta. 🙂';
  if(/^(oi|ola|bom dia|boa tarde|boa noite|ajuda|comandos?|o que voce faz)\b/.test(n))return '👋 Sou o <b>Agente Códice 360X</b> e funciono sem internet. Posso:<br>• responder “o que é…” com o glossário e o Códice (ex.: <i>o que é tombamento?</i>)<br>• achar leis, artigos, axiomas e Diários<br>• dizer o que revisar hoje, seu nível e o próximo selo<br>• mostrar a próxima data do reino e uma frase dos seus destaques<br>Tente: <i>revisar</i>, <i>nível</i>, <i>axioma do dia</i>, <i>calendário</i>, <i>destaques</i>.';
  if(/revis|card|flash/.test(n)){const v=X.totalVencidos();return '🃏 Você tem <b>'+v+'</b> card(s) para revisar hoje. '+lk('#/cards/revisao','Revisar agora →');}
  if(/nivel|selo|conquist|medalha/.test(n)){const g=Object.keys(P.selos||{}).length,nv=nivel(g);return nv.n[1]+' Seu nível: <b>'+nv.n[2]+'</b> ('+g+' de '+SELOS.length+' selos). '+(proximoSelo()||'')+' '+lk('#/conquistas','Ver conquistas →');}
  if(/calend|data|dia da luz|comemor|aniversari/.test(n)){const pr=datas().filter(x=>x.grande).map(x=>Object.assign({n:diasAte(x.m,x.d)},x)).sort((a,b)=>a.n-b.n)[0];return pr.e+' Próxima data do reino: <b>'+esc(pr.t)+'</b>, '+pr.d+' de '+MES[pr.m-1]+' ('+(pr.n?'faltam '+pr.n+' dias':'é hoje! 🎉')+'). '+lk('#/calendario','Calendário →');}
  if(/destaque|marca.?texto|frase/.test(n)){const ds=Object.values(D_());if(!ds.length)return '🖍️ Você ainda não marcou nada. Abra '+lk('#/ler','Ler o Códice')+', selecione uma frase e escolha a cor.';const f=ds[X.HOJE()%ds.length];return '🖍️ '+ds.length+' destaque(s). Um deles: <blockquote class="hl-q hl-'+f.cor+'">'+esc(X.cut(f.q,200))+'</blockquote>'+lk('#/destaques','Meus destaques →');}
  if(/axioma do dia|axioma de hoje/.test(n)){const a=X.C.PZ.ax60[X.HOJE()%X.C.PZ.ax60.length];return a.e+' <b>Axioma '+a.n+' '+esc(a.t)+'</b>: '+esc(a.x)+' '+lk('#/ler/axiomas/ax-'+a.n,'Abrir →');}
  if(/questao|questoes|simulado|prova|quiz/.test(n))return '✅ '+P.quiz.feitas+' questões feitas, '+(P.quiz.feitas?Math.round(100*P.quiz.certas/P.quiz.feitas):0)+'% de acerto. '+lk('#/quiz/*','Simulado →')+' · '+lk('#/quiz/erros','Caderno de erros →');
  const ps=n.split(/\s+/).filter(w=>w.length>1&&!PARE.has(w));if(!ps.length)return 'Não entendi. Tente uma palavra-chave, como <i>Sobral</i>, <i>XP</i> ou <i>Tribunal</i>.';
  const ix=X.indice();const nt=x=>X.norm(x.t);
  const sc=ix.map(x=>{let v=0;ps.forEach(p=>{if(nt(x).indexOf(p)>=0)v+=4;else if(x.q.indexOf(p)>=0)v+=1;});if(x.tipo==='Glossário'&&ps.every(p=>nt(x).indexOf(p)>=0))v+=6;if(ps.every(p=>x.q.indexOf(p)>=0))v+=3;return [v,x];}).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,4);
  if(!sc.length)return '🔎 Não achei <b>'+esc(txt)+'</b> no Códice. Tente outra palavra ou a '+lk('#/busca','busca completa')+'.';
  const top=sc[0][1];
  let r='📖 <b>'+esc(top.t)+'</b> <span class="src">('+top.tipo+')</span><br>'+esc(X.cut(top.s,380))+' '+lk(top.h,'Abrir no Códice →');
  if(sc.length>1)r+='<br><br>Também pode ajudar:<br>'+sc.slice(1).map(a=>'• '+lk(a[1].h,esc(X.cut(a[1].t,70)))+' <span class="src">('+a[1].tipo+')</span>').join('<br>');
  return r;
}
function telaAgente(){
  const H0=(cx().P.cfg.chat||[]).slice(-30);
  setTimeout(()=>{const i=document.getElementById('ag-in');if(i)i.focus({preventScroll:true});const c=document.getElementById('ag-log');if(c)c.scrollTop=c.scrollHeight;},30);
  return '<h1>🤖 Agente Códice 360X</h1><p class="sub">Pergunte sobre o Códice. Ele responde com o glossário, as leis, os artigos, os axiomas e os Diários deste app, sem internet.</p>'+
   '<div class="ag-log" id="ag-log" aria-live="polite">'+(H0.length?H0.map(m=>'<div class="ag-m ag-'+m[0]+'">'+m[1]+'</div>').join(''):'<div class="ag-m ag-a">'+responde('ajuda')+'</div>')+'</div>'+
   '<form class="ag-f" id="ag-f"><input class="campo" id="ag-in" autocomplete="off" placeholder="Ex.: o que é a Cláusula do Milhão?" aria-label="Pergunta ao Agente"><button class="btn pri" type="submit">Enviar</button></form>'+
   '<div class="acoes">'+['O que é tombamento?','Quem é o Anjo da Guarda?','revisar','nível','calendário','axioma do dia'].map(q=>'<button class="btn peq" type="button" data-agq="'+q+'">'+q+'</button>').join('')+'<button class="btn peq" type="button" id="ag-limpa">🧹 Limpar conversa</button></div>'+
   '<p class="src">O Agente daqui não usa IA nem internet: procura no texto do Códice deste aparelho. Para conversa livre, use o Claude com o site como fonte.</p>';
}
function pergunta(q){
  const X=cx(),P=X.P;P.cfg.chat=P.cfg.chat||[];const r=responde(q);
  P.cfg.chat.push(['u',X.esc(q)],['a',r]);P.cfg.chat=P.cfg.chat.slice(-40);P.cfg.perguntas=(P.cfg.perguntas||0)+1;X.marcaDia();X.salvar();
  const log=document.getElementById('ag-log');if(!log)return;if(P.cfg.chat.length===2)log.innerHTML='';
  log.insertAdjacentHTML('beforeend','<div class="ag-m ag-u">'+X.esc(q)+'</div><div class="ag-m ag-a">'+r+'</div>');log.scrollTop=log.scrollHeight;
}
document.addEventListener('submit',e=>{if(e.target.id==='ag-f'){e.preventDefault();const i=document.getElementById('ag-in');const v=i.value.trim();if(v){pergunta(v);i.value='';}}});
document.addEventListener('click',e=>{const q=e.target.closest('[data-agq]');if(q){pergunta(q.dataset.agq);return;}if(e.target.closest('#ag-limpa')){cx().P.cfg.chat=[];cx().salvar();cx().rota();}});

/* ═════════════ ganchos para o app.js ═════════════ */
H.pos=(nome,p)=>{if(nome==='ler'){if(p[1])pinta();else pintaIndice();}};
H.telas=()=>({agente:telaAgente,destaques:telaDestaques,conquistas:telaConquistas,calendario:telaCalendario});
H.home=()=>{
  const X=cx(),esc=X.esc,P=X.P;let s='';
  const prox=datas().filter(x=>x.grande).map(x=>Object.assign({n:diasAte(x.m,x.d)},x)).sort((a,b)=>a.n-b.n)[0];
  const hojeL=datas().filter(x=>{const h=new Date();return x.m===h.getMonth()+1&&x.d===h.getDate();});
  const ds=Object.values(D_());const frase=ds.length?ds[X.HOJE()%ds.length]:null;
  const ganhos=Object.keys(P.selos||{}).length;
  s+='<h2>✦ Do Agente Códice</h2><div class="grade">';
  if(hojeL.length)s+='<div class="cartao cal-gr"><span class="cal-e">🎉</span><b>Hoje no reino</b>'+hojeL.map(x=>'<span>'+x.e+' '+(x.ref?'<a href="'+x.ref+'">'+esc(x.t)+'</a>':esc(x.t))+(x.ano?' ('+x.ano+')':'')+'</span>').join('')+'</div>';
  else if(prox)s+='<a class="cartao cal-gr" href="#/calendario" style="text-decoration:none;color:inherit"><span class="cal-e">'+prox.e+'</span><b>'+esc(prox.t)+'</b><span class="cal-d">'+prox.d+' de '+MES[prox.m-1]+'</span><span class="cal-n">faltam '+prox.n+' dias</span></a>';
  s+=frase?'<a class="cartao" href="#/ler/'+frase.sec+'/hl-'+frase.id+'" style="text-decoration:none;color:inherit"><small class="src">🖍️ Frase do dia, dos seus destaques</small><blockquote class="hl-q hl-'+frase.cor+'" style="margin:.5em 0">'+esc(X.cut(frase.q,220))+'</blockquote>'+(frase.nota?'<small>📝 '+esc(X.cut(frase.nota,120))+'</small>':'')+'</a>'
    :'<a class="cartao" href="#/ler" style="text-decoration:none;color:inherit"><small class="src">🖍️ Destaques</small><p>Marque frases e parágrafos enquanto lê. Eles voltam aqui como “frase do dia” e viram flashcards.</p></a>';
  s+='<a class="cartao" href="#/conquistas" style="text-decoration:none;color:inherit"><small class="src">🏆 Conquistas</small><h3 style="margin:.3em 0">'+nivel(ganhos).n[1]+' '+nivel(ganhos).n[2]+'</h3><small>'+ganhos+' de '+SELOS.length+' selos</small><div class="barra"><i style="width:'+Math.round(100*ganhos/SELOS.length)+'%"></i></div><p class="src" style="margin-top:.6em">'+(proximoSelo()||'Todos os selos conquistados. 👑')+'</p></a>';
  return s+'</div>';
};
function proximoSelo(){const X=cx(),P=X.P;const s=SELOS.find(x=>!(P.selos||{})[x[0]]);return s?'Próximo: '+s[1]+' '+s[2]+' · '+s[3]:'';}
H.importa=(Q)=>{const P=cx().P;P.dest=Object.assign({},Q.dest||{},P.dest||{});P.selos=Object.assign({},Q.selos||{},P.selos||{});P.quiz.perf=Math.max(P.quiz.perf||0,(Q.quiz||{}).perf||0);};
})();
