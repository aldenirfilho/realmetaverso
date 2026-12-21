(function () {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const $$=selector=>Array.from(document.querySelectorAll(selector));
  const model=window.EspiralModel;
  const data=window.ESPIRAL_CONTENT;
  const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'BRL',maximumFractionDigits:2,minimumFractionDigits:0}).format(value);
  const quantity=value=>`${value} ${value===1?'share':'shares'}`;
  function pressed(selector,attribute,value){$$(selector).forEach(button=>button.setAttribute('aria-pressed',String(button.getAttribute(attribute)===String(value))));}
  const menu=$('.menu-toggle');
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));$('#main-nav').classList.toggle('is-open',open);});
  $$('#main-nav a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');$('#main-nav').classList.remove('is-open');}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');$('#main-nav').classList.remove('is-open');menu.focus();}});

  // All diagrams and datasets here are illustrative, not live financial information.
  const NS='http://www.w3.org/2000/svg';
  const points=[];
  for(let i=0;i<=500;i++){
    const t=i/500,theta=-.28+t*3.3*Math.PI,r=250-194*t;
    points.push([310+r*Math.cos(theta),290+r*Math.sin(theta)]);
  }
  $('#spiral-line').setAttribute('d',points.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' '));
  const nodes=data.spiral.map((item,i)=>{
    const [x,y]=points[Math.round(i*500/7)];const g=document.createElementNS(NS,'g');
    const circle=document.createElementNS(NS,'circle');circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r','20');
    const label=document.createElementNS(NS,'text');label.setAttribute('x',x);label.setAttribute('y',y+1);label.textContent=i+1;
    g.append(circle,label);$('#spiral-nodes').append(g);return g;
  });
  function showStage(index){
    const s=data.spiral[index];pressed('[data-spiral]','data-spiral',index);
    nodes.forEach((node,i)=>node.classList.toggle('is-active',i===index));
    $('#stage-number').textContent=`MOVE ${index+1} OF 8`;
    $('#stage-title').textContent=s.title;$('#stage-description').textContent=s.description;
    $('#stage-question').textContent=s.question;$('#stage-counter').textContent=s.counter;
  }
  $$('[data-spiral]').forEach(b=>b.addEventListener('click',()=>showStage(Number(b.dataset.spiral))));
  showStage(0);

  let demand='normal';
  function showSale(){
    const count=Number($('#sale-quantity').value),r=model.executeSale(count,demand);
    $('#quantity-label').textContent=count;
    $('#sale-proceeds').textContent=money(r.proceeds);
    $('#sale-sold').textContent=quantity(r.sold);
    $('#sale-remaining').textContent=quantity(r.remaining);
    $('#sale-holdings').textContent=quantity(100-r.sold);
    $('#sale-average').textContent=r.averagePrice===null?'No execution':money(r.averagePrice);
    $('#sale-status').textContent=r.sold===0?'No sale executed.':r.remaining>0?'Only part of your order would be executed.':'Your order would be fully executed.';
    $('#sale-explanation').textContent=r.sold===0
      ?'The 100 shares stay with you. Receiving zero does not mean a quote of zero: without a trade, there is no new executed price. R$ 100 is only the previous reference.'
      :`Last execution: ${money(r.lastExecutionPrice)}. ${r.remaining?`${quantity(r.remaining)} of the order would find no buyer in this scenario. `:''}The previous valuation of R$ 10,000 was not a redeemable balance. Each change restarts the same order book.`;
    $('#bid-rows').replaceChildren();
    if(!r.fills.length){const note=document.createElement('p');note.className='empty-book';note.textContent='There are no buy offers in this scenario.';$('#bid-rows').append(note);}
    r.fills.forEach(level=>{
      const row=document.createElement('div');row.className='bid-row'+(level.filled?' is-filled':'');
      const price=document.createElement('span');price.className='bid-price';price.textContent=money(level.price);
      const track=document.createElement('span');track.className='bid-track';track.setAttribute('aria-hidden','true');
      const bar=document.createElement('span');bar.style.width=`${level.quantity/40*100}%`;track.append(bar);
      const amount=document.createElement('span');amount.className='bid-quantity';amount.textContent=quantity(level.quantity);
      row.append(price,track,amount);row.setAttribute('aria-label',`${quantity(level.quantity)} available at ${money(level.price)}; ${quantity(level.filled)} executed at this level.`);
      $('#bid-rows').append(row);
    });
  }
  $$('[data-demand]').forEach(b=>b.addEventListener('click',()=>{demand=b.dataset.demand;pressed('[data-demand]','data-demand',demand);showSale();}));
  $('#sale-quantity').addEventListener('input',showSale);showSale();

  let ledgerStage=0,activity=true;
  const people=[['Ana','Investor'],['Bruno','Investor and service provider'],['Carla','Investor and consumer'],['Company','Horizonte'],['Dora','Fictional intermediary']];
  function showLedger(){
    const r=model.ledger(ledgerStage,activity),story=data.ledger[ledgerStage];
    pressed('[data-ledger]','data-ledger',ledgerStage);pressed('[data-activity]','data-activity',activity?'yes':'no');
    $('#ledger-label').textContent=story.label;
    $('#ledger-title').textContent=!activity&&ledgerStage===2?'The activity was removed.':story.title;
    $('#ledger-description').textContent=!activity&&ledgerStage===2?'No payment for the service or the event takes place. The money stays as it was after the issue. The same share prices and trades are kept by assumption.':story.description;
    $('#cash-total').textContent=money(r.total);$('#ledger-cap').textContent=r.marketCap===null?'Not yet issued':money(r.marketCap);
    $('#ledger-operating').textContent=money(r.operatingResult);$('#ledger-fees').textContent=money(r.intermediaryRevenue);
    $('#balance-rows').replaceChildren();
    people.forEach((person,i)=>{
      const row=document.createElement('div');row.className='balance-row';row.setAttribute('role','row');
      const name=document.createElement('div');name.className='balance-name';name.setAttribute('role','cell');
      const label=document.createElement('span');label.textContent=person[0];
      const sub=document.createElement('small');sub.textContent=person[1];
      const track=document.createElement('span');track.className='cash-bar';track.setAttribute('aria-hidden','true');
      const fill=document.createElement('span');fill.style.width=`${r.cash[i]/5000*100}%`;track.append(fill);name.append(label,sub,track);
      const cash=document.createElement('span');cash.setAttribute('role','cell');cash.textContent=money(r.cash[i]);
      const shares=document.createElement('span');shares.setAttribute('role','cell');shares.textContent=i<3?r.shares[i]:'—';
      row.append(name,cash,shares);$('#balance-rows').append(row);
    });
    let conclusion=ledgerStage===5?'R$ 8,000 less in valuation. R$ 32 in fees. These are different measures: the drop was not a payment of R$ 8,000 to Dora.':ledgerStage===4?'The shares are valued at R$ 10,000. The total money in this universe is still R$ 11,000.':story.conclusion;
    if(!activity&&ledgerStage===2)conclusion='Without the service and the event, there is no revenue, cost or operating result. The company keeps the R$ 990 net received in the issue.';
    if(!activity&&ledgerStage>=2)conclusion+=' Without activity, the operating result is zero. Prices were kept by assumption; this comparison does not predict how a real quote would react.';
    $('#ledger-conclusion').textContent=conclusion;
  }
  $$('[data-ledger]').forEach(b=>b.addEventListener('click',()=>{ledgerStage=Number(b.dataset.ledger);showLedger();}));
  $$('[data-activity]').forEach(b=>b.addEventListener('click',()=>{activity=b.dataset.activity==='yes';showLedger();}));showLedger();

  data.hypotheses.forEach((h,i)=>{
    const item=document.createElement('details');item.className='hypothesis';
    const summary=document.createElement('summary');summary.textContent=h.title;
    const body=document.createElement('div');body.className='hypothesis-body';
    const p=document.createElement('p');p.textContent=h.description;
    const evidence=document.createElement('div');evidence.className='hypothesis-evidence';
    [['What could support it',h.support],['What could weaken it',h.counter]].forEach(([title,text])=>{
      const box=document.createElement('div');const heading=document.createElement('h4');heading.textContent=title;const copy=document.createElement('p');copy.textContent=text;box.append(heading,copy);evidence.append(box);
    });
    const link=document.createElement('a');link.className='source-link';link.href=`../../../legado-360/espiral/livro.html#cap-5`;link.textContent='Go deeper in chapter 5 (in Portuguese)';body.append(p,evidence,link);item.append(summary,body);$('#hypotheses-list').append(item);
  });
  function showSocial(value){
    const ratio=model.socialRatio(value),percent=new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(ratio);
    pressed('[data-social]','data-social',value);$('#social-percent').textContent=percent+'%';
    const amount=value===1000?'US$ 1 trillion':value===1400?'US$ 1.4 trillion':`US$ ${value} billion`;
    $('#social-label').textContent=`${amount} per year would be equivalent to ${percent}% of the funding gap estimated in 2024.`;
    $('#social-fill').style.width=Math.min(100,ratio)+'%';
  }
  $$('[data-social]').forEach(b=>b.addEventListener('click',()=>showSocial(Number(b.dataset.social))));showSocial(1000);

  data.sources.forEach(source=>{
    const item=document.createElement('details');item.className='source-item';item.id=`fonte-${source.id}`;
    const summary=document.createElement('summary');const code=document.createElement('span');code.textContent=source.id;summary.append(code,document.createTextNode(source.title));
    const org=document.createElement('p');org.className='source-org';org.textContent=source.organization;
    const description=document.createElement('p');description.className='source-note';description.textContent=source.scope;
    const link=document.createElement('a');link.className='source-link';link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open the original source';
    const date=document.createElement('p');date.className='source-date';date.textContent=source.rechecked_on?'Rechecked on 25/11/2026.':'Identified in the 19/10/2026 edition. '+source.publication_date;
    item.append(summary,org,description,link,date);$('#sources-list').append(item);
  });
})();
