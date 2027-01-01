/* ÉGIDE 360X · painel das oito fontes. Código de origem: PR nº 94 (GPT). */
(function(){
'use strict';
const $=id=>document.getElementById(id), files={
procon:['Procon-SP','Brasil','Cobranças e golpes','https://www.procon.sp.gov.br/?s=golpe',1],
cert:['CERT.br','Brasil','Educação digital','https://cartilha.cert.br/fasciculos/',1],
mj:['Portal gov.br','Brasil','Viagens e exploração de pessoas','https://www.gov.br/mj/pt-br/assuntos/sua-protecao/trafico-de-pessoas/prevencao/vai-viajar-fique-atento-a-1',0],
incibe:['INCIBE','Espanha','Avisos de fraude digital','https://www.incibe.es/ciudadania/avisos',1],
ic3:['IC3','Estados Unidos','Alertas de prevenção','https://www.ic3.gov/PSA',1],
canada:['Centro Antifraude','Canadá','Ofertas de trabalho','https://antifraudcentre-centreantifraude.ca/scams-fraudes/job-emploi-eng.htm',0],
onu:['UNODC','ONU · Ásia do Sul','Coação em operações de fraude','https://www.unodc.org/southasia/en/frontpage/2026/September/south-asia_-trafficked-to-scam-an-emerging-threat.html',0],
govuk:['GOV.UK','Reino Unido','Mensagens e páginas falsas','https://www.gov.uk/report-suspicious-emails-websites-phishing',0]};
const keys=Object.keys(files),ids=['escopo','fontes','linha_de_base','sentinela','prisma','contraprova','brasil','mundo','amparo','memoria'];
const names=['Guardião do escopo','Cartógrafo de fontes','Linha de base','Sentinela','Prisma','Contraprova','Brasil','Mundo','Amparo','Memória'];
const url='https://raw.githubusercontent.com/aldenirfilho/realmetaverso/dados-egide-360x/egide/boletim.json';
const local=location.protocol==='file:',brDate=s=>s?s.slice(0,10).split('-').reverse().join('/'):'sem data';
const datetime=s=>s?new Date(s).toLocaleString('pt-BR',{timeZone:'America/Fortaleza'})+' (Fortaleza)':'sem leitura';
let filter='todas',doc=JSON.parse($('data').textContent),origin=local?'Edição local':'Cópia do site';
function el(tag,value,css){const e=document.createElement(tag);e.textContent=value??'';if(css)e.className=css;return e}
function validate(d){
 if(!d||!d.agents||!d.sources||d.schema!==2||!Number.isFinite(Date.parse(d.utc))||Date.parse(d.utc)>Date.now()+300000||!ids.every(k=>Object.hasOwn(d.agents,k))||!Array.isArray(d.agents.amparo)||!d.agents.amparo.every(k=>keys.includes(k))||Object.keys(d.sources).length!==8)return false;
 for(const k of keys){const v=d.sources[k];if(!v||typeof v.ok!=='boolean'||(v.ok&&v.last!==d.utc))return false;
 if(v.values===null&&v.last===null&&!v.ok)continue;
 if(!(Date.parse(v.last)<=Date.parse(d.utc))||!Array.isArray(v.values)||v.values.length!==5||!v.values.slice(0,3).every(t=>Number.isInteger(t)&&t>=0&&t<=100)||v.values[1]+v.values[2]>v.values[0]||!v.values.slice(3).every(t=>t===null||/^\d{4}-\d\d-\d\d$/.test(t)))return false}
 if(d.agents.fontes[0]!==keys.filter(k=>d.sources[k].ok).length||d.agents.fontes[1]!==8)return false;
 const a=d.agents;
 for(const pair of [a.brasil,a.mundo])if(!Array.isArray(pair)||pair.length!==2||!pair.every(n=>Number.isInteger(n)&&n>=0&&n<=800))return false;
 if(!Number.isInteger(a.linha_de_base[0])||a.linha_de_base[0]<0||a.linha_de_base[0]>18)return false;
 for(const nums of [a.linha_de_base[1],a.prisma])if(nums!==null&&(!Array.isArray(nums)||!nums.every(Number.isFinite)))return false;
 if(a.sentinela!==null&&(!Array.isArray(a.sentinela)||!Number.isFinite(a.sentinela[0])||!(a.sentinela[1]===null||/^\d{4}-\d{2}$/.test(a.sentinela[1]))))return false;
 return ids.filter(id=>['brasil','mundo','fontes','linha_de_base'].includes(id)).every(id=>Array.isArray(d.agents[id]))&&d.agents.memoria===d.utc;
}
function render(){
 const n=keys.filter(k=>doc.sources[k].ok).length,late=Date.now()-Date.parse(doc.utc)>36*3600000;
 $('count').textContent=n+' / 8';$('estado').classList.toggle('warn',late||n<8||origin.includes('indisponível'));
 $('status').textContent=(late?'Consulta atrasada':n<8?'Leitura parcial':'Leitura concluída')+' · '+origin;
 $('time').textContent='Consulta em '+datetime(doc.utc)+'. A data de cada publicação aparece abaixo.';
 $('feeds').replaceChildren();
 for(const k of keys){
 const [name,country,topic,href,rss]=files[k],r=doc.sources[k],v=r.values;
 if((filter==='br'&&country!=='Brasil')||(filter==='fora'&&country==='Brasil')||(filter==='falha'&&r.ok))continue;
 const p=el('article','','feed'),a=el('a',name+' ↗');a.href=href;a.rel='noreferrer noopener';const h=el('h3');h.append(a);
 p.append(el('span',r.ok?'Lida':'Falha',r.ok?'tick':'tick bad'),el('div',country,'tag'),h,el('div',topic,'small'));
 if(v){
 const line=el('p');line.append(el('strong',rss?(v[1]+v[2])+' / '+v[0]:'Guia'),document.createTextNode(rss?'no tema':'institucional'));
 const bar=el('div','','meter'),amount=el('span');amount.style.width=(100*(v[1]+v[2])/v[0])+'%';bar.append(amount);
 p.append(line,bar,el('p',(rss?'Mais recente no tema · ':'Publicação ou revisão · ')+brDate(v[4]),'small'));
 if(rss)p.append(el('div','Último item da lista · '+brDate(v[3]),'small'));
 }else p.append(el('p','Nenhum resultado válido até agora.'));
 if(!r.ok)p.append(el('b','Última leitura válida · '+datetime(r.last),'small'));
 $('feeds').append(p);
 }
 if(!$('feeds').children.length)$('feeds').append(el('p','Nenhuma falha nesta rodada.'));
 const a=doc.agents,stat=a.linha_de_base[1],x=a.sentinela,y=a.prisma;
 const desc=['Lista restrita a oito origens e saída com totais e datas.',n+' fontes verificadas. '+(8-n)+' sem leitura válida nesta rodada.',
 stat?'Falhas por 10 mil, variações de primeira e segunda ordem e desvio amostral · '+stat.join(' / '):a.linha_de_base[0]+' meses encerrados. Aguardando 13 meses consecutivos com cobertura adequada.',
 x?'CUSUM das falhas técnicas · '+x[0]+'. Primeiro cruzamento · '+(x[1]||'nenhum'):'Sem referência técnica suficiente para o CUSUM.',
 y?'Fidelidade e distância das proporções de falha · '+y.join(' / '):'Aguardando totais positivos de falhas em períodos comparáveis.',
 n<8?'Uma falha de consulta não equivale à ausência de alertas.':'Verificar republicações e mudanças de cobertura antes de interpretar um total.',
 a.brasil[0]+' fontes lidas. '+a.brasil[1]+' itens selecionados nas fontes brasileiras.',
 a.mundo[0]+' fontes lidas. '+a.mundo[1]+' itens selecionados nas fontes internacionais.',
 a.amparo.length?'Orientações sobre exploração e coação · '+a.amparo.map(k=>files[k][0]).join(', ')+'.':'Nenhuma seleção específica nesta rodada. Mantenha acesso à orientação.',
 'Registro da tentativa em '+datetime(doc.utc)+'. Falhas conservam a edição anterior por fonte.'];
 $('team').replaceChildren();
 names.forEach((t,i)=>{const p=el('article','','team');p.id='ag-'+ids[i].replaceAll('_','-');const a=el('a','Abrir perfil no Conselho ↗');a.href='https://aldenirfilho.github.io/realmetaverso/agentes/#egide-'+ids[i].replaceAll('_','-');p.append(el('h3',String(i+1).padStart(2,'0')+' · '+t),el('p',desc[i]),a);$('team').append(p)});
}
async function reload(){
 if(local){location.reload();return}
 try{const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error();const s=await r.text();if(s.length>18000)throw Error();const next=JSON.parse(s);
 if(!validate(next)||Date.parse(next.utc)<Date.parse(doc.utc))throw Error();
 doc=next;origin='Boletim atualizado';render()
 }catch{origin='Atualização indisponível. Última cópia acessível';render()}
}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));render()});
$('reload').onclick=reload;$('paper').onclick=()=>window.print();
render();if(!local)reload();
})();
