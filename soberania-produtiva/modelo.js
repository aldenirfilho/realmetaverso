'use strict';
const versao = 'sobral-sp360x-1';
const itens = ['Rolamento','Correia','Sensor'];
const campos = ['dias','prazo','antes','origem','tecnica','cotacao'];
function conferir(f){
  return f && f.versao===versao && ['exemplo','campo'].includes(f.modo)
  && Number.isInteger(f.atraso) && f.atraso>=0 && f.atraso<=30
  && Array.isArray(f.pecas) && f.pecas.length===3 && f.pecas.every(p=>p&&
    ['dias','prazo'].every(k=>p[k]===null||(Number.isInteger(p[k])&&p[k]>=0&&p[k]<=3650)) &&
    ['antes','origem','tecnica','cotacao'].every(k=>['','sim','nao'].includes(p[k])));
}
function testar(f){
  const resultados=f.pecas.map(p=>{
    const faltam=campos.filter(k=>p[k]===null||p[k]==='').length;
    const margem=p.dias===null||p.prazo===null?null:p.dias-p.prazo-f.atraso;
    const erros=[];
    if(p.origem==='nao')erros.push('mesma origem ou dependência');
    if(p.tecnica==='nao')erros.push('falha técnica');
    if(p.cotacao==='nao')erros.push('cotação insuficiente');
    if(margem!==null && margem<=0)erros.push(margem?'entrega tardia':'sem margem');
    const ok=!faltam&&!erros.length;
    const texto=[faltam?'Pendente ('+faltam+')':'', ...erros,ok?'Alternativa viável':'',margem===null?'':'Folga de '+margem+' dia(s)'].filter(Boolean).join(' • ');
    return {ok,faltam,margem,texto};
  });
  const antes=f.pecas.filter(p=>p.antes==='sim').length;
  const agora=resultados.filter(r=>r.ok).length;
  const completas=resultados.filter(r=>!r.faltam).length;
  const perda=f.pecas.some((p,i)=>p.antes==='sim'&&!resultados[i].ok);
  return {resultados,antes,agora,completas,perda};
}
function baixar(obj,nome){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
  link.download=nome;document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
function importar(aplicar){
 document.querySelector('#arquivo').addEventListener('change',async e=>{
  const file=e.target.files[0]; if(!file)return;
  try{
   if(file.size>15000)throw Error();
   const data=JSON.parse(await file.text()); if(!conferir(data))throw Error();
   aplicar({versao,modo:data.modo,atraso:data.atraso,pecas:data.pecas.map(p=>Object.fromEntries(campos.map(k=>[k,p[k]])))});
   document.querySelector('#estado').textContent='Ficha aberta • '+(data.modo==='campo'?'preenchimento local sem validação externa':'exemplo fictício');
  }catch{document.querySelector('#estado').textContent='Arquivo inválido. Escolha uma ficha JSON exportada pela oficina. Os dados anteriores foram mantidos.'}
  e.target.value='';
 });
}
