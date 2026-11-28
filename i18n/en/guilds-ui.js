
{
const D=JSON.parse(document.getElementById('dados').textContent);
const $=s=>document.querySelector(s);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>Number(n).toLocaleString('en-US');
const SELO={'Ouro':'#d6ad55','Prata':'#c4cad4','Bronze':'#c58a5a','Em observação':'#e8b04a','Em apuração':'#8d897d'};
const GRAU={'Mestre':'🏰','Oficial':'⚒️','Aprendiz':'🕯️'};
const RANK_LABEL={Mestre:'Master',Oficial:'Journeyman',Aprendiz:'Apprentice'};
const SEAL_LABEL={Ouro:'Gold',Prata:'Silver',Bronze:'Bronze','Em observação':'Under observation','Em apuração':'Under review'};
const rankName=g=>RANK_LABEL[g]||g;
const sealName=s=>SEAL_LABEL[s]||s;
const OFK=Object.keys(D.oficios);
function pref(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
/* pele e fonte, as mesmas chaves das outras páginas do site */
const r=document.documentElement,bp=$('#b-pele'),bf=$('#b-fonte');
function liga(b,a,val,on){if(on)r.setAttribute(a,val);else r.removeAttribute(a);b.setAttribute('aria-pressed',on?'true':'false');}
liga(bp,'data-pele','pergaminho',pref('rm-pele')==='1');liga(bf,'data-fonte','dys',pref('rm-fonte')==='1');
bp.addEventListener('click',()=>{const on=bp.getAttribute('aria-pressed')!=='true';liga(bp,'data-pele','pergaminho',on);pref('rm-pele',on?'1':'0');});
bf.addEventListener('click',()=>{const on=bf.getAttribute('aria-pressed')!=='true';liga(bf,'data-fonte','dys',on);pref('rm-fonte',on?'1':'0');});
/* simulação guardada só neste navegador */
let SIM={};try{SIM=JSON.parse(pref('rm-guildas-sim')||'{}')||{};}catch(e){SIM={};}
const salvaSim=()=>pref('rm-guildas-sim',JSON.stringify(SIM));
function grau(n,selo){return n>=4&&['Ouro','Prata','Bronze'].includes(selo)?'Mestre':n>=2?'Oficial':'Aprendiz';}
function conta(e,extra){const v=Object.values(e.pr);const np=v.filter(x=>x[0]==='p').length,npar=v.length-np;const s=(extra||[]).length;return {xp:e.base+10000*(np+s)+5000*npar,n:v.length+s};}
/* placar */
const tot=D.emp.reduce((a,e)=>a+e.xp,0),cg=g=>D.emp.filter(e=>e.grau===g).length;
$('#placar').innerHTML=[[D.emp.length,'registered guilds'],[OFK.length,'crafts'],[cg('Mestre')+' · '+cg('Oficial')+' · '+cg('Aprendiz'),'Masters · Journeymen · Apprentices'],[nf(tot),'Board Honor XP']].map(x=>'<div><strong>'+esc(x[0])+'</strong><span>'+esc(x[1])+'</span></div>').join('');
/* filtros */
$('#f-of').innerHTML='<option value="">All crafts</option>'+OFK.map(k=>'<option value="'+k+'">'+esc(D.oficios[k][0]+' '+D.oficios[k][1])+'</option>').join('');
$('#f-casa').innerHTML='<option value="">All Houses</option>'+Object.keys(D.casas).map(k=>'<option value="'+k+'">'+esc(D.casas[k][0]+' House of '+D.casas[k][1])+'</option>').join('');
const nomeCasa=k=>{const c=D.casas[k];return c[0]+' House of '+c[1];};
/* a Mesa da Junta: treze escudos em arco */
const ESC='M0 -30 L26 -22 V2 C26 18 14 28 0 34 C-14 28 -26 18 -26 2 V-22 Z';
function mesa(){const cx=320,cy=330,R=262;let h='<defs><radialGradient id="gl" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#4fd8e8" stop-opacity=".22"/><stop offset="1" stop-color="#4fd8e8" stop-opacity="0"/></radialGradient></defs><circle cx="320" cy="250" r="150" fill="url(#gl)"/>';
 h+='<path d="M'+(cx-R)+' '+cy+' A'+R+' '+R+' 0 0 1 '+(cx+R)+' '+cy+'" fill="none" stroke="var(--linha)" stroke-width="2" stroke-dasharray="3 6"/>';
 OFK.forEach((k,i)=>{const a=Math.PI-(i*Math.PI/(OFK.length-1)),x=cx+R*Math.cos(a),y=cy-R*Math.sin(a)*0.95,n=D.emp.filter(e=>e.oficio===k).length;
  h+='<g class="esc" tabindex="0" role="button" data-of="'+k+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')"><title>'+esc('Craft '+D.oficios[k][1]+': '+n+' guilds')+'</title><path d="'+ESC+'" fill="var(--painel2)" stroke="var(--ouro)" stroke-width="2"/><text y="-2" text-anchor="middle" font-size="22">'+D.oficios[k][0]+'</text><text y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ouro2)">'+n+'</text></g>';});
 h+='<g transform="translate(320 250)"><path d="M0 -78 L66 -58 V4 C66 46 36 70 0 86 C-36 70 -66 46 -66 4 V-58 Z" fill="var(--painel)" stroke="var(--ouro)" stroke-width="4"/><path d="M0 -66 L54 -49 V3 C54 38 29 58 0 72 C-29 58 -54 38 -54 3 V-49 Z" fill="none" stroke="var(--ciano)" stroke-width="1.5" opacity=".7"/><text y="-14" text-anchor="middle" font-size="34">🏘️</text><text y="22" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ouro2)" font-family="Cinzel,Georgia,serif">COMPANY</text><text y="44" text-anchor="middle" font-size="13" fill="var(--tinta2)">'+D.emp.length+' guilds</text></g>';
 $('#mesa').innerHTML=h;
 document.querySelectorAll('.esc').forEach(g=>{const f=()=>{const v=$('#f-of').value===g.dataset.of?'':g.dataset.of;$('#f-of').value=v;desenha();document.getElementById('registro').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});};g.addEventListener('click',f);g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();f();}});});}
