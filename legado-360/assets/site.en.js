(function(){
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
  const {areas,urls}=window.LegadoRefs;
  const {base,limits,distribution,simulate,adjust}=window.LegadoModel;
  const fmt=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
  const n=x=>fmt.format(x), money=x=>'R$ '+n(x);
  const short=x=>{
    for(const [unit,d1,d2] of [[1e12,'trillion','trillion'],[1e9,'billion','billion'],[1e6,'million','million'],[1e3,'mil','mil']]){
      if(x>=unit&&x%unit===0) return money(x/unit)+' '+(x===unit?d1:d2);
    }
    return money(x);
  };
  const unit=(i,count)=>n(count)+' '+(count===1?areas[i].singular:areas[i].plural);
  const people=x=>n(x)+' '+(x===1?'family':'families');
  const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const ext=(i,t)=>'<a href="'+urls[i]+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>';
  const pic=i=>'<span class="picture" aria-hidden="true" style="--x:'+(i%3*50)+'%;--y:'+(i<3?0:100)+'%"></span>';
  const text=(id,txt)=>{$('#'+id).textContent=txt;};
  const dialog=$('#dialog');
  let previousShare=base.share;
  const colors=['#138277','#dc9b20','#598d9e','#d17044','#6e9559','#817bb2'];
  const fields=[
    ['cash','Net sale proceeds per family (R$)'],['families','Participating families'],
    ['monthly','Monthly spending per family (R$)'],['years','Years to cover'],['reserve','Extra reserve per family (R$)']
  ];
  let state={...base}, weights=distribution.slice(), calc, timeout, isValid=true, anchor=null;
  const menu=$('header .mobile'), nav=$('#nav');
  function toggle(open){
    nav.classList.toggle('visible',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close menu':'Open menu');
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
  const method='<p>The simulation represents a one-off voluntary contribution. The values refer to one family at a time. No share of the world\'s people or wealth is estimated here.</p>'+
    '<p><b>Life reserve</b> = monthly spending × 12 × years + extra reserve. Include housing, food, health, leisure and support for dependents. The extra reserve can cover the unexpected and long-term plans.</p>'+
    '<p><b>Surplus</b> = net amount available minus the life reserve, with a floor of zero. In the drop test, the amount available is 70% of the net amount entered, rounded down.</p>'+
    '<p><b>Individual contribution</b> = chosen share of the surplus, rounded down to whole reais. The group puts in that amount times the number of families. In a real group, we would add up the individual contributions after protecting each family separately.</p>'+
    '<p><b>Operations</b> = part of the contributions set aside for staff, maintenance, management and audit, rounded down to whole reais. The percentage starts at zero and is a planning assumption. Each program needs its own budget, without counting already-covered costs twice.</p>'+
    '<p><b>Split</b> = funds after the operations reserve × each area\'s percentage, in whole reais. When you move a slider, the split keeps the other areas\' proportions up to rounding in percentage points. The quantity of each item is the whole part of the funds divided by its cost. The balance includes leftovers from each area and rounding of the split.</p>'+
    '<p>We use constant purchasing power and zero real return. The example does not account for longevity, health-specific inflation, future income or unexpected losses. Operations, administration and audit costs need their own budget. Do not make financial commitments based only on this exercise.</p>';
  const economic='<p>Multiplying a share\'s price by the number of shares outstanding gives a market valuation. The money from selling existing shares goes to the seller. To sell, someone has to agree to buy, and the price can fall.</p>'+
    '<p>A family can choose to contribute part of the net proceeds of a gradual sale, of dividends actually received or of a bequest already transferred. The exercise uses a hypothetical completed sale. A share only promised and an expected dividend are left out.</p>'+
    '<p>Main sources — '+ext(7,'SEC, market value')+', '+ext(9,'SEC, liquidez')+', '+ext(8,'CVM, primary and secondary offerings')+' e '+ext(10,'SEC, shares and dividends')+'.</p>';
  const source=i=>ext(i,areas[i].origin)+(i===4?' · '+ext(6,'CNPq, duration'):'');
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
    return '<button class="pill primary" data-go>Adjust scenario '+icon('arr')+'</button>';
  }
  function showArea(i){
    if(!isValid)return goError();
    const a=areas[i],r=calc.rows[i];
    display(pic(i)+'<p class="kicker">'+a.name+'</p><h2 id="dialog-title">'+a.example+'</h2>'+
    '<div class="result"><strong>'+unit(i,r.count)+'</strong><p>'+r.weight+'% de '+money(calc.program)+' = '+money(r.budget)+' in funds.</p><p>Reference cost of '+money(a.cost)+' per unit.</p><p>Use of '+money(r.spent)+' · Balance of '+money(r.balance)+'.</p></div>'+
    (r.budget===0?'<p>This area got no funds in this split.</p>':r.count===0?'<p>Still short '+money(a.cost-r.budget)+' for one whole unit.</p>':'')+
    '<h3>One possibility</h3><p>'+a.action+'</p><h3>What to track</h3><p>'+a.indicator+'</p>'+
    '<h3>How we estimate the cost</h3><p>'+a.price+' '+a.scope+'</p><p class="fine" style="display:block">'+source(i)+'</p>'+dialogAction());
  }
  $('#how').onclick=()=>display('<p class="kicker">The proposal</p><h2 id="dialog-title">From wealth to project</h2>'+
    '<h3>1. Set aside what you need</h3><p>Start with what a family would receive from a share sale, after costs and taxes. Set aside money to live comfortably, cover future care and protect those who depend on it.</p>'+
    '<h3>2. Decide how much to share</h3><p>Each family chooses whether to contribute. Only the part above the reserve counts. With the drop test, you see what would happen if the sale brought in less.</p>'+
    '<h3>3. Set priorities</h3><p>Split the amount among the six areas. For each one, compare a documented Brazilian cost, the number of units that would fit and the remaining balance. These are financial possibilities, not promises of delivery.</p>'+
    '<p class="fine">The project is educational. No one sends or receives money here.</p>'+dialogAction());
  $('#method').onclick=()=>display('<p class="kicker">Assumptions</p><h2 id="dialog-title">How we do the math</h2>'+method);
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
    text('ops-note',money(calc.operations)+' of the total of '+money(calc.fund)+' for staff, maintenance and management. The real cost will depend on the project.');
    line($('#ops'),state.ops);
    text('all-in',state.share===100?'Back to the share of '+previousShare+'%':'Simulate 100% of the surplus');
    text('fund-equation',people(state.families)+' × '+money(calc.pledge)+(state.ops?' − '+money(calc.operations)+' for operations':' per family · One-off contribution'));
    text('sharevalue',state.share+'%');
    line($('#share'),state.share);
    $('#warning').hidden=calc.surplus>0;
    text('warning',calc.gap?'Faltariam '+money(calc.gap)+' per family to complete the reserve. Contribution paused.':'The amount covers the reserve exactly. There is no surplus to give.');
    text('rounding','The balance collects what does not buy one whole unit in each area.'+(calc.rounding?' Inclui '+money(calc.rounding)+' from rounding.':''));
    const family=state.families===1?'One family would give ':people(state.families)+' doariam ';
    const pool=family+short(calc.pledge)+(state.families===1?'':' cada');
    $('.areas-lead').innerHTML=calc.fund?pool+(state.ops?', com '+state.ops+'% for operations.':'.')+' For the six areas, <strong id="area-total">'+short(calc.program)+'</strong>.':'In this scenario, the group contribution is <strong>R$ 0</strong>. Explore the proposals or adjust the scenario.';
    calc.rows.forEach((row,i)=>{
      const tile=tiles[i];
      tile.querySelector('.amount').textContent=n(row.count);
      tile.querySelector('.desc').textContent=row.count===1?areas[i].singular:areas[i].plural;
      tile.setAttribute('aria-label',areas[i].name+' · '+unit(i,row.count)+'. Open details');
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
      if(!valid&&!msg)msg=label+' — enter a whole number between '+n(lo)+' e '+n(hi)+'.';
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
      text('fund-equation','Check the highlighted fields to update the plan.');
      $('.areas-lead').textContent='Fill in the simulator values to see the quantities.';
      tiles.forEach((tile,i)=>{
        tile.querySelector('.amount').textContent='—';tile.setAttribute('aria-label','Review scenario data');
        text('pct'+i,'—');text('unit'+i,'—');
      });
      $('#report').innerHTML='<p>Fill in the values to create the plan.</p>';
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
    $('#stress').checked=false;readForm();announce('Starting example restored.');
  };
  $('#equal').onclick=()=>{
    weights=[17,17,17,17,16,16];anchor=null;render();
    announce('Split approximated in whole points. Four areas at 17% and two at 16%.');
  };
  function report(modal){
    const start='<p class="kicker">Legado 360° · One-off simulation</p><h2'+(modal?' id="dialog-title"':'')+'>Plan for '+money(calc.fund)+'</h2>';
    const scenario='<p>'+people(state.families)+' com '+money(state.cash)+' net per family'+(state.stress?', before a simulated 30% drop to '+money(calc.available):'')+'. Spending of '+money(state.monthly)+' per month for '+n(state.years)+(state.years===1?' ano':' anos')+' and an extra reserve of '+money(state.reserve)+'.</p>'+
      '<p>Planned reserve of '+money(calc.need)+' and surplus of '+money(calc.surplus)+' per family. With a contribution of '+state.share+'% of the surplus, each would give <b>'+money(calc.pledge)+'</b> and keep '+money(calc.keep)+'.'+(calc.gap?' <b>Still short '+money(calc.gap)+' for each family\'s reserve.</b>':'')+'</p>';
    const table=calc.rows.map((row,i)=>'<div class="plan-row"><div><b>'+areas[i].name+' · '+row.weight+'%</b><small>'+money(row.budget)+' reservados</small></div><div>'+unit(i,row.count)+'<small>'+money(areas[i].cost)+' per unit · Balance of '+money(row.balance)+'</small></div></div>').join('');
    const ops='<p>Operations reserve of '+money(calc.operations)+' ('+state.ops+'%). Restam <b>'+money(calc.program)+'</b> to distribute among the six areas.</p>';
    return start+scenario+ops+table+'<p class="plan-footer"><b>Cost of items — '+money(calc.spent)+'<br>Unused balance — '+money(calc.unspent)+'</b>'+(calc.rounding?' (inclui '+money(calc.rounding)+' from rounding).':'')+'</p>'+
      '<p class="fine">Hypothetical values in today\'s reais, with zero real return. Historical costs, not updated. Scholarships cover 12 months. The operations share is an assumption. Budget staff, infrastructure and maintenance before carrying anything out. Reference quantities, not promises of delivery.</p>'+
      '<p class="fine">2025 references — Secom (SAMU and teacher training), Passos City Hall, CAIXA, CNPq and Agência Brasília (AlfaCrux mission, 2022 to 2024). See the links on the site or in the CSV.</p>';
  }
  $('#summary').onclick=()=>display(report(true)+'<button class="pill primary" data-print>Print or save as PDF '+icon('download')+'</button>',true);
  function printPlan(){
    dialog.close();
    window.print();
  }
  function csv(){
    const rows=[['Legado 360°','One-off voluntary contribution in whole R$'],['Premissa','Valor']];
    fields.forEach(([key,label])=>rows.push([label,state[key]]));
    rows.push(['Simulated drop (%)',state.stress?30:0],['Net after test',calc.available],['Life reserve per family',calc.need],['Short of reserve per family',calc.gap],['Surplus per family',calc.surplus],['Voluntary share (%)',state.share],['Contribution per family',calc.pledge],['Kept per family',calc.keep],['Group\'s total budget',calc.fund],['Operations (%)',state.ops],['Operations (R$)',calc.operations],['Area funds (R$)',calc.program],[],
      ['Area','Parcela (%)','Verba (R$)','Unidade','Reference cost (R$)','Whole quantity','Uso (R$)','Saldo (R$)','Reference','Link','Note']);
    calc.rows.forEach((r,i)=>{
      const a=areas[i];rows.push([a.name,r.weight,r.budget,a.singular,a.cost,r.count,r.spent,r.balance,a.origin,a.url,a.scope]);
    });
    rows.push(['Rounding leftover',calc.rounding],['Total used',calc.spent],['Total balance including rounding',calc.unspent],['PIBITI (12 meses)',urls[6]],['Note','Educational simulation, with no real return. Historical costs, not updated. Quantities of different kinds are not added together.']);
    return '\uFEFF'+rows.map(row=>row.map(x=>typeof x==='number'?x:'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n');
  }
  $('#export').onclick=()=>{
    const url=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='legado-360-cenario.csv';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  render();showActive();
})();
