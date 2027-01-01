/* ÉGIDE 360X · conferência documental com dados fictícios. Código de origem: PR nº 94 (GPT). */
(function(){
'use strict';
const get=id=>document.getElementById(id);
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0,minimumFractionDigits:0});
const brl=n=>money.format(n);
const scenarios=[
 {start:8000,received:82000,paid:58000,end:32000,qty:290,price:200,other:false,context:'Os totais do caixa e o termo de recebimento pertencem ao mês A. Confira o registro de fechamento.'},
 {start:8000,received:82000,paid:58000,end:32000,qty:290,price:200,other:true,context:'A pasta do mês A contém um pagamento identificado como mês B. Verifique se há evidência suficiente para fechar a conta.'},
 {start:10000,received:75000,paid:62000,end:23000,qty:null,price:200,other:false,context:'O comprovante de recebimento de materiais não veio com a pasta. Separe o que é possível afirmar sobre caixa e sobre itens.'},
 {start:12000,received:80000,paid:60000,end:34000,qty:300,price:200,other:false,context:'Os registros de entrada e pagamento estão disponíveis para o mês A. Confira se o saldo declarado coincide com o cálculo.'}
];
function model(s) {
 const expected=s.other?null:s.start+s.received-s.paid;
 const diff=expected===null?null:s.end-expected;
 const signed=diff===null?'indeterminada':(diff>0?'+ ':diff<0?'− ':'')+brl(Math.abs(diff));
 const unknown='Indeterminado';
 const correct=expected===null?unknown:brl(expected);
 const options=[brl(s.received-s.paid),brl(s.start+s.received-s.paid),brl(s.start+95000-s.paid),unknown];
 const records=[
 ['Estimativa',brl(110000),'Projeção de venda do lote. O montante ainda é uma previsão.',1],
 ['Bloqueio',brl(40000),'Restrição em outro conjunto de ativos. Fica fora do caixa do exercício.',2],
 ['Venda',brl(95000),'Valor bruto na ata de alienação do lote. Consulte o registro financeiro para confirmar o ingresso.',1],
 ['Ingresso',brl(s.received),'Crédito identificado no extrato da conta no mês A. O crédito já faz parte da venda.',3],
 ['Desembolso',brl(s.paid),s.other?'Débito identificado no mês B. O total dos débitos do mês A não foi informado.':'Débito por materiais registrado no extrato do mês A.',5],
 ['Entrega',s.qty===null?'Indeterminada':s.qty+' kits',s.qty===null?'Falta o termo de recebimento. A ficha de compra informa apenas o preço de '+brl(s.price)+' por kit.':'Termo de recebimento do mês A. Preço unitário registrado de '+brl(s.price)+' por kit.',4]
 ];
 return {expected,diff,signed,correct,options,records};
}
function ledger(d,print){
 return '<div class="listhead"><span>Categoria</span><span>Montante ou itens</span><span>Documento e alcance</span></div>'+d.records.map((r,i)=>'<div class="item '+(i<3?'ref':'')+'"><strong><i>0'+(i+1)+'</i>'+r[0]+'</strong><b>'+r[1]+'</b><span>'+r[2]+' '+(print?'['+r[3]+']':'<a href="#s'+r[3]+'" aria-label="Referência '+r[3]+'">['+r[3]+']</a>')+'</span></div>').join('');
}
function answer(s,d,choice){
 const feed=get('feedback');
 if(choice!==null){
  for(const btn of get('choices').children)btn.setAttribute('aria-pressed',String(btn.textContent===choice));
  const matches=choice===d.correct;
  feed.className=matches?'ok':'try';
  feed.textContent=matches?'Sua resposta coincide com a conferência abaixo.':'Confira o período e o saldo inicial. A resolução explica quais movimentos podem entrar na conta.';
 }else{feed.className='';feed.textContent='Resolução da rodada selecionada.'}
 get('result').hidden=false;
 get('show').textContent='Ocultar resolução';
 get('verdict').textContent=s.other?'Falta o total pago no mês A':d.diff===0?'O saldo coincide com o extrato':'O saldo informado e o calculado diferem';
 get('formula').textContent=brl(s.start)+' + '+brl(s.received)+' − '+(s.other?'desembolso desconhecido = indeterminado':brl(s.paid)+' = '+brl(d.expected));
 get('check').textContent=s.other?'O pagamento do mês B não pertence a esta conta mensal. A ausência do total de débitos de A impede a conferência. É preciso o demonstrativo completo de A.':'Diferença entre saldo declarado e calculado, nessa ordem, de '+d.signed+'. '+(d.diff===0?'A movimentação apresentada fecha aritmeticamente.':'Confira a data de corte e procure registros omitidos ou duplicados antes de concluir.');
 get('delivery').textContent=s.qty===null?'Entrega indeterminada. O valor pago dividido pelo preço unitário não comprova recebimento. Falta o termo de entrega.':'Entrega registrada de '+s.qty+' kits × '+brl(s.price)+' = '+brl(s.qty*s.price)+'. '+(s.other?'O termo registra a quantidade recebida mesmo que falte o total dos pagamentos do mês A.':'O termo e o débito apresentam valores equivalentes. O termo documenta a quantidade recebida.');
}
function reset(){
 const el=get('case'),s=scenarios[Number(el.value)],d=model(s);
 get('context').textContent=s.context;
 get('ledger').innerHTML=ledger(d,false);
 get('balance').innerHTML=[['Saldo inicial de A',brl(s.start)],['Saldo final declarado',brl(s.end)],['Diferença a conferir','Declarado − cálculo']].map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('');
 const box=get('choices');box.replaceChildren();
 const offset=Number(el.value)%3;
 for(const option of d.options.slice(offset).concat(d.options.slice(0,offset))){
  const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=option;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>answer(s,d,option));box.append(b);
 }
 get('result').hidden=true;get('feedback').className='';get('feedback').textContent='Escolha uma resposta para conferir a conta ou abra a resolução.';get('show').textContent='Ver resolução';
 get('printbox').innerHTML='<div class="kicker">ÉGIDE 360X · Auditoria cidadã · Simulação fictícia</div><h1>'+el.options[el.selectedIndex].textContent+'</h1><p>'+s.context+'</p><h2>Documentos para conferência</h2>'+ledger(d,true)+'<h2>Movimentação do mês A</h2><p>Saldo inicial de '+brl(s.start)+'. Saldo final declarado de '+brl(s.end)+'. Considere somente o crédito e os débitos da mesma conta no mês A. O exemplo não tem tarifas ou estornos.</p>'+['Saldo inicial + ingresso − desembolso = saldo calculado','Saldo declarado − saldo calculado = diferença','Quantidade comprovada em documento de entrega e unidade','Qual evidência falta para conferir a conta ou a quantidade?'].map(x=>'<p><strong>'+x+'</strong></p><div class="rule"></div>').join('')+'<p class="base">Use apenas os dados fictícios desta folha. Um valor desconhecido não equivale a zero. Uma diferença isolada não comprova irregularidade.</p><p>Referências disponíveis na oficina digital · [1] Senad, alienação de bens · [2] CNJ, Sisbajud · [3] Senad, repasse · [4] Lei 4.320/1964, arts. 62 a 65 · [5] Portal da Transparência, despesas.</p><p>Realmetaverso · 01/01/2027 · Elaboração assistida por IA.</p>';
}
get('case').addEventListener('change',reset);
get('show').addEventListener('click',()=>{if(!get('result').hidden){reset();return}const s=scenarios[Number(get('case').value)];answer(s,model(s),null)});
get('paper').addEventListener('click',()=>window.print());
get('new').addEventListener('click',()=>{get('case').value='0';reset();get('case').focus()});
reset();
})();