/* registro */
function potsHtml(e){const p=Object.keys(e.pr).map(k=>D.pot[k][0]).join(''),m=e.missao.map(k=>D.pot[k][0]).join('');return '<div class="pots" aria-label="Potentials">'+(p||'—')+' <small>practiced</small> · '+m+' <small>mission</small></div>';}
function carta(e){const of=D.oficios[e.oficio];return '<button class="carta" type="button" data-id="'+esc(e.id)+'"><div class="cab"><span class="em" aria-hidden="true">'+of[0]+'</span><div><h3>'+esc(e.nome)+' '+e.flag+'</h3><div class="sub">Craft of '+esc(of[1])+' · '+esc(nomeCasa(e.casa))+'</div></div></div><div class="selos"><span class="chip selo" style="--c:'+SELO[e.selo]+'">Coat of Arms '+esc(sealName(e.selo))+' · '+esc(String(e.itr))+'</span><span class="chip">'+GRAU[e.grau]+' '+esc(rankName(e.grau))+'</span>'+(e.nova?'<span class="chip nova">✨ new</span>':'')+'</div><div class="xp"><strong>'+nf(e.xp)+' XP</strong><span>of Honor</span></div>'+potsHtml(e)+'</button>';}
function desenha(){const q=$('#q').value.trim().toLowerCase(),fo=$('#f-of').value,fc=$('#f-casa').value,fg=$('#f-grau').value,ord=$('#f-ord').value;
 let L=D.emp.filter(e=>(!fo||e.oficio===fo)&&(!fc||e.casa===fc)&&(!fg||e.grau===fg)&&(!q||(e.nome+' '+e.grupo+' '+e.pais+' '+D.oficios[e.oficio][1]+' '+e.setor).toLowerCase().includes(q)));
 L.sort(ord==='nome'?(a,b)=>a.nome.localeCompare(b.nome,'en'):ord==='itr'?(a,b)=>b.itr-a.itr:(a,b)=>b.xp-a.xp);
 $('#grade').innerHTML=L.length?L.map(carta).join(''):'<div class="vazio">No guild matches these filters. <button class="btn" type="button" id="limpa">Clear filters</button></div>';
 $('#cont').textContent=L.length+' of '+D.emp.length;
 document.querySelectorAll('.esc').forEach(g=>g.classList.toggle('ativo',g.dataset.of===fo));
 const lb=$('#limpa');if(lb)lb.addEventListener('click',()=>{['#q','#f-of','#f-casa','#f-grau'].forEach(s=>$(s).value='');desenha();});
 try{pref('rm-guildas-filtro-en',JSON.stringify({fo,fc,fg,ord}));}catch(e){}}
