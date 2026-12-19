/* Valores em reais inteiros. A simulação é única, sem expectativa de retorno. */
(function(root) {
  'use strict';
  const base = Object.freeze({families:1000, cash:10000000, monthly:20000, years:30, reserve:1800000, share:10, ops:0, stress:false});
  const limits = Object.freeze({families:[1,1000000],cash:[0,1000000000],monthly:[0,1000000],years:[1,100],reserve:[0,1000000000],share:[0,100],ops:[0,100]});
  const distribution = [30,25,15,10,10,10];
  // O método das maiores sobras fecha a divisão em 100, com desempate pela ordem das áreas.
  function adjust(weights,index,value) {
    if(!Number.isInteger(value)||value<0||value>100||!Number.isInteger(index)||index<0||index>=weights.length) throw new RangeError('Parcela inválida');
    const rest=weights.map((n,i)=>i===index?0:n);
    let units=rest.reduce((a,b)=>a+b,0);
    if(!units) {rest.fill(1);rest[index]=0;units=rest.length-1;}
    const result=rest.map(n=>Math.floor((100-value)*n/units));
    result[index]=value;
    const order=rest.map((n,i)=>({i,rem:((100-value)*n)%units})).filter(x=>x.i!==index).sort((a,b)=>b.rem-a.rem||a.i-b.i);
    const missing=100-result.reduce((a,b)=>a+b,0);
    for(let j=0;j<missing;j++)result[order[j].i]++;
    return result;
  }
  function simulate(input,weights,areas){
    for(const [key,[min,max]] of Object.entries(limits)){
      if(!Number.isSafeInteger(input[key])||input[key]<min||input[key]>max)throw new RangeError(key);
    }
    if(weights.length!==areas.length||weights.some(x=>!Number.isInteger(x)||x<0)||weights.reduce((a,b)=>a+b,0)!==100)throw new RangeError('Divisão inválida');
    const {families,cash,monthly,years,reserve,share,ops,stress}=input;
    const available=stress?Math.floor(cash*70/100):cash;
    const life=monthly*12*years;
    const need=life+reserve;
    const surplus=Math.max(0,available-need);
    const gap=Math.max(0,need-available);
    const pledge=Math.floor(surplus*share/100);
    const keep=available-pledge;
    const fund=pledge*families;
    // Divide em reais inteiros sem multiplicar grandes totais por 100.
    const portion=(total,percent)=>Math.floor(total/100)*percent+Math.floor((total%100)*percent/100);
    const operations=portion(fund,ops);
    const program=fund-operations;
    const rows=weights.map((weight,i)=>{
      const budget=portion(program,weight);
      const cost=areas[i].cost;
      const count=Math.floor(budget/cost);
      return {weight,budget,count,spent:count*cost,balance:budget-count*cost};
    });
    const spent=rows.reduce((a,r)=>a+r.spent,0);
    const rounding=program-rows.reduce((a,r)=>a+r.budget,0);
    return {life,need,available,surplus,gap,pledge,keep,fund,operations,program,rows,spent,rounding,unspent:program-spent};
  }
  const api={base,limits,distribution,adjust,simulate};
  if(typeof module!=='undefined')module.exports=api;else root.LegadoModel=api;
})(globalThis);
