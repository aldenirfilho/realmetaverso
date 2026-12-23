'use strict';
let modo='campo';
const by=id=>document.getElementById(id);
function ler(){
 const pecas=itens.map((nome,i)=>Object.fromEntries(campos.map(k=>{
  const input=by(k+i);
  return [k,input.type==='number'?(input.value===''||!input.validity.valid?null:input.valueAsNumber):input.value]
 })));
 return {versao,modo,pecas,atraso:Number(by('atraso').value)};
}
function mostrar(){
 const f=ler(),r=testar(f);
 by('mais').textContent=f.atraso+' dia(s)';
 by('modo').textContent=modo==='exemplo'?'EXEMPLO FICTÍCIO • mesmo após edição':'PREENCHIMENTO LOCAL • sem validação externa';
 r.resultados.forEach((x,i)=>{by('res'+i).textContent=x.texto;by('res'+i).className=x.ok?'res ok':'res'});
 by('total').textContent=r.agora+' de 3 com alternativa viável. '+(r.completas<3?(3-r.completas)+' ficha(s) incompleta(s). Complete os dados para comparar.':'Antes: '+r.antes+' de 3. '+(f.atraso?'Cenário de atraso. Volte a zero para a revisão.':r.perda?'Uma opção anterior deixou de atender. Revise a causa.':r.agora>r.antes?'Houve ganho na ficha. Confira qualidade e custos no NEXUS.':'Sem ganho de cobertura. Investigue os entraves.'));
}
function preencher(f){
 modo=f.modo;by('atraso').value=f.atraso;
 f.pecas.forEach((p,i)=>campos.forEach(k=>by(k+i).value=p[k]??''));
 by('estado').textContent='';mostrar()
}
by('ficha').addEventListener('input',mostrar);
by('exemplo').onclick=()=>preencher({modo:'exemplo',atraso:0,pecas:[[12,8,'sim','sim'],[7,6,'nao','sim'],[15,9,'nao','nao']].map(([dias,prazo,antes,origem])=>({dias,prazo,antes,origem,tecnica:'sim',cotacao:'sim'}))});
by('limpar').onclick=()=>{if(!confirm('Limpar esta ficha? Guarde uma cópia antes se quiser retomá-la.'))return;by('ficha').reset();modo='campo';by('estado').textContent='';mostrar()};
by('salvar').onclick=()=>{if(!by('ficha').reportValidity())return;const f=ler();baixar(f,'sobral-'+modo+'-dia-'+f.atraso+'.json');by('estado').textContent='Cópia solicitada. Abra o JSON no protocolo do NEXUS ou nesta página.'};
by('imprimir').onclick=()=>window.print();
importar(preencher);mostrar();