/* ficha */
const dlg=$('#ficha');
function ficha(id){const e=D.emp.find(x=>x.id===id);if(!e)return;const of=D.oficios[e.oficio],sim=SIM[id]||[];const c=conta(e,sim),g=grau(c.n,e.selo);
 const pil=D.pilares.map(([k,n])=>{const v=e.p[k];return '<div class="barra"><span>'+esc(n)+'</span><i><b style="width:'+(v==null?0:v)+'%"></b></i><em>'+(v==null?'n/a':v)+'</em></div>';}).join('');
 const pots=Object.keys(D.pot).map(k=>{const P=D.pot[k],pr=e.pr[k],mi=e.missao.includes(+k);let cls=pr?'pr':mi?'mi':'',lado;
  if(pr)lado='<span class="est">'+(pr[0]==='p'?'✅ practiced':'◐ in part')+'</span>';else lado='<label><input type="checkbox" data-sim="'+k+'"'+(sim.includes(+k)?' checked':'')+'> Simulate</label>';
  const desc=pr?esc(pr[1])+(pr[2]?' <a href="'+esc(pr[2])+'" rel="noopener">source</a>':''):esc(P[2]);
  return '<li class="'+cls+'"><span class="e" aria-hidden="true">'+P[0]+'</span><p><span class="t">'+esc(P[1])+(mi?' · ⭐ mission':'')+'</span><br><span class="d">'+desc+'</span></p>'+lado+'</li>';}).join('');
 const fontes=(e.fontes||[]).map(f=>'<li><a href="'+esc(f[1])+'" rel="noopener">'+esc(f[0])+'</a></li>').join('');
 $('#fi').innerHTML='<div class="topf"><span class="em" aria-hidden="true">'+of[0]+'</span><div><p style="margin:0;color:var(--ciano);font-weight:700">Craft of '+esc(of[1])+(e.nova?' · ✨ new to the Board':'')+'</p><h2 id="fi-nome">'+esc(e.nome)+' '+e.flag+'</h2><p style="margin:2px 0 0;color:var(--tinta2)">'+esc(e.grupo)+' · '+esc(e.setor)+' · '+esc(e.pais)+'</p></div><button class="btn fecha" type="button" id="fecha" aria-label="Close the record">✕</button></div>'+
 '<div class="duas"><div class="caixa"><h3>⚜️ Registry</h3><p><b>Role:</b> '+esc(of[2])+'</p><p><b>House:</b> '+esc(nomeCasa(e.casa))+', the pillar in which it stands out most among the '+D.emp.length+'.</p><p><b>Coat of Arms:</b> <span class="chip selo" style="--c:'+SELO[e.selo]+'">'+esc(sealName(e.selo))+' · '+esc(String(e.itr))+'</span> with '+e.cob+' of 8 pillars measured.</p><p><b>Rank:</b> '+GRAU[e.grau]+' '+esc(rankName(e.grau))+' · <b>Honor XP:</b> '+nf(e.xp)+'</p><p style="color:var(--tinta2);font-size:.92rem">'+esc(e.destaque)+'</p></div>'+
 '<div class="caixa"><h3>📊 The 8 audit pillars</h3><div class="barras">'+pil+'</div></div></div>'+
 '<h3 style="margin:18px 0 8px">🔮 The 12 potentials</h3><ul class="lista" id="fi-pots">'+pots+'</ul>'+
 '<div class="sim" id="fi-sim" aria-live="polite"></div>'+
 '<div class="caixa" style="margin-top:12px"><h3>🤝 Partnership Share in the real world</h3><p>'+esc(e.instr)+'.</p><p style="color:var(--tinta2);font-size:.9rem">Educational information, not an investment recommendation.</p></div>'+
 (fontes?'<div class="caixa" style="margin-top:12px"><h3>📚 Audit sources</h3><ul style="margin:0;padding-left:1.2em">'+fontes+'</ul></div>':'')+
 '<div class="acoesf"><button class="btn forte" type="button" id="copia">📋 Copy the oath</button><button class="btn" type="button" id="limpasim">↺ Clear simulation</button></div><textarea id="saida" hidden aria-label="Oath text"></textarea>';
 const atual=()=>{const s=SIM[id]||[],cc=conta(e,s),gg=grau(cc.n,e.selo);$('#fi-sim').innerHTML=s.length?'<p><b>Simulation:</b> by adopting '+s.map(k=>D.pot[k][0]+' '+esc(D.pot[k][1])).join(', ')+', the guild would reach <b>'+nf(cc.xp)+' XP</b> and the rank of <b>'+GRAU[gg]+' '+rankName(gg)+'</b>.</p>':'<p>Select <b>Simulate</b> for a potential to see the XP and Rank the guild would reach.</p>';};
 atual();
 $('#fi-pots').addEventListener('change',ev=>{const k=+ev.target.dataset.sim;if(!k)return;let s=SIM[id]||[];s=ev.target.checked?[...new Set([...s,k])]:s.filter(x=>x!==k);if(s.length)SIM[id]=s;else delete SIM[id];salvaSim();atual();});
 $('#limpasim').addEventListener('click',()=>{delete SIM[id];salvaSim();document.querySelectorAll('#fi-pots input').forEach(i=>i.checked=false);atual();});
 $('#copia').addEventListener('click',async()=>{const s=SIM[id]||[],cc=conta(e,s);const txt=['Realmetaverso Guild Council · Act No. 53','Guild: '+e.nome+' ('+e.pais+')','Craft of '+of[1]+' · '+nomeCasa(e.casa).replace(/^\S+ /,''),'Coat of Arms: '+sealName(e.selo)+' ('+String(e.itr)+') · Rank: '+rankName(e.grau)+' · Honor XP: '+nf(e.xp),'Practices: '+(Object.keys(e.pr).map(k=>D.pot[k][1]).join(', ')||'no potentials yet'),'Mission: '+e.missao.map(k=>D.pot[k][1]).join(', '),'Oath: Social Quota before the Partnership Share · Houses open to everyone · accountability through the 5 signs of the Worthy Institution',(s.length?'Simulation: '+s.map(k=>D.pot[k][1]).join(', ')+' → '+nf(cc.xp)+' XP':''),'ALDENIR ROCHA DE OLIVEIRA FILHO · PROJECT 360X'].filter(Boolean).join('\n');const out=$('#saida');try{await navigator.clipboard.writeText(txt);$('#copia').textContent='✅ Copied';}catch(err){out.value=txt;out.hidden=false;out.focus();out.select();}});
 $('#fecha').addEventListener('click',()=>dlg.close());
 if(!dlg.open)dlg.showModal();if(location.hash!=='#ficha-'+id)history.replaceState(null,'','#ficha-'+id);}
