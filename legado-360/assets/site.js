(function(){
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
  const {areas,urls}=window.LegadoRefs;
  const {base,limits,distribution,simulate,adjust}=window.LegadoModel;
  const fmt=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
  const n=x=>fmt.format(x), money=x=>'R$ '+n(x);
  const short=x=>{
    for(const [unit,d1,d2] of [[1e12,'trilhão','trilhões'],[1e9,'bilhão','bilhões'],[1e6,'milhão','milhões'],[1e3,'mil','mil']]){
      if(x>=unit&&x%unit===0) return money(x/unit)+' '+(x===unit?d1:d2);
    }
    return money(x);
  };
  const unit=(i,count)=>n(count)+' '+(count===1?areas[i].singular:areas[i].plural);
  const people=x=>n(x)+' '+(x===1?'família':'famílias');
  const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const ext=(i,t)=>'<a href="'+urls[i]+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>';
  const pic=i=>'<span class="picture" aria-hidden="true" style="--x:'+(i%3*50)+'%;--y:'+(i<3?0:100)+'%"></span>';
  const text=(id,txt)=>{$('#'+id).textContent=txt;};
  const dialog=$('#dialog');
  let previousShare=base.share;
  const colors=['#138277','#dc9b20','#598d9e','#d17044','#6e9559','#817bb2'];
  const fields=[
    ['cash','Valor líquido da venda por família (R$)'],['families','Famílias participantes'],
    ['monthly','Gasto mensal por família (R$)'],['years','Anos a cobrir'],['reserve','Reserva extra por família (R$)']
  ];
  let state={...base}, weights=distribution.slice(), calc, timeout, isValid=true, anchor=null;
  const menu=$('header .mobile'), nav=$('#nav');
  function toggle(open){
    nav.classList.toggle('visible',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
    menu.innerHTML=icon(open?'exit':'menu');
  }
  menu.onclick=()=>toggle(!nav.classList.contains('visible'));
  document.addEventListener('click',e=>{if(nav.classList.contains('visible')&&!menu.contains(e.target)&&!e.composedPath().includes(menu)) toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('visible')){toggle(false);menu.focus();}});
  function showActive(){
    let pos=0;
    $$('#nav a').forEach((link,i)=>{if($(link.hash).getBoundingClientRect().top<=innerHeight*.34)pos=i});
    if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-5) pos=4;
    $$('#nav a').forEach((a,i)=>i===pos?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  window.addEventListener('scroll',showActive,{passive:true});
  const method='<p>A simulação representa uma contribuição voluntária única. Os valores se referem a uma família por vez. Nenhum percentual de pessoas ou de riqueza mundial é estimado aqui.</p>'+
    '<p><b>Reserva de vida</b> = gasto mensal × 12 × anos + reserva extra. Inclua moradia, alimentação, saúde, lazer e apoio aos dependentes. A reserva extra pode cobrir imprevistos e planos de longo prazo.</p>'+
    '<p><b>Excedente</b> = valor líquido disponível menos a reserva de vida, com piso em zero. No teste de queda, o valor disponível é 70% do valor líquido informado, arredondado para baixo.</p>'+
    '<p><b>Contribuição individual</b> = parcela escolhida do excedente, arredondada para baixo em reais. O grupo aporta essa quantia vezes o número de famílias. Em um grupo real, somaríamos as contribuições individuais depois de proteger cada família separadamente.</p>'+
    '<p><b>Operação</b> = parte das contribuições separada para equipe, manutenção, gestão e auditoria, arredondada para baixo em reais. O percentual parte de zero e é uma hipótese de planejamento. Cada programa precisa de orçamento próprio, sem contar duas vezes gastos já cobertos.</p>'+
    '<p><b>Divisão</b> = verba depois da reserva de operação × percentual de cada área, em reais inteiros. Ao mover um controle, a divisão mantém a proporção das demais áreas até o limite do arredondamento em pontos percentuais. A quantidade de cada item é a parte inteira da verba dividida pelo seu custo. O saldo inclui as sobras das áreas e o arredondamento da divisão.</p>'+
    '<p>Usamos poder de compra constante e retorno real zero. O exemplo não prevê longevidade, inflação específica da saúde, renda futura ou perdas imprevistas. Os gastos de operação, administração e auditoria precisam de orçamento próprio. Não faça compromissos financeiros com base apenas neste exercício.</p>';
  const economic='<p>Multiplicar o preço de uma ação pela quantidade de ações em circulação dá uma avaliação de mercado. O dinheiro de uma venda de ações já existentes vai ao vendedor. Para vender, alguém precisa aceitar comprar, e o preço pode cair.</p>'+
    '<p>Uma família pode escolher contribuir com parte dos recursos líquidos de uma venda gradual, de dividendos efetivamente recebidos ou de um legado já transferido. O exercício usa uma venda hipotética concluída. Uma ação apenas prometida e um dividendo esperado ficam fora da conta.</p>'+
    '<p>Fontes principais — '+ext(7,'SEC, valor de mercado')+', '+ext(9,'SEC, liquidez')+', '+ext(8,'CVM, ofertas primária e secundária')+' e '+ext(10,'SEC, ações e dividendos')+'.</p>';
  const source=i=>ext(i,areas[i].origin)+(i===4?' · '+ext(6,'CNPq, duração'):'');
  $('#economic').innerHTML=economic;
  $('#formula').innerHTML=method;
  $('#sources-list').innerHTML=areas.map((a,i)=>'<p><b>'+a.name+' · '+money(a.cost)+'</b><br>'+a.price+'<br>'+source(i)+'</p>').join('');
  function announce(msg){
    clearTimeout(timeout);text('status',msg);timeout=setTimeout(()=>text('status',''),3500);
  }
  function display(html,wide=false){
    dialog.classList.toggle('wide',wide);
    $('#dialog-body').innerHTML=html;
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('.close').focus({preventScroll:true});
  }
  function toSim(){
    if(dialog.open)dialog.close();
    location.hash='simulador';
    $('#simulador').scrollIntoView();
  }
  function dialogAction(){
    return '<button class="pill primary" data-go>Ajustar cenário '+icon('arr')+'</button>';
  }
  function showArea(i){
    if(!isValid)return goError();
    const a=areas[i],r=calc.rows[i];
    display(pic(i)+'<p class="kicker">'+a.name+'</p><h2 id="dialog-title">'+a.example+'</h2>'+
    '<div class="result"><strong>'+unit(i,r.count)+'</strong><p>'+r.weight+'% de '+money(calc.program)+' = '+money(r.budget)+' em verba.</p><p>Custo de referência de '+money(a.cost)+' por unidade.</p><p>Uso de '+money(r.spent)+' · Saldo de '+money(r.balance)+'.</p></div>'+
    (r.budget===0?'<p>A área ficou sem verba nesta divisão.</p>':r.count===0?'<p>Faltam '+money(a.cost-r.budget)+' para uma unidade completa.</p>':'')+
    '<h3>Uma possibilidade</h3><p>'+a.action+'</p><h3>O que acompanhar</h3><p>'+a.indicator+'</p>'+
    '<h3>Como estimamos o custo</h3><p>'+a.price+' '+a.scope+'</p><p class="fine" style="display:block">'+source(i)+'</p>'+dialogAction());
  }
  $('#how').onclick=()=>display('<p class="kicker">A proposta</p><h2 id="dialog-title">Do patrimônio ao projeto</h2>'+
    '<h3>1. Reservar o necessário</h3><p>Comece pelo que uma família receberia de uma venda de ações, já descontados custos e tributos. Separe o dinheiro para viver com conforto, cobrir cuidados futuros e proteger quem depende dela.</p>'+
    '<h3>2. Decidir quanto compartilhar</h3><p>Cada família escolhe se quer contribuir. Apenas a parte que ultrapassa a reserva entra no cálculo. Com o teste de queda, você vê o que aconteceria se a venda rendesse menos.</p>'+
    '<h3>3. Definir prioridades</h3><p>Divida o valor entre as seis áreas. Para cada uma, compare um custo brasileiro documentado, o número de unidades que caberiam e o saldo restante. São possibilidades financeiras, sem promessa de entrega.</p>'+
    '<p class="fine">O projeto é educativo. Ninguém recebe ou envia dinheiro aqui.</p>'+dialogAction());
  $('#method').onclick=()=>display('<p class="kicker">Premissas</p><h2 id="dialog-title">Como fazemos a conta</h2>'+method);
  dialog.addEventListener('click',e=>{
    if(e.target===dialog||e.target.closest('.close'))dialog.close();
    else if(e.target.closest('[data-go]'))toSim();
    else if(e.target.closest('[data-print]'))printPlan();
  });
  $('#fields').innerHTML=fields.map(([key,label])=>'<label class="field" for="'+key+'">'+label+'<input type="text" inputmode="numeric" autocomplete="off" id="'+key+'" maxlength="18" value="'+n(state[key])+'"></label>').join('');
  $('#tiles').innerHTML=areas.map((a,i)=>'<button class="tile" aria-haspopup="dialog" data-area="'+i+'"><span class="open">'+icon('upRight')+'</span>'+pic(i)+'<h3>'+a.name+'</h3><span class="amount"></span><span class="desc"></span></button>').join('');
  $('#sliders').innerHTML=areas.map((a,i)=>'<div class="slider" style="--accent:'+colors[i]+'"><div class="smallrow"><label for="area'+i+'"><i></i>'+a.name+'</label><output id="pct'+i+'" for="area'+i+'"></output></div><input type="range" min="0" max="100" value="'+weights[i]+'" id="area'+i+'" style="--accent:'+colors[i]+'"><span class="unit" id="unit'+i+'"></span></div>').join('');
  $('#bar').innerHTML=colors.map((color,i)=>'<i style="background:'+color+'" id="b'+i+'"></i>').join('');
  const tiles=$$('.tile');
  tiles.forEach((button,i)=>button.onclick=()=>showArea(i));
  function line(el,v){
    el.value=String(v);
    el.setAttribute('aria-valuetext',v+'%');
    el.style.setProperty('--amt',v+'%');
  }
  function render(){
    if(!isValid)return;
    calc=simulate(state,weights,areas);
    ['available','need','surplus','pledge','keep','unspent'].forEach(key=>text(key,money(calc[key])));
    text('fund',money(calc.program));
    text('ops-value',state.ops+'%');
    text('ops-note',money(calc.operations)+' do total de '+money(calc.fund)+' para equipes, manutenção e gestão. O custo real dependerá do projeto.');
    line($('#ops'),state.ops);
    text('all-in',state.share===100?'Voltar à parcela de '+previousShare+'%':'Simular 100% do excedente');
    text('fund-equation',people(state.families)+' × '+money(calc.pledge)+(state.ops?' − '+money(calc.operations)+' para operação':' por família · Contribuição única'));
    text('sharevalue',state.share+'%');
    line($('#share'),state.share);
    $('#warning').hidden=calc.surplus>0;
    text('warning',calc.gap?'Faltariam '+money(calc.gap)+' por família para completar a reserva. Contribuição suspensa.':'O valor cobre exatamente a reserva. Não há excedente para destinar.');
    text('rounding','O saldo reúne o que não compra uma unidade inteira em cada área.'+(calc.rounding?' Inclui '+money(calc.rounding)+' de arredondamento.':''));
    const family=state.families===1?'Uma família doaria ':people(state.families)+' doariam ';
    const pool=family+short(calc.pledge)+(state.families===1?'':' cada');
    $('.areas-lead').innerHTML=calc.fund?pool+(state.ops?', com '+state.ops+'% para operação.':'.')+' Para as seis áreas, <strong id="area-total">'+short(calc.program)+'</strong>.':'Neste cenário, a contribuição coletiva é <strong>R$ 0</strong>. Explore as propostas ou ajuste o cenário.';
    calc.rows.forEach((row,i)=>{
      const tile=tiles[i];
      tile.querySelector('.amount').textContent=n(row.count);
      tile.querySelector('.desc').textContent=row.count===1?areas[i].singular:areas[i].plural;
      tile.setAttribute('aria-label',areas[i].name+' · '+unit(i,row.count)+'. Abrir detalhes');
      line($('#area'+i),weights[i]);
      $('#pct'+i).innerHTML=money(row.budget)+' <b>'+weights[i]+'%</b>';
      $('#b'+i).style.width=weights[i]+'%';
      text('unit'+i,unit(i,row.count));
    });
    $('#report').innerHTML=report(false);
  }
  function goError(){
    if(dialog.open)dialog.close();
    const error=$('[aria-invalid=true]');
    if(error){error.focus();error.scrollIntoView({block:'center'});}
  }
  function readForm(){
    const next={...state};
    let msg='';
    fields.forEach(([key,label])=>{
      const el=$('#'+key);
      const t=el.value.trim();
      const x=/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(t)?Number(t.replaceAll('.','')):NaN;
      const [lo,hi]=limits[key];
      const valid=Number.isSafeInteger(x)&&x>=lo&&x<=hi;
      if(!valid&&!msg)msg=label+' — informe um número inteiro entre '+n(lo)+' e '+n(hi)+'.';
      el.setAttribute('aria-invalid',String(!valid));
      if(!valid)el.setAttribute('aria-describedby','validation');else el.removeAttribute('aria-describedby');
      if(valid)next[key]=x;
    });
    text('validation',msg);$('#validation').hidden=!msg;
    isValid=!msg;
    for(const id of ['#summary','#export','#equal','#share','#stress','#ops','#all-in',...areas.map((_,i)=>'#area'+i)])$(id).disabled=!isValid;
    if(!isValid){
      $$('#bar i').forEach(el=>el.style.width='0');
      for(const id of ['available','need','surplus','pledge','keep','unspent','fund','rounding','ops-note'])text(id,'—');
      $('#warning').hidden=true;
      text('fund-equation','Revise os campos destacados para atualizar o plano.');
      $('.areas-lead').textContent='Complete os valores no simulador para ver as quantidades.';
      tiles.forEach((tile,i)=>{
        tile.querySelector('.amount').textContent='—';tile.setAttribute('aria-label','Revisar dados do cenário');
        text('pct'+i,'—');text('unit'+i,'—');
      });
      $('#report').innerHTML='<p>Complete os valores para gerar o plano.</p>';
    }else{state=next;render();}
  }
  for(const [key] of fields){
    const el=$('#'+key);
    el.onfocus=()=>{if(el.getAttribute('aria-invalid')!=='true'){el.value=String(Number(el.value.replaceAll('.','')));el.select();}};
    el.oninput=readForm;
    el.onblur=()=>{readForm();if(el.getAttribute('aria-invalid')!=='true')el.value=n(Number(el.value.replaceAll('.','')));};
    el.onkeydown=e=>{if(e.key==='Enter')el.blur();};
  }
  $('#stress').onchange=e=>{state.stress=e.target.checked;render();};
  $('#share').oninput=e=>{state.share=Number(e.target.value);if(state.share!==100)previousShare=state.share;render();};
  $('#all-in').onclick=()=>{state.share=state.share===100?previousShare:100;render();};
  $('#ops').oninput=e=>{state.ops=Number(e.target.value);render();};
  $$('#sliders input').forEach((el,i)=>{
    el.onpointerdown=()=>{anchor=weights.slice();};
    el.onkeydown=()=>{if(!anchor)anchor=weights.slice();};
    el.oninput=()=>{weights=adjust(anchor||weights,i,Number(el.value));render();};
    el.onchange=el.onblur=el.onpointercancel=()=>{anchor=null;};
  });
  $('#reset').onclick=()=>{
    state={...base};weights=distribution.slice();anchor=null;previousShare=base.share;
    fields.forEach(([key])=>$('#'+key).value=n(state[key]));
    $('#stress').checked=false;readForm();announce('Exemplo inicial restaurado.');
  };
  $('#equal').onclick=()=>{
    weights=[17,17,17,17,16,16];anchor=null;render();
    announce('Divisão aproximada em pontos inteiros. Quatro áreas com 17% e duas com 16%.');
  };
  function report(modal){
    const start='<p class="kicker">Legado 360° · Simulação única</p><h2'+(modal?' id="dialog-title"':'')+'>Plano de '+money(calc.fund)+'</h2>';
    const scenario='<p>'+people(state.families)+' com '+money(state.cash)+' líquidos por família'+(state.stress?', antes de uma queda simulada de 30% para '+money(calc.available):'')+'. Gasto de '+money(state.monthly)+' por mês por '+n(state.years)+(state.years===1?' ano':' anos')+' e reserva extra de '+money(state.reserve)+'.</p>'+
      '<p>Reserva planejada de '+money(calc.need)+' e excedente de '+money(calc.surplus)+' por família. Com uma contribuição de '+state.share+'% do excedente, cada uma destinaria <b>'+money(calc.pledge)+'</b> e manteria '+money(calc.keep)+'.'+(calc.gap?' <b>Faltariam '+money(calc.gap)+' para a reserva de cada família.</b>':'')+'</p>';
    const table=calc.rows.map((row,i)=>'<div class="plan-row"><div><b>'+areas[i].name+' · '+row.weight+'%</b><small>'+money(row.budget)+' reservados</small></div><div>'+unit(i,row.count)+'<small>'+money(areas[i].cost)+' por unidade · Saldo de '+money(row.balance)+'</small></div></div>').join('');
    const ops='<p>Reserva para operação de '+money(calc.operations)+' ('+state.ops+'%). Restam <b>'+money(calc.program)+'</b> para distribuir entre as seis áreas.</p>';
    return start+scenario+ops+table+'<p class="plan-footer"><b>Custo dos itens — '+money(calc.spent)+'<br>Saldo sem uso — '+money(calc.unspent)+'</b>'+(calc.rounding?' (inclui '+money(calc.rounding)+' de arredondamento).':'')+'</p>'+
      '<p class="fine">Valores hipotéticos em reais de hoje, com retorno real zero. Custos históricos sem atualização. As bolsas equivalem a 12 meses. A parcela de operação é uma hipótese. Orçar pessoal, infraestrutura e manutenção antes de executar. Quantidades de referência, sem promessa de execução.</p>'+
      '<p class="fine">Referências de 2025 — Secom (SAMU e licenciaturas), Prefeitura de Passos, CAIXA, CNPq e Agência Brasília (missão AlfaCrux de 2022 a 2024). Consulte os links no site ou no CSV.</p>';
  }
  $('#summary').onclick=()=>display(report(true)+'<button class="pill primary" data-print>Imprimir ou salvar PDF '+icon('download')+'</button>',true);
  function printPlan(){
    dialog.close();
    window.print();
  }
  function csv(){
    const rows=[['Legado 360°','Contribuição voluntária única em R$ inteiros'],['Premissa','Valor']];
    fields.forEach(([key,label])=>rows.push([label,state[key]]));
    rows.push(['Queda simulada (%)',state.stress?30:0],['Líquido após teste',calc.available],['Reserva de vida por família',calc.need],['Falta para a reserva por família',calc.gap],['Excedente por família',calc.surplus],['Parcela voluntária (%)',state.share],['Contribuição por família',calc.pledge],['Fica por família',calc.keep],['Orçamento total do grupo',calc.fund],['Operação (%)',state.ops],['Operação (R$)',calc.operations],['Verba das áreas (R$)',calc.program],[],
      ['Área','Parcela (%)','Verba (R$)','Unidade','Custo de referência (R$)','Quantidade inteira','Uso (R$)','Saldo (R$)','Referência','Link','Observação']);
    calc.rows.forEach((r,i)=>{
      const a=areas[i];rows.push([a.name,r.weight,r.budget,a.singular,a.cost,r.count,r.spent,r.balance,a.origin,a.url,a.scope]);
    });
    rows.push(['Sobra do arredondamento',calc.rounding],['Uso total',calc.spent],['Saldo total com arredondamento',calc.unspent],['PIBITI (12 meses)',urls[6]],['Observação','Simulação educativa, sem rendimento real. Custos históricos, sem atualização. Não se somam quantidades de tipos diferentes.']);
    return '\uFEFF'+rows.map(row=>row.map(x=>typeof x==='number'?x:'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n');
  }
  $('#export').onclick=()=>{
    const url=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='legado-360-cenario.csv';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  render();showActive();
})();
