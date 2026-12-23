/* Praça Brasil · sem serviços de rastreamento ou cadastro */
(() => {
'use strict';
const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)];
const D=pracaDados, root=document.documentElement, en=root.lang==='en', tr=(a,b)=>en?b:a;
const fmt=(n,d=0)=>n.toLocaleString(tr('pt-BR','en-US'),{minimumFractionDigits:d,maximumFractionDigits:d});
const money=(n,precision=2)=>'R$ '+fmt(n,precision);
const mix=(a,b)=>a.map((pt,i)=>tr(pt,b[i]));
const main='/realmetaverso/nexus-360x/',src=[main+'praca-brasil/brasil.html',main+'liga-nacional-do-merito/simulador.html',main+'preco-do-medo/simulador.html'];
const key='praca360x-', read=n=>{try{return localStorage.getItem(key+n)}catch{return null}};
function save(n,v){try{localStorage.setItem(key+n,v)}catch{}}
function reveal(el,focus=false){
 if(focus)el.focus({preventScroll:true});
 el.scrollIntoView({block:'start'});
}
let toastTimer;
function toast(text){$('toast').textContent=text; clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3500)}
function font(on){document.body.classList.toggle('dys',on);$('font').setAttribute('aria-pressed',String(on))}
font(read('font')==='1');
$('font').onclick=()=>{const on=!document.body.classList.contains('dys');font(on);save('font',+on);toast(on?'OpenDyslexic':'DM Sans')};
$('share').setAttribute('aria-label',tr('Compartilhar a Praça','Share the Square'));
function menu(on){$('links').classList.toggle('open',on);$('menu').setAttribute('aria-expanded',String(on))}
$('menu').onclick=()=>menu(!$('links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('links').classList.contains('open')){menu(false);$('menu').focus()}});
/* Trilhas */
let done=Number(read('done'))&7;
function progress(){
 const flags=[1,2,4].map(n=>Boolean(done&n));
 const n=flags.filter(Boolean).length;
 $('progress').innerHTML='<span aria-hidden="true">'+flags.map(f=>'<i class="'+(f?'read':'')+'"></i>').join('')+'</span>'+tr(n+' de 3 concluídas',n+' of 3 complete');
 all('.poster b').forEach((el,i)=>el.hidden=!flags[i]);
 all('.finish').forEach((el,i)=>{el.lastChild.nodeValue=' '+(flags[i]?tr('Concluída','Completed'):tr('Concluir trilha','Mark as complete'));el.disabled=flags[i]});
}
progress();
$('forget').onclick=()=>{done=0;save('done','0');save('font','0');font(false);progress();toast(tr('Preferências e progresso apagados.','Preferences and progress cleared.'))};
function lesson(k,scroll=true){
 all('.lesson').forEach((el,i)=>{el.hidden=i!==k;all('.toggle')[i].setAttribute('aria-expanded',String(i===k))});
 if(k!==-1 && scroll)reveal($('aula'+k),true);
}
function start(k){history.pushState(null,'','#aula'+k);lesson(k)}
all('[data-trail]').forEach((a,i)=>{a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();start(i)}});
all('.close').forEach((el,i)=>el.onclick=()=>{lesson(-1);history.replaceState(null,'','#trilhas');all('.toggle')[i].focus({preventScroll:true});reveal($('trilhas'))});
all('.finish').forEach((el,i)=>el.onclick=()=>{done|=1<<i;save('done',done);progress();toast(tr('Trilha concluída!','Trail complete!'));all('[data-next]')[i].focus({preventScroll:true})});
all('[data-next]').forEach((el,i)=>el.onclick=()=>{if(i===2){location.hash='tirinhas';reveal($('tirinhas'))}else start(i+1)});
const rail=(name,value,pct,color='#174ac0')=>'<div class="brow"><span>'+name+'</span><span>'+value+'</span></div><div class="rail" aria-hidden="true"><b style="width:'+Math.max(0,Math.min(100,pct))+'%;background:'+color+'"></b></div>';
function fiscal(){
 const year=+$('year').value,[gross,net,expense]=D.fiscal[year-2006], balance=net-expense, top=Math.max(gross,expense);
 const gov=year<=2010?'Lula · PT':year<=2015?'Dilma · PT':year===2016?'Dilma / Temer':year<=2018?'Temer · MDB':year<=2022?'Bolsonaro':'Lula · PT';
 $('yearout').textContent=year;
 $('money').innerHTML='<b>'+gov+'</b><small>'+tr('Governo Central · R$ bilhões de dez/2025','Central government · R$ billion, Dec 2025')+'</small>'+
 rail(tr('Receita primária','Primary revenue'),fmt(gross,1),100*gross/top)+
 rail(tr('Após repartir','Net revenue'),fmt(net,1),100*net/top,'#138068')+
 rail(tr('Despesa primária','Primary spending'),fmt(expense,1),100*expense/top,'#de592e')+
 '<div class="result">'+tr('Resultado antes dos juros','Balance before interest')+'<strong>'+money(balance,1)+tr(' bi',' bn')+'</strong><small>'+
 tr('O ano de 2016 inclui dois governos. Uma variação anual pode ter mais de uma causa.','Two administrations shared 2016. Several factors may explain a change.')+'</small></div>';
}
$('year').oninput=fiscal;fiscal();
all('#referee button').forEach((b,i)=>b.onclick=()=>{
 all('#referee button').forEach((el,j)=>{el.setAttribute('aria-pressed',String(j===i));el.classList.toggle('yellow',i===j);el.classList.toggle('paper',i!==j)});
 $('whistle').textContent=(i===0?tr('Acertou! ','Correct! '):tr('Confira o critério. ','Check the rule. '))+
 tr('Só a equipe A pode receber. A nota 55 da B fica abaixo dos 80 exigidos para segurança.','Only A can qualify. B scored 55, below the 80 required for safety.');
});
const states=['Acre','Alagoas','Amapá','Amazonas','Bahia','Ceará','Distrito Federal','Espírito Santo','Goiás','Maranhão','Mato Grosso','Mato Grosso do Sul','Minas Gerais','Pará','Paraíba','Paraná','Pernambuco','Piauí','Rio de Janeiro','Rio Grande do Norte','Rio Grande do Sul','Rondônia','Roraima','Santa Catarina','São Paulo','Sergipe','Tocantins'];
'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').forEach((k,i)=>$('uf').add(new Option(states[i],k)));
function security(){
 const base=$('uf').value==='BR'?D.amount:D.uf[$('uf').value],gain=+$('save').value, ok=$('safe').checked;
 const net=base*.05*(gain-1)/100,cap=ok?Math.max(net/2,0):0;
 $('saveout').textContent=fmt(gain,Number.isInteger(gain)?0:1)+'%';
 $('safeout').innerHTML='<small>'+tr('Base pública em R$ milhões','Public base in R$ millions')+' · '+fmt(base,2)+'</small><div class="result">'+tr('Limite para serviços sociais','Limit for social services')+'<strong>'+money(cap)+tr(' mi',' m')+'</strong>'+
 (!ok?tr('Repasse suspenso. Verifique as três condições.','Transfer suspended. Check all three conditions.'):net<=0?tr('O ganho não cobre mais que os custos.','Savings do not exceed costs.'):tr('A outra metade fica na segurança.','The other half stays in public safety.'))+
 '<small>'+tr('Simulação. A parcela estadual já integra o Brasil.','Simulation. State spending is included in the national figure.')+'</small></div>';
}
['uf','safe','save'].forEach(k=>$(k).oninput=security);security();
/* Quadrinhos */
let page=0;
function strip(i){page=(i+3)%3;all('.comic').forEach((el,j)=>el.hidden=page!==j);$('page').textContent=(1+page)+' / 3'}
$('prev').onclick=()=>strip(page-1);$('next').onclick=()=>strip(page+1);strip(0);
/* Quiz com fontes por resposta */
const questions=[
 [tr('Um município recebe R$ 100 da União e paga R$ 100 à escola. Quanto chegou à escola?', 'A town receives R$100 from the federal government and pays R$100 to a school. How much did the school receive?'),['R$ 200','R$ 100','R$ 300'],1,tr('O mesmo recurso passou por dois governos. Ao consolidar, a transferência interna sai da soma.','One payment passed through two governments. Consolidation removes the internal transfer.'),0,7],
 [tr('A pobreza caiu de 36,8% para 24,8% entre 2012 e 2025. Qual foi a queda em pontos percentuais?','Poverty fell from 36.8% to 24.8% between 2012 and 2025. How many percentage points did it fall?'),['12','24','36'],0,tr('Subtraia as taxas. A queda relativa seria outra conta, de aproximadamente 32,6%.','Subtract the two rates. The relative decline would be a different measure, about 32.6%.'),0,8],
 [tr('Qual evidência a Liga deve pedir antes de premiar uma obra?','What evidence should the League seek before rewarding a project?'),mix(['Uma foto da inauguração','A menor proposta','Segurança, uso e qualidade verificados'],['An opening-day photo','The lowest bid','Verified safety, use and quality']),2,tr('O mérito inclui a dignidade das equipes, a equidade e a proteção de quem usa o serviço.','Merit includes dignified work, equity and protection for users.'),1,10],
 [tr('Se uma empresa oferecer R$ 2 por R$ 1 público, quem escolhe os beneficiários?','If a company offers R$2 per public real, who chooses the beneficiaries?'),mix(['A empresa que contribuiu','O poder público, com critérios transparentes','Quem fizer mais propaganda'],['The company that contributed','Public authorities using transparent rules','Whoever advertises most']),1,tr('Um aporte voluntário não compra o direito de decidir prioridades públicas.','A voluntary contribution cannot buy control over public priorities.'),2,14],
 [tr('O custo econômico da violência pode ser todo redistribuído?','Can all economic costs of violence be reassigned?'),mix(['Sim, já está em caixa','Sim, se houver maioria','Não, a conta inclui perdas e serviços necessários'],['Yes, the cash is available','Yes, with a majority vote','No, it includes losses and essential services']),2,tr('A conta inclui produtividade perdida, segurança privada e outros itens que não são caixa público.','It includes lost productivity and private security, which are not cash in the public budget.'),2,2],
 [tr('Uma revisão poupa R$ 40 mil e custa R$ 10 mil. Com metade do ganho líquido reservada à segurança, quanto pode ir para outros serviços se tudo foi autorizado?','A review saves R$40,000 and costs R$10,000. Half the net gain stays in safety. If authorized, how much can support other services?'),[money(15000,0),money(20000,0),money(30000,0)],0,tr('Restam R$ 30 mil. Metade equivale a R$ 15 mil, desde que a proteção esteja preservada e o ganho tenha sido auditado.','R$30,000 remains. Half is R$15,000, provided safety is maintained and savings verified.'),2,10]
];
let answers=[];
const paint=()=>{$('score').innerHTML=questions.map((q,i)=>'<i aria-hidden="true" class="'+(i<answers.length?answers[i]?'right':'wrong':'')+'">'+(i<answers.length?answers[i]?'✓':'×':'')+'</i>').join('')+'<b>'+tr('Acertos','Correct')+' '+answers.filter(Boolean).length+'/6</b>'};
function quiz(move=false){
 paint();
 const i=answers.length,q=questions[i], el=$('questions');
 if(!q){
  const n=answers.filter(Boolean).length;
  el.innerHTML='<div class="eyebrow">'+tr('Rodada concluída','Round complete')+'</div><h3>'+tr('Você acertou '+n+' de 6.','You got '+n+' of 6 right.')+'</h3><p>'+tr('Agora é a vez da turma. Que prioridade você defenderia na praça?','Now bring in your group. What would you support in the square?')+'</p><div class="actions"><button id="again" class="button paper small">'+tr('Tentar de novo','Try again')+'</button><a class="button blue small" href="#assembleia">'+tr('Ir à assembleia','Visit assembly')+'</a></div>';
  $('again').onclick=()=>{answers=[];quiz(true)};
 }else{
  const [ask,choices,right,why,study,ref]=q;
  el.innerHTML='<div class="eyebrow">'+tr('Pergunta ','Question ')+(i+1)+' / 6</div><h3>'+ask+'</h3>'+choices.map((c,j)=>'<button class="answer"><b>'+'ABC'[j]+'</b> '+c+'</button>').join('')+'<div class="feedback" id="feedback"></div>';
  all('.answer').forEach((a,j)=>a.onclick=()=>{
   if(answers.length!==i)return;
   answers.push(j===right);paint();
   all('.answer').forEach((x,k)=>{x.disabled=true;if(k===right||k===j)x.classList.add(k===right?'right':'wrong')});
   $('feedback').innerHTML='<b>'+(j===right?tr('Acertou!','Correct!'):tr('Resposta certa','Correct answer')+' · '+'ABC'[right])+'</b> '+why+' <a href="'+src[study]+'#p'+ref+'">'+tr('Ver fonte','See source')+' ↗</a><div><button class="button blue small" id="continue">'+(i===5?tr('Ver resultado','See result'):tr('Próxima pergunta','Next question'))+' →</button></div>';
   $('continue').onclick=()=>quiz(true);
   $('continue').focus({preventScroll:true});
   if($('continue').getBoundingClientRect().bottom>innerHeight)$('feedback').scrollIntoView({block:'center'});
  });
 }
 if(move)reveal(el,true);
}
quiz();
/* Uma cadeia de links carrega apenas os dezesseis totais.
   Dados recebidos passam por validação numérica estrita antes da exibição. */
