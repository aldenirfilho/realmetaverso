/* Códice 360X · Estudo · módulo do Agente Códice
   Destaques (marca-texto em frases e parágrafos, com nota), conquistas com celebração,
   calendário comemorativo do reino. Carrega ANTES do app.js e usa window.CX (exposto pelo
   app.js) só na hora de rodar. Tudo fica neste aparelho (localStorage), como o resto do app. */
(function(){
'use strict';
const H=window.CXH={};
const cx=()=>window.CX;

/* ═════════════ 1 · DESTAQUES ═════════════ */
const CORES=[
  ['amarelo','💛','Importante'],
  ['verde','💚','Entendi'],
  ['azul','💙','Definição'],
  ['rosa','💗','Amei'],
  ['laranja','🧡','Revisar'],
];
const COR=k=>CORES.find(c=>c[0]===k)||CORES[0];
const BLK='p,li,h2,h3,h4,blockquote,dd,dt,td,th,figcaption,.x,.eco,.t';
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const leitor=()=>document.querySelector('#principal .leitor');
function blocos(raiz){return Array.from(raiz.querySelectorAll(BLK)).filter(b=>!b.querySelector(BLK)&&!b.closest('summary')&&b.textContent.trim());}
function D_(){const P=cx().P;P.dest=P.dest||{};return P.dest;}
function secAtual(){const m=location.hash.match(/^#\/ler\/([^/]+)/);return m?m[1]:null;}

function offEm(bloco,no,off){const r=document.createRange();r.setStart(bloco,0);r.setEnd(no,off);return r.toString().length;}
function apara(t,s,e){while(s<e&&/\s/.test(t[s]))s++;while(e>s&&/\s/.test(t[e-1]))e--;return [s,e];}
function nosTexto(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const a=[];let n;while((n=w.nextNode()))a.push(n);return a;}

function embrulha(bloco,s,e,h){
  let pos=0;const fatias=[];
  nosTexto(bloco).forEach(n=>{const a=pos,b=pos+n.data.length;pos=b;const i=Math.max(s,a),f=Math.min(e,b);if(f>i)fatias.push([n,i-a,f-a]);});
  fatias.forEach(([n,i,f],k)=>{let alvo=n;if(i>0)alvo=alvo.splitText(i);if(f-i<alvo.data.length)alvo.splitText(f-i);
    const m=document.createElement('mark');m.className='hl hl-'+h.cor+(h.nota?' com-nota':'');m.dataset.h=h.id;if(k===0)m.id='hl-'+h.id;
    alvo.parentNode.insertBefore(m,alvo);m.appendChild(alvo);});
}
function desembrulha(id){document.querySelectorAll('mark.hl[data-h="'+id+'"]').forEach(m=>{const p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize();});}
function acha(lista,h){
  const b=lista[h.bi];if(b&&b.textContent.slice(h.s,h.e)===h.q)return [b,h.s,h.e];
  for(const x of lista){const i=x.textContent.indexOf(h.q);if(i>=0)return [x,i,i+h.q.length];}
  return null;
}
function pinta(){
  const L=leitor(),sec=secAtual();if(!L||!sec)return;
  const lista=blocos(L);let n=0;
  Object.values(D_()).filter(h=>h.sec===sec).sort((a,b)=>(b.e-b.s)-(a.e-a.s)).forEach(h=>{const r=acha(lista,h);if(r){embrulha(r[0],r[1],r[2],h);n++;}else h.perdido=1;});
  const cab=document.querySelector('#principal h1');
  if(cab&&!document.getElementById('hl-modo')){
    const bar=document.createElement('div');bar.className='hl-topo';
    bar.innerHTML='<button class="btn peq'+(cx().P.cfg.hlModo?' pri':'')+'" type="button" id="hl-modo" aria-pressed="'+(!!cx().P.cfg.hlModo)+'">🖍️ Modo marca-texto'+(cx().P.cfg.hlModo?': ligado':'')+'</button>'+
      '<span class="hl-paleta" role="group" aria-label="Cor do marca-texto">'+CORES.map(c=>'<button type="button" class="hl-dot hl-'+c[0]+(c[0]===(cx().P.cfg.hlCor||'amarelo')?' on':'')+'" data-hlcor="'+c[0]+'" title="'+c[2]+'" aria-label="'+c[2]+'"></button>').join('')+'</span>'+
      '<a class="btn peq" href="#/destaques/'+sec+'">📚 '+n+' destaque'+(n===1?'':'s')+' aqui</a>';
    const sub=cab.nextElementSibling&&cab.nextElementSibling.classList.contains('sub')?cab.nextElementSibling:cab;
    sub.after(bar);
    const dica=document.createElement('p');dica.className='hl-dica';
    dica.textContent=cx().P.cfg.hlModo?'Toque num parágrafo para marcar inteiro. Toque num destaque para nota, cor ou apagar.':'Selecione uma frase para marcar. Ou ligue o Modo marca-texto e toque nos parágrafos.';
    bar.after(dica);
  }
}

/* barra que aparece com a seleção */
let pend=null,escondeT=null;
function barra(){
  let b=document.getElementById('hl-bar');if(b)return b;
  b=document.createElement('div');b.id='hl-bar';b.className='hl-bar';b.hidden=true;b.setAttribute('role','toolbar');b.setAttribute('aria-label','Marcar o trecho');
  b.innerHTML=CORES.map(c=>'<button type="button" class="hl-dot hl-'+c[0]+'" data-marca="'+c[0]+'" aria-label="Marcar: '+c[2]+'" title="'+c[2]+'"></button>').join('')+
    '<button type="button" class="hl-b" data-marca="par" title="Marcar o parágrafo inteiro">¶</button><button type="button" class="hl-b" data-marca="nota" title="Marcar com nota">📝</button><button type="button" class="hl-b" data-marca="copia" title="Copiar">📋</button><button type="button" class="hl-b" data-marca="sai" aria-label="Fechar">✕</button>';
  b.addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(escondeT);});
  b.addEventListener('click',e=>{const k=e.target.closest('[data-marca]');if(!k||!pend)return;const a=k.dataset.marca;
    if(a==='sai'){fechaBar();return;}
    if(a==='copia'){copia(pend.map(p=>p.q).join(' '));fechaBar();return;}
    if(a==='par')pend=pend.map(p=>{const t=p.b.textContent,[s,e]=apara(t,0,t.length);return Object.assign({},p,{s,e,q:t.slice(s,e)});});
    const cor=(a==='par'||a==='nota')?(cx().P.cfg.hlCor||'amarelo'):a;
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
function cria(lista,cor){
  const P=cx().P,D=D_(),g=lista.length>1?novoId():null,ids=[];
  const bb=document.getElementById('hl-bar');if(bb)bb.hidden=true;
  lista.forEach(p=>{const id=novoId();D[id]={id,sec:p.sec,bi:p.bi,s:p.s,e:p.e,q:p.q,cor,nota:'',em:Date.now(),g,card:1};embrulha(p.b,p.s,p.e,D[id]);ids.push(id);});
  P.cfg.hlUsadas=P.cfg.hlUsadas||{};P.cfg.hlUsadas[cor]=1;
  cx().marcaDia();cx().salvar();contaTopo();
  cx().aviso(COR(cor)[1]+' Marcado'+(lista.length>1?' ('+lista.length+' trechos)':''));
  return ids;
}
function contaTopo(){const a=document.querySelector('.hl-topo a');if(!a)return;const n=Object.values(D_()).filter(h=>h.sec===secAtual()).length;a.textContent='📚 '+n+' destaque'+(n===1?'':'s')+' aqui';}
function copia(t){const txt='“'+t+'” · Códice 360X';if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>cx().aviso('📋 Copiado'),()=>cx().aviso('Não consegui copiar'));}

/* janela de um destaque */
function abre(id,focaNota){
  const h=D_()[id];if(!h)return;const S=cx().SEC[h.sec]||{e:'📖',t:h.sec};
  cx().caixa('<div class="hl-pop"><p class="src">'+S.e+' '+cx().esc(S.t)+' · '+new Date(h.em).toLocaleDateString('pt-BR')+'</p>'+
    '<blockquote class="hl-q hl-'+h.cor+'">'+cx().esc(h.q)+'</blockquote>'+
    '<div class="hl-cores" role="group" aria-label="Trocar a cor">'+CORES.map(c=>'<button type="button" class="hl-chip hl-'+c[0]+(c[0]===h.cor?' on':'')+'" data-hlset="'+c[0]+'">'+c[1]+' '+c[2]+'</button>').join('')+'</div>'+
    '<label class="src" for="hl-nota">📝 Sua nota</label><textarea class="campo hl-nota" id="hl-nota" rows="3" placeholder="Por que marcou? Uma ligação com outro Ato, uma dúvida…">'+cx().esc(h.nota||'')+'</textarea>'+
    '<label class="hl-ck"><input type="checkbox" id="hl-card"'+(h.card!==0?' checked':'')+'> Virar flashcard no baralho “Meus destaques”</label>'+
    '<div class="acoes"><button class="btn pri" type="button" data-hlok="'+id+'">Salvar</button><button class="btn" type="button" data-hlcopia="'+id+'">📋 Copiar</button>'+(navigator.share?'<button class="btn" type="button" data-hlshare="'+id+'">📤 Compartilhar</button>':'')+'<button class="btn" type="button" data-hldel="'+id+'">🗑️ Apagar</button></div></div>');
  if(focaNota)setTimeout(()=>{const t=document.getElementById('hl-nota');if(t)t.focus();},50);
}
function salvaPop(id){const h=D_()[id];if(!h)return;const t=document.getElementById('hl-nota'),c=document.getElementById('hl-card');
  if(t)h.nota=t.value.trim();if(c)h.card=c.checked?1:0;
  document.querySelectorAll('mark.hl[data-h="'+id+'"]').forEach(m=>{m.className='hl hl-'+h.cor+(h.nota?' com-nota':'');});
  cx().salvar();}

document.addEventListener('selectionchange',()=>{clearTimeout(lerSelecao.t);lerSelecao.t=setTimeout(lerSelecao,220);});
document.addEventListener('click',e=>{
  const t=e.target;
  const set=t.closest('[data-hlset]');if(set){const pop=set.closest('.hl-pop'),id=pop.querySelector('[data-hlok]').dataset.hlok,h=D_()[id];h.cor=set.dataset.hlset;
    pop.querySelectorAll('.hl-chip').forEach(x=>x.classList.toggle('on',x===set));pop.querySelector('.hl-q').className='hl-q hl-'+h.cor;salvaPop(id);return;}
  const ok=t.closest('[data-hlok]');if(ok){salvaPop(ok.dataset.hlok);cx().fechaCaixa();cx().aviso('Salvo ✓');if(location.hash.indexOf('#/destaques')===0)cx().rota();return;}
  const cp=t.closest('[data-hlcopia]');if(cp){copia(D_()[cp.dataset.hlcopia].q);return;}
  const sh=t.closest('[data-hlshare]');if(sh){const h=D_()[sh.dataset.hlshare];navigator.share({text:'“'+h.q+'” · Códice 360X'+(h.nota?'\n📝 '+h.nota:'')}).catch(()=>{});return;}
  const del=t.closest('[data-hldel]');if(del){const id=del.dataset.hldel;if(!confirm('Apagar este destaque?'))return;delete D_()[id];cx().P.cards&&delete cx().P.cards['hl:'+id];desembrulha(id);cx().salvar();cx().fechaCaixa();contaTopo();cx().aviso('Destaque apagado');if(location.hash.indexOf('#/destaques')===0)cx().rota();return;}
  const modo=t.closest('#hl-modo');if(modo){const P=cx().P;P.cfg.hlModo=!P.cfg.hlModo;cx().salvar();cx().aviso(P.cfg.hlModo?'🖍️ Modo marca-texto ligado':'Modo marca-texto desligado');
    modo.classList.toggle('pri',!!P.cfg.hlModo);modo.setAttribute('aria-pressed',!!P.cfg.hlModo);modo.textContent='🖍️ Modo marca-texto'+(P.cfg.hlModo?': ligado':'');
    const d=document.querySelector('.hl-dica');if(d)d.textContent=P.cfg.hlModo?'Toque num parágrafo para marcar inteiro. Toque num destaque para nota, cor ou apagar.':'Selecione uma frase para marcar. Ou ligue o Modo marca-texto e toque nos parágrafos.';return;}
  const pc=t.closest('[data-hlcor]');if(pc){cx().P.cfg.hlCor=pc.dataset.hlcor;cx().salvar();document.querySelectorAll('.hl-topo .hl-dot').forEach(x=>x.classList.toggle('on',x===pc));cx().aviso(COR(pc.dataset.hlcor)[1]+' '+COR(pc.dataset.hlcor)[2]);return;}
  const L=leitor();if(!L||!L.contains(t))return;
  const sel=getSelection();if(sel&&!sel.isCollapsed)return;
  const m=t.closest('mark.hl');if(m){e.preventDefault();abre(m.dataset.h);return;}
  if(cx().P.cfg.hlModo&&!t.closest('a,button,summary,input,select,textarea,[data-prancha],[data-diag]')){
    const b=t.closest(BLK);const lista=blocos(L);const bi=lista.indexOf(b);if(bi<0)return;
    const tx=b.textContent,[s,ee]=apara(tx,0,tx.length);cria([{b,bi,s,e:ee,q:tx.slice(s,ee),sec:secAtual()}],cx().P.cfg.hlCor||'amarelo');
  }
},true);

/* tela: meus destaques */
function telaDestaques(filtroSec){
  const X=cx(),esc=X.esc,todos=Object.values(D_()).sort((a,b)=>b.em-a.em);
  let s='<h1>🖍️ Meus destaques</h1><p class="sub">'+todos.length+' trechos marcados no Códice, com as suas notas. Cada um vira flashcard no baralho “Meus destaques”.</p>';
  if(!todos.length)return s+'<div class="cartao vazio-dest"><p>Nada marcado ainda. 🖍️</p><p>Abra <a href="#/ler">Ler o Códice</a>, selecione uma frase e escolha a cor. Ou ligue o <b>Modo marca-texto</b> e toque num parágrafo para marcar inteiro.</p><p class="src">Cores: '+CORES.map(c=>c[1]+' '+c[2]).join(' · ')+'</p></div>';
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
  ['arco','🌈','Arco das cores','Usou as 5 cores do marca-texto',X=>Object.keys(X.P.cfg.hlUsadas||{}).length>=5],
  ['coruja','🦉','Coruja do Códice','Estudou depois das 23 h',X=>X.P.cfg.coruja],
  ['luz','☀️','Testemunha da Luz','Estudou num 29 de maio, Dia da Luz que Curvou',X=>X.P.cfg.diaLuz],
];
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
    if(novos.length){novos.forEach(s=>{P.selos[s[0]]=Date.now();});X.salvar();
      if(!P.cfg.semFesta)setTimeout(()=>festa(novos),350);}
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

/* ═════════════ ganchos para o app.js ═════════════ */
H.pos=(nome,p)=>{if(nome==='ler'&&p[1])pinta();};
H.telas=()=>({destaques:telaDestaques,conquistas:telaConquistas,calendario:telaCalendario});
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
  s+='<a class="cartao" href="#/conquistas" style="text-decoration:none;color:inherit"><small class="src">🏆 Conquistas</small><h3 style="margin:.3em 0">'+ganhos+' de '+SELOS.length+' selos</h3><div class="barra"><i style="width:'+Math.round(100*ganhos/SELOS.length)+'%"></i></div><p class="src" style="margin-top:.6em">'+(proximoSelo()||'Todos os selos conquistados. 👑')+'</p></a>';
  return s+'</div>';
};
function proximoSelo(){const X=cx(),P=X.P;const s=SELOS.find(x=>!(P.selos||{})[x[0]]);return s?'Próximo: '+s[1]+' '+s[2]+' · '+s[3]:'';}
H.importa=(Q)=>{const P=cx().P;P.dest=Object.assign({},Q.dest||{},P.dest||{});P.selos=Object.assign({},Q.selos||{},P.selos||{});P.quiz.perf=Math.max(P.quiz.perf||0,(Q.quiz||{}).perf||0);};
})();