dlg.addEventListener('close',()=>{if(location.hash.startsWith('#ficha-'))history.replaceState(null,'',location.pathname+location.search);});
dlg.addEventListener('click',ev=>{if(ev.target===dlg)dlg.close();});
$('#grade').addEventListener('click',ev=>{const b=ev.target.closest('.carta');if(b)ficha(b.dataset.id);});
/* ofícios */
$('#t-of').innerHTML=OFK.map(k=>{const o=D.oficios[k],m=D.emp.filter(e=>e.oficio===k).map(e=>e.nome).join(', ');return '<tr><td><b>'+o[0]+' '+esc(o[1])+'</b></td><td>'+esc(o[2])+'</td><td>'+esc(m)+'</td></tr>';}).join('');
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||'';}}).observe(document.body,{childList:true,subtree:true});
['#q','#f-of','#f-casa','#f-grau','#f-ord'].forEach(s=>$(s).addEventListener('input',desenha));
try{const f=JSON.parse(pref('rm-guildas-filtro-en')||'{}');if(f.ord)$('#f-ord').value=f.ord;if(f.fg)$('#f-grau').value=f.fg;}catch(e){}
mesa();desenha();
const abreHash=()=>{const m=/^#ficha-([a-z0-9-]+)$/.exec(location.hash);if(m)ficha(m[1]);};
window.addEventListener('hashchange',abreHash);abreHash();
}