const areas=mix(['Saúde e urgência','Educação e infância','Água e saneamento','Moradia e cidades','Mobilidade','Energia','Conectividade','Alimentação e campo','Proteção social','Meio ambiente','Trabalho e renda','Ciência e indústria','Segurança e justiça','Cultura e esporte','Gestão e integridade','Defesa civil'],['Health and emergency care','Education and childhood','Water and sanitation','Housing and cities','Mobility','Energy','Connectivity','Food and farming','Social protection','Environment','Work and income','Science and industry','Safety and justice','Culture and sports','Public integrity','Disaster preparedness']);
const ideas=mix(['Reduzir o tempo de espera por consultas.','Criar vagas em creches perto de casa.','Levar água potável às famílias.','Adaptar moradias para pessoas com mobilidade reduzida.','Garantir rotas escolares seguras.','Evitar quedas de energia nas unidades de saúde.','Conectar escolas e bibliotecas.','Ampliar a oferta de alimentos frescos.','Garantir acolhimento a quem sofre violência.','Recuperar uma nascente e monitorar a água.','Oferecer aprendizagem remunerada a jovens.','Conectar cooperativas e universidades locais.','Apoiar vítimas e facilitar o acesso à justiça.','Reabrir quadras e oficinas culturais.','Dar transparência a contratos e prazos.','Preparar abrigos e planos de emergência.'],['Shorten the wait for appointments.','Offer daycare close to home.','Provide safe drinking water.','Adapt housing for people with limited mobility.','Provide safe routes to school.','Prevent power cuts at clinics.','Connect schools and libraries.','Increase access to fresh food.','Provide shelter for survivors of violence.','Restore a spring and monitor water quality.','Create paid apprenticeships for young people.','Connect cooperatives and universities.','Support survivors and access to justice.','Reopen sports courts and cultural workshops.','Open up contracts and deadlines to scrutiny.','Prepare shelters and emergency plans.']);
areas.forEach((a,i)=>$('choice').add(new Option(a,i)));
const empty=()=>areas.map(()=>0),sum=v=>v.reduce((a,b)=>a+b,0);
let votes=empty(),validLimit=9999;
function snapshot(){return '#assembleia'+(sum(votes)?'='+votes.join('.'):'')}
function ballot(){
 const selected=$('choice').value;
 $('idea').textContent=selected===''?tr('Pense em quem seria beneficiado primeiro.','Think about who would benefit first.'):ideas[+selected];
 $('vote').disabled=selected===''||sum(votes)>=validLimit;
}
function board(){
 const n=sum(votes);
 $('votes').textContent=fmt(n)+(n===1?tr(' voto',' vote'):tr(' votos',' votes'));
 $('tally').disabled=$('clear').disabled=!n;
 $('consent').hidden=true;
 $('choice').value='';ballot();
 if(!n){
  $('board').innerHTML='<p>'+tr('Aguardando o primeiro voto. Escolha uma área e registre sua prioridade.','Waiting for the first vote. Pick an area and cast your vote.')+'</p>';return;
 }
 // Largest remainders keep the displayed allocation at exactly R$1,000,000.
 const rows=votes.map((v,i)=>({v,i,amount:Math.floor(1000000*v/n),r:(1000000*v)%n})).filter(x=>x.v);
 const remainder=1000000-sum(rows.map(x=>x.amount));
 rows.sort((a,b)=>b.r-a.r||a.i-b.i).slice(0,remainder).forEach(row=>row.amount++);
 $('board').innerHTML=rows.sort((a,b)=>b.v-a.v||a.i-b.i).map(({i,v,amount})=>rail(areas[i],money(amount,0),v*100/n,'#197666')+'<small>'+v+(v===1?tr(' voto',' vote'):tr(' votos',' votes'))+' · '+fmt(v*100/n,1)+'%</small>').join('')+'<p class="result"><b>'+tr('Total simulado','Simulated total')+' · '+money(1000000,0)+'</b></p>';
}
function announce(txt){$('notice').hidden=!txt;$('notice').textContent=txt}
function writeVotes(){history.replaceState(null,'',snapshot());board()}
$('choice').onchange=ballot;
$('vote').onclick=()=>{
 if($('vote').disabled||!$('choice').value)return;
 const i=+$('choice').value;
 votes[i]++;writeVotes();
 announce(sum(votes)>=validLimit?tr('Limite da rodada atingido.','Round limit reached.'):tr('Voto registrado. Passe a vez ou compartilhe o placar atualizado.','Vote recorded. Pass it on or share the new tally.'));
 toast(tr('Voto registrado','Vote recorded'));$('choice').focus({preventScroll:true});
};
$('clear').onclick=()=>{$('consent').hidden=false;$('no').focus()};
$('no').onclick=()=>{$('consent').hidden=true;$('clear').focus()};
$('yes').onclick=()=>{votes=empty();writeVotes();announce(tr('Nova rodada iniciada.','New round started.'));$('choice').focus()};
const prompts=[$('prompt').textContent,tr('Que resultado a turma conferiria daqui a seis meses?','What outcome would the group check six months from now?'),tr('Que serviço precisa continuar funcionando, mesmo se receber poucos votos?','Which service should keep running even if it gets few votes?'),tr('Quem paga a manutenção depois da inauguração?','Who pays for maintenance after opening day?'),tr('Qual dado faria você mudar seu voto?','What evidence would change your vote?')];
let turn=0;$('more').onclick=()=>$('prompt').textContent=prompts[++turn%prompts.length];
function share(mode){
 const tally=mode==='tally',url=new URL(location.pathname,location.origin);if(tally)url.hash=snapshot();
 $('message').textContent=tally?tr('Este link abre uma cópia de '+sum(votes)+' voto(s). Envie para uma pessoa por vez e use sempre o último placar.','The link opens a copy with '+sum(votes)+' vote(s). Share with one person at a time and always use the latest tally.'):tr('Convide alguém para conhecer a Praça Brasil 360X. Este link não inclui votos.','Invite someone to Brasil Square 360X. This link contains no votes.');
 $('url').value=url.href;$('copyResult').textContent='';$('native').hidden=!navigator.share;$('send').showModal();
}
$('tally').onclick=()=>share('tally');$('share').onclick=()=>share('home');
$('url').onclick=()=>$('url').select();
$('close').onclick=()=>$('send').close();
$('native').onclick=async()=>{try{await navigator.share({title:document.title,url:$('url').value})}catch(e){if(e.name!=='AbortError')$('copyResult').textContent=tr('Use a opção de copiar o link.','Use Copy link.')}};
$('copy').onclick=async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText($('url').value);ok=true}catch{$('url').focus();$('url').select();try{ok=document.execCommand('copy')}catch{}}
 $('copyResult').textContent=ok?tr('Link copiado!','Link copied!'):tr('Link selecionado. Use a opção Copiar do aparelho.','Link selected. Use your device’s Copy action.');
};
function route(first=false){
 const hash=location.hash;
 if(/^#aula[012]$/.test(hash)){lesson(+hash.slice(-1));return}
 if(first)lesson(-1);
 if(hash.startsWith('#assembleia=')){
  const code=hash.slice(12);
  if(/^(?:[0-9]{1,4}[.]){15}[0-9]{1,4}$/.test(code)&&sum(code.split('.').map(Number))<=validLimit){
   votes=code.split('.').map(Number);
   announce(tr('Placar aberto a partir de um link. Novos votos criam uma cópia atualizada.','Tally opened from a link. Voting creates an updated copy.'));
  }else announce(tr('Link de placar inválido. Nenhum voto foi importado.','Invalid link. No votes imported.'));
  board();reveal($('assembleia'));return;
 }
 if(first&&['#trilhas','#quiz','#tirinhas','#assembleia','#biblioteca'].includes(hash))reveal($(hash.slice(1)));
}
board();root.classList.add('on');route(true);
window.addEventListener('hashchange',()=>route(false));
if('serviceWorker' in navigator && location.hostname==='aldenirfilho.github.io')navigator.serviceWorker.register('/realmetaverso/sw.js',{scope:'/realmetaverso/'}).catch(()=>{});
})();
