/* ÉGIDE 360X · laboratório estatístico com séries fictícias. Código de origem: PR nº 94 (GPT). */
(function(){
'use strict';
// ÉGIDE 360X, v1.0. Exercício fechado. Sem leitura de arquivos ou acesso à rede.
const cases={
 mudanca:['Brasil','A taxa aumentou','Registros de compras de saúde com uma inconsistência documental por 10 mil registros avaliados.','Campo ausente','Datas incompatíveis'],
 volume:['Brasil','O volume dobrou','Registros de compras de saúde com uma inconsistência documental por 10 mil registros avaliados.','Campo ausente','Datas incompatíveis'],
 revisao:['Brasil','A definição mudou','A equipe mudou o critério para classificar campos ausentes a partir do mês 13.','Campo ausente','Datas incompatíveis'],
 mix:['Mundo','Os canais mudaram','Atendimentos com pedido de orientação sobre ofertas de trabalho suspeitas por 10 mil atendimentos.','Canal remoto','Canal presencial'],
 mundo:['Mundo','A procura aumentou','Atendimentos com pedido de orientação sobre ofertas de trabalho suspeitas por 10 mil atendimentos.','Canal remoto','Canal presencial'],
 lacuna:['Mundo','Faltou cobertura','Pedidos de orientação por 10 mil atendimentos. Confira a cobertura em cada mês.','Canal remoto','Canal presencial'],
 unidades:['Mundo','Unidades incompatíveis','Uma série passou de atendimentos para mensagens no mês 13. Uma pessoa pode enviar várias mensagens.','Canal remoto','Canal presencial']
};
const nomes=['Guardião do escopo','Cartógrafo de fontes','Linha de base','Sentinela','Prisma','Contraprova','Brasil','Mundo','Amparo','Memória'];
const sum=a=>a.reduce((x,y)=>x+y,0);
const fmt=(v,n=1)=>Number.isFinite(v)?v.toLocaleString('pt-BR',{minimumFractionDigits:n,maximumFractionDigits:n}):'—';
function cenario(k){
 if(!Object.hasOwn(cases,k)) throw Error('Exercício inexistente');
 const b=[8,12,9,11,10,10,11,9,12,8,10,10];
 return b.concat([10,10,10,10,10,10]).map((n,i)=>{
   const t=i+1,pos=t>12;
   if(pos&&['mudanca','revisao','mundo','volume','lacuna','unidades'].includes(k)) n=20;
   const a=k==='mix'&&pos?9:Math.floor(n/2);
   return {t,e:k==='volume'&&pos?2000:1000,a,b:n-a,cob:k==='lacuna'&&t===14?0.6:1,versao:k==='revisao'&&pos?2:1,unidade:k==='unidades'&&pos?2:1};
 });
}
function escopo(ds){
 const ch='a,b,cob,e,t,unidade,versao';
 return Array.isArray(ds)&&ds.length>=13&&ds.length<=18&&ds.every(d=>
   d&&Object.getPrototypeOf(d)===Object.prototype&&Object.keys(d).sort().join(',')===ch
   &&[d.a,d.b,d.t,d.e,d.versao,d.unidade].every(Number.isSafeInteger)&&d.a>=0&&d.b>=0&&
   d.a+d.b<=d.e&&d.e>0&&d.e<=1e7&&[1,2].includes(d.unidade)&&[1,2].includes(d.versao)
   &&Number.isFinite(d.cob)&&d.cob>=0&&d.cob<=1);
}
function cartografia(ds){
 for(let i=0;i<ds.length;i++){
  const d=ds[i],m=' no mês '+(i+1)+'. ';
  if(d.t!==i+1)return 'Lacuna ou repetição'+m+'Conferir a sequência original.';
  if(d.cob<0.9)return 'Cobertura abaixo de 90%'+m+'Pedir a versão completa do agregado.';
  if(d.versao!==ds[0].versao)return 'Definição alterada'+m+'Recalcular a referência sob uma única regra.';
  if(d.unidade!==ds[0].unidade)return 'Unidades diferentes'+m+'Manter séries separadas até a harmonização.';
 }
 if(!sum(ds.slice(0,12).map(d=>d.a+d.b)))return 'Referência nula. Reavaliar a janela e o modelo.';
 return '';
}
function linha(ds){
 const r=ds.map(d=>10000*(d.a+d.b)/d.e), b=r.slice(0,12),m=sum(b)/12;
 const ref=ds.slice(0,12),l=sum(ref.map(d=>d.a+d.b))/sum(ref.map(d=>d.e));
 return {r,l,s:Math.sqrt(sum(b.map(v=>(v-m)**2))/11),v:r.at(-1)-r.at(-2),acc:r.at(-1)-2*r.at(-2)+r.at(-3)};
}
function step(s,c,mu){return Math.max(0,s+c*Math.log(2)-mu)}
function sentinela(ds,l,h){
 let s=0,first=null;const curve=[];
 for(const d of ds.slice(12)){ s=step(s,d.a+d.b,l*d.e);curve.push(s);if(!first&&s>=h)first=d.t; }
 return {s,first,curve};
}
function prisma(p,q){
 if(!p.length||p.length!==q.length||![...p,...q].every(x=>Number.isFinite(x)&&x>=0)||!sum(p)||!sum(q))return null;
 const u=sum(p),v=sum(q),f=Math.min(1,sum(p.map((x,i)=>Math.sqrt(x/u*q[i]/v)))**2);
 return {f,dist:Math.sqrt(1-f),p:p[0]/u,q:q[0]/v};
}
function contra(k,block,first){
 if(block)return ['A série perdeu comparabilidade.','A mudança observada pode resultar da coleta.','Repor cobertura, regra e unidade constantes. Recomeçar a análise em nova versão.'];
 if(k==='volume')return ['A amostra ficou maior.','A frequência por unidade poderia ter aumentado também.','Se 20 em 2.000 equivalem a 10 em 1.000, o volume explica o salto na contagem.'];
 if(k==='mix')return ['O canal remoto ganhou participação.','A troca de canal pode refletir o horário de atendimento.','Conferir se os dois canais tiveram a mesma disponibilidade. O total ficou estável.'];
 return [first?'Houve elevação persistente ou intensa na taxa registrada.':'Ainda há pouca evidência sequencial pelo critério escolhido.',
   k==='mundo'?'Uma campanha pode ter facilitado pedidos de ajuda.':'Uma atualização do formulário pode ter aumentado as marcações.',
   k==='mundo'?'Comparar horários, cobertura e campanhas. A hipótese perde força se o aumento anteceder a campanha.':'Reprocessar o agregado com a mesma regra. Se o salto desaparecer, a hipótese de piora documental perde força.'];
}
function brasil(br,block,first){return !br?'Fora do recorte. Não transferir estes números ao Brasil.':block?'Suspender o comparativo de compras. Conferir o dicionário anterior.':first?'Solicitar à equipe de qualidade uma reconciliação de totais por versão.':'Manter a conferência rotineira da completude dos registros.'}
function mundo(br,block,first){return br?'Fora do recorte. Não extrapolar compras locais para outros países.':block?'Interromper a comparação internacional. Obter definições equivalentes.':first?'Avaliar a capacidade de orientação e a cobertura dos serviços, por jurisdição.':'Verificar a distribuição da oferta por canal antes de realocar recursos.'}
function amparo(br){return br?'Preservar o abastecimento assistencial. Nenhuma retenção de compra ou pagamento por sinal estatístico.':'Manter acesso voluntário e seguro à orientação, sem pedir documentos pessoais para o exercício.'}
function memoria(block,first){return block?'Pausar e abrir nova versão só após conferir a fonte.':first?'Revisão humana da qualidade dos dados. Documentar a melhor objeção e a resposta.':'Registrar a leitura e sua limitação. Sem ação externa.'}
function avaliar(k,t=15,h=5,ds=cenario(k).slice(0,t)){
 if(!Object.hasOwn(cases,k)||!Number.isInteger(t)||t<13||t>18||![3,5,8,12].includes(h)||!escopo(ds)||ds.length!==t)
   throw Error('Escopo recusado. Use a simulação original, sem campos extras.');
 const br=cases[k][0]==='Brasil',block=cartografia(ds), d=ds.at(-1);
 let base=null,det=null,comp=null;
 if(!block){
   base=linha(ds);det=sentinela(ds,base.l,h);
   const b=ds.slice(0,12);comp=prisma([sum(b.map(x=>x.a)),sum(b.map(x=>x.b))],[d.a,d.b]);
 }
 const first=det?.first, ach=contra(k,block,first),dec=memoria(block,first);
 const log=['Somente dados simulados. Esquema numérico fechado e período conferido.',
   block||'Meses consecutivos, mesma unidade, mesma versão e cobertura mínima do exercício.',
   block?'Cálculo suspenso.':'Referência de '+fmt(10000*base.l)+' por 10 mil. Desvio amostral de '+fmt(base.s)+'.',
   block?'Detecção suspensa.':first?'Primeiro cruzamento do limiar no mês '+first+'.':'Limiar ainda não atingido.',
   !comp?'Composição indeterminada.':'Fidelidade quadrática de '+fmt(comp.f,3)+'. Uso descritivo.',
   ach[1],brasil(br,block,first),mundo(br,block,first),amparo(br),dec];
 return {k,t,h,br,block,ds,base,det,comp,ach,dec,log,first};
}
// Simulação didática de seis meses de seguimento. Semente fixa por família.
function estudo(reps=5000){
 return [0,1,2,3].map(tipo=>{
   let state=7027+tipo;
   const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return (state+0.5)/4294967296};
   const pois=mu=>{const z=Math.exp(-mu);let n=0,p=1;do{n++;p*=rand()}while(p>z);return n-1};
   const counts={3:[],5:[],8:[],12:[]};
   for(let i=0;i<reps;i++){
     let m=0,s=0;
     const draw=j=>pois(tipo===2?(rand()<.5?5:15):tipo===1&&j>=12?20:tipo===3?10+4*Math.sin(j*Math.PI/6):10);
     for(let j=0;j<12;j++)m+=draw(j);m/=12;
     if(!m)throw Error('Referência nula');
     const hit={};
     for(let j=12;j<18;j++){
       s=step(s,draw(j),m);
       for(const h of [3,5,8,12])if(!hit[h]&&s>=h){hit[h]=true;counts[h].push(j-11)}
     }
   }
   return Object.fromEntries(Object.entries(counts).map(([h,a])=>[h,{n:a.length,prop:a.length/reps,avg:a.length?sum(a)/a.length:null}]));
 });
}
if(typeof module!=='undefined')module.exports={cases,nomes,cenario,escopo,cartografia,linha,step,sentinela,prisma,avaliar,estudo};
if(typeof document==='undefined')return;

const $=id=>document.getElementById(id);
const sims=estudo();
$('case').innerHTML=Object.entries(cases).map(([k,c])=>`<option value="${k}">${c[0]} · ${c[1]}</option>`).join('');
$('time').innerHTML=[13,14,15,16,17,18].map(n=>`<option value="${n}" ${n===15?'selected':''}>Mês ${n}</option>`).join('');
function grafico(a){
 const w=Math.max(242,$('chart').clientWidth),height=214,L=32,R=15;
 const x=i=>L+(w-L-R)*i/17,y=v=>height-30-v*.65;
 let str=`<svg role="img" aria-label="Taxa por dez mil, meses 1 a ${a.t}. Último valor ${fmt(a.base.r.at(-1))}. Todos os valores constam na tabela abaixo." viewBox="0 0 ${w} ${height}"><rect x="${x(11.5)}" width="${w-x(11.5)}" y="0" height="184" class="g-faixa"/>`;
 for(let i=0;i<=250;i+=50)str+=`<path d="M${L} ${y(i)} H${w-R}" class="g-grade"/><text x="${L-6}" text-anchor="end" y="${y(i)+4}" font-size="11" class="g-eixo">${i}</text>`;
 for(const i of [0,3,6,9,11,14,17])str+=`<text x="${x(i)}" text-anchor="middle" y="201" class="g-eixo" font-size="11">${i+1}</text>`;
 str+=`<path d="M${L} ${y(a.base.l*1e4)} H${w-R}" class="g-base" stroke-width="1.6" stroke-dasharray="4 3"/><polyline points="${a.base.r.map((r,i)=>x(i)+','+y(r)).join(' ')}" class="g-linha" stroke-linejoin="round" fill="none" stroke-width="2.6"/>`;
 a.base.r.forEach((r,i)=>str+=`<circle cx="${x(i)}" cy="${y(r)}" r="${i===a.t-1?5:3}" class="${a.first===i+1?'g-sinal':'g-ponto'}"><title>Mês ${i+1} · ${fmt(r)}</title></circle>`);
 $('chart').innerHTML=str+'</svg>';
}
function fill(){
 const k=$('case').value,t=+$('time').value,h=+$('limit').value,a=avaliar(k,t,h),ex=cases[k],d=a.ds.at(-1),b=a.base,p=a.comp,z=a.det;
 const title=a.block?'Comparação suspensa':a.first?'Conferir a qualidade dos dados':'Sem cruzamento do limiar';
 const sub=a.block||`Mês ${t} · ${d.a+d.b} em ${fmt(d.e,0)}. ${a.first?'O primeiro sinal ocorreu no mês '+a.first+'. ':''}${a.log[a.br?6:7]}`;
 $('unit').textContent=ex[2]+' Série fictícia. A referência reúne os meses 1 a 12.';
 $('decision').className='panel '+(a.block?'stop':a.first?'attn':'');
 $('decision').innerHTML=`<div><div class="tag">${ex[0]} · ${a.block?'Pausa':a.first?'Revisão':'Acompanhamento'}</div><h2>${title}</h2><p>${sub}</p></div><div class="badge">${a.block?'Pausa':a.first?'Sinal\nMês '+a.first:'Mês\n'+t}</div>`;
 $('measures').hidden=!!a.block;
 if(!a.block){
  $('stats').innerHTML=[['Taxa por 10 mil',fmt(b.r.at(-1)),`Referência ${fmt(b.l*1e4)}`],['1ª diferença',fmt(b.v),'Por 10 mil / mês'],['2ª diferença',fmt(b.acc),'Por 10 mil / mês²'],['CUSUM',fmt(z.s,2),'Limiar '+h]].map(r=>`<div><small>${r[0]}</small><strong>${r[1]}</strong><small>${r[2]}</small></div>`).join('');
  grafico(a);
  $('base').textContent=`A faixa clara começa no mês 13. O tracejado marca a taxa de referência. Desvio padrão amostral de ${fmt(b.s,2)} por 10 mil.${a.first?' O ponto laranja marca o primeiro sinal.':''}`;
  $('composition').innerHTML=p?`<p class="note">Dourado · ${ex[3]}<br>Azul · ${ex[4]}</p>`+[['Base',p.p],['Mês '+t,p.q]].map(r=>`<small>${r[0]} · ${fmt(100*r[1])}% / ${fmt(100*(1-r[1]))}%</small><div class="track"><div style="width:${r[1]*100}%"></div></div>`).join('')+`<strong>F = ${fmt(p.f,4)}</strong> &nbsp; D = ${fmt(p.dist,4)}`:'Indeterminada';
 }else{for(const id of ['chart','stats','base','composition'])$(id).innerHTML=''}
 $('ach').innerHTML=a.ach.map((r,i)=>`<div><h3>${['Leitura inicial','Outra hipótese','Como distinguir'][i]}</h3>${r}</div>`).join('');
 $('care').textContent=a.log[8];
 $('log').innerHTML=a.log.map((l,i)=>`<div class="row"><i>${String(i+1).padStart(2,'0')}</i><strong>${nomes[i]}</strong><span>${l}</span></div>`).join('');
 $('exp').innerHTML=`<div class="scroll"><table><thead><tr><th>Modelo · h = ${h}</th><th>Séries</th><th>%</th><th>Mês médio*</th></tr></thead><tbody>`+sims.map((s,i)=>`<tr><td>${['Estável','Média duplicada','Maior dispersão','Sazonal'][i]}</td><td>${s[h].n}</td><td>${fmt(100*s[h].prop,2)}%</td><td>${fmt(s[h].avg,2)}</td></tr>`).join('')+`</tbody></table></div><p class="call">Mesmo sem mudança sustentada, ${fmt(sims[2][h].prop*100,2)}% das séries com maior dispersão acionam revisão. Quanto maior a variabilidade, mais cuidado com o modelo de referência.</p>`;
 $('defs').textContent=`Na referência, E representa ${a.br?'registros de compras avaliados':'atendimentos elegíveis'}. A = ${ex[3]}. B = ${ex[4]}. Uma mudança no código da regra ou na unidade interrompe o comparativo. Cobertura mínima proposta de 90%.`;
 $('source').innerHTML=a.ds.map((r,i)=>`<tr><td>${r.t}</td><td>${r.e}</td><td>${r.a}</td><td>${r.b}</td><td>${fmt(r.cob*100,0)}%</td><td>${r.versao}</td><td>${r.unidade}</td><td>${fmt(b?.r[i])}</td><td>${fmt(z?.curve[i-12],2)}</td></tr>`).join('');
 $('printSheet').innerHTML=`<div class="tag">ÉGIDE 360X / Ficha de revisão em dupla / Simulação v1.0</div><h1>${ex[0]} · ${ex[1]}</h1><p>Dados fictícios até o mês ${t}. Limiar experimental ${h}. ${ex[2]}</p><h2>${title}</h2><p>${sub}</p><p>${a.log[2]} ${a.log[3]} ${a.log[4]}</p><h2>Contraprova e cuidado</h2><p>${a.ach.join(' ')}</p><p>${a.log[8]}</p><h2>Registro da rodada</h2><p>${a.dec} Sem nomes, relatos pessoais ou indicação de suspeitos.</p>`+['Código da rodada, data e versão','Parecer A e fundamento','Parecer B e melhor objeção','Menor passo reversível e responsável por função','Decisão humana, prazo, pausa e via de recurso'].map(x=>`<strong>${x}</strong><div class="write"></div>`).join('')+'<p class="note">Não encaminhar como denúncia. Em perigo imediato, procure segurança e acione a emergência local. No Brasil, 190. Elaboração assistida por IA.</p>';
}
for(const id of ['case','time','limit'])$(id).addEventListener('change',fill);
$('reset').onclick=()=>{$('case').value='mudanca';$('time').value=15;$('limit').value=5;document.querySelectorAll('details').forEach(d=>d.open=false);fill();$('case').focus()};
$('print').onclick=()=>window.print();
window.addEventListener('resize',()=>{if(!$('measures').hidden&&$('chart').clientWidth)grafico(avaliar($('case').value,+$('time').value,+$('limit').value))});
fill();
})();
