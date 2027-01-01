'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');
const js=readFileSync('farol-360x/farol.js','utf8');
const actual=JSON.parse(readFileSync('farol-360x/dados/auditoria.json','utf8'));
// A snapshot may legitimately contain failures; functional tests use a deterministic fixture.
const html=readFileSync('farol-360x/index.html','utf8');
const listedRows=[...html.matchAll(/<li class="portal" data-url="([^"]+)"[^>]*>/g)]
  .map(match=>({url:match[1],wiki:match[0].includes('data-wiki="true"')}));
const snapshot={generated_at:new Date().toISOString(),checks:listedRows.map(({url})=>({url,status:200,ok:true,final_url:url,error:null})),sitemap:{url:actual.sitemap.url,count:167,ok:true,error:null},
  sitemaps:{realmetaverso:{url:actual.sitemap.url,count:167,ok:true,error:null},
    aldenirmed89:{url:'https://aldenirfilho.github.io/aldenirmed89/sitemap.xml',count:81,ok:true,error:null}},
  wiki:{sitemap_listed_routes:12}};

function element(overrides={}){
  return Object.assign({textContent:'',value:'',hidden:false,checked:false,dataset:{},title:'',
    listeners:{},addEventListener(name,callback){this.listeners[name]=callback;},
    send(name){this.listeners[name]();}},overrides);
}
async function mount({lang='pt-BR',report=snapshot,fail=false,store={}}={}){
  const ids=Object.fromEntries(['portal-search','portal-status','result-count','empty-result',
    'directory-controls','audit-note','audit-message','portals-value','accessible-value','problem-value',
    'sitemap-value','sitemap-amed-value','wiki-checked-value','wiki-reachable-value','wiki-listed-value','check-progress','check-label','reset-checklist'].map(id=>[id,element()]));
  ids['portal-status'].value='all';
  const rows=listedRows.map(item=>{
    const status=element(),detail=element();
    return element({dataset:{url:item.url,search:item.url,status:'unknown',wiki:String(item.wiki)},
      querySelector(selector){return selector==='.status'?status:detail;},status,detail});
  });
  const checks=Array.from({length:6},(_,i)=>element({value:String(i)}));
  const doc={documentElement:{lang,dataset:{audit:'dados/auditoria.json'}},
    getElementById(id){assert.ok(ids[id],id);return ids[id];},
    querySelectorAll(selector){return selector.startsWith('.portal')?rows:checks;}};
  const localStorage={getItem(key){return store[key]??null;},setItem(key,val){store[key]=val;}};
  const fetch=async()=>{if(fail)throw Error('offline');return {ok:true,json:async()=>report};};
  vm.runInNewContext(js,{document:doc,localStorage,fetch,Date,Intl,console});
  await new Promise(resolve=>setImmediate(resolve));
  return {ids,rows,checks,store};
}
test('audit is read from the verified snapshot and filtering works in both languages',async()=>{
  for(const lang of ['pt-BR','en']){
    const {ids,rows}=await mount({lang});
    assert.equal(ids['portals-value'].textContent,String(snapshot.checks.length)+"/"+String(snapshot.checks.length));
    assert.equal(ids['accessible-value'].textContent,String(snapshot.checks.length));
    assert.equal(ids['sitemap-value'].textContent,String(snapshot.sitemap.count));
    assert.equal(ids['sitemap-amed-value'].textContent,'81');
    assert.equal(ids['wiki-checked-value'].textContent,'12/12');
    assert.equal(ids['wiki-reachable-value'].textContent,'12/12');
    assert.equal(ids['wiki-listed-value'].textContent,'12/12');
    ids['portal-search'].value='NEXUS';ids['portal-search'].send('input');
    assert.ok(rows.filter(r=>!r.hidden).length>=2);
    assert.ok(rows.filter(r=>!r.hidden).length<snapshot.checks.length);
    ids['portal-search'].value='';ids['portal-search'].send('input');
    ids['portal-status'].value='bad';ids['portal-status'].send('change');
    assert.equal(rows.filter(r=>!r.hidden).length,0);
    assert.equal(ids['empty-result'].hidden,false);
  }
});
test('checklist persists locally and resets',async()=>{
  const store={};let mounted=await mount({store});
  mounted.checks[1].checked=true;mounted.checks[1].send('change');
  assert.equal(mounted.ids['check-progress'].value,1);
  mounted=await mount({store});
  assert.ok(mounted.checks[1].checked);
  mounted.ids['reset-checklist'].send('click');
  assert.equal(mounted.ids['check-progress'].value,0);
  assert.equal(mounted.checks[1].checked,false);
});
test('missing audit leaves all statuses unconfirmed',async()=>{
  const {ids,rows}=await mount({fail:true});
  assert.ok(rows.every(row=>row.dataset.status==='unknown'));
  assert.equal(ids['audit-note'].dataset.kind,'bad');
});
test('stale or partially failed audit warns rather than claiming current success',async()=>{
  const report=structuredClone(snapshot);
  report.generated_at='2020-01-01T00:00:00Z';
  report.checks[0].ok=false;report.checks[0].status=null;report.checks[0].error='timeout';
  const {ids,rows}=await mount({report});
  assert.equal(ids['audit-note'].dataset.kind,'bad');
  assert.equal(ids['problem-value'].textContent,'1');
  assert.equal(rows[0].dataset.status,'bad');
});

test('legacy report preserves historical results without counting new routes as failures',async()=>{
  const old={...actual,generated_at:new Date().toISOString()};
  const {ids,rows}=await mount({report:old});
  assert.equal(ids['audit-note'].dataset.kind,'warning');
  assert.equal(ids['sitemap-amed-value'].textContent,'—');
  assert.equal(ids['wiki-checked-value'].textContent,'0/12');
  assert.equal(ids['wiki-reachable-value'].textContent,'—');
  assert.equal(ids['wiki-listed-value'].textContent,'—');
  assert.ok(rows.filter(row=>row.dataset.wiki==='true').every(row=>row.dataset.status==='unknown'));
});
test('one failed sitemap keeps aggregate Wiki XML membership unconfirmed',async()=>{
  const report=structuredClone(snapshot);
  report.sitemaps.aldenirmed89={url:report.sitemaps.aldenirmed89.url,count:null,ok:false,error:'timeout'};
  const {ids}=await mount({report});
  assert.equal(ids['audit-note'].dataset.kind,'warning');
  assert.equal(ids['sitemap-amed-value'].textContent,'—');
  assert.equal(ids['wiki-listed-value'].textContent,'—');
});
