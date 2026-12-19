const {test}=require('node:test');
const assert=require('node:assert/strict');
const {simulate,base,adjust,limits,distribution}=require('../legado-360/assets/modelo.js');
const {areas}=require('../legado-360/assets/referencias.js');
const simulateCase=(settings={},w=distribution)=>simulate({...base,...settings},w,areas);
test('Exemplo com 1.000 famílias e seis custos independentes',()=>{
 const s=simulateCase();
 assert.deepEqual(areas.map(a=>a.cost),[469800,1050*12,249800,410*12,700*12,2000000]);
 assert.equal(s.need,9000000);assert.equal(s.pledge,100000);assert.equal(s.keep,9900000);
 assert.equal(s.fund,100000000);
 assert.deepEqual(s.rows.map(r=>r.count),[63,1984,60,2032,1190,5]);
 assert.deepEqual(s.rows.map(r=>r.balance),[402600,1600,12000,2560,4000,0]);
 assert.equal(s.unspent,422760);assert.equal(s.spent,99577240);
});
test('Reserva insuficiente, igualdade, nenhuma venda ou adesão zero',()=>{
 const s=simulateCase({stress:true});
 assert.equal(s.available,7000000);assert.equal(s.gap,2000000);assert.equal(s.fund,0);
 for(const vals of [{cash:9000000},{cash:0},{share:0},{years:100},{reserve:10000000}])assert.equal(simulateCase(vals).fund,0);
});
test('Rejeita entradas inválidas',()=>{
 for(const [key,[min,max]] of Object.entries(limits)){
  for(const x of [min-1,max+1,1.2,NaN,Infinity,'5'])assert.throws(()=>simulateCase({[key]:x}),RangeError);
 }
 assert.throws(()=>simulateCase({},[100,0,0,0,0,1]),RangeError);
});
test('Divisão em 100%, inclusive durante transições de 100% para zero, sem criar caixa',()=>{
 let w=distribution,c=382; const random=max=>{c=(Math.imul(c,1664525)+1013904223)>>>0;return c%(max+1)};
 for(let i=0;i<10000;i++){
  const a=random(5),v=i%7===0?100:random(100);
  w=adjust(w,a,v);assert.equal(w[a],v);assert.equal(w.reduce((a,b)=>a+b,0),100);
  const opt={families:random(999999)+1,monthly:random(50000),years:1+random(99),cash:random(1000000000),reserve:random(10000000),share:random(100),ops:random(100),stress:i%2===0};
  const s=simulateCase(opt,w);
  assert.equal(s.available,s.pledge+s.keep);assert.ok(s.keep>=Math.min(s.need,s.available));
  assert.equal(s.spent+s.unspent+s.operations,s.fund);assert.equal(s.rows.reduce((sum,r)=>sum+r.balance,0)+s.rounding,s.unspent);
  for(const [j,r] of s.rows.entries()){
   assert.equal(BigInt(r.budget),BigInt(s.program)*BigInt(w[j])/100n);
   assert.equal(r.spent+r.balance,r.budget);assert.ok(r.balance<areas[j].cost&&r.balance>=0);
  }
 }
 const z=simulateCase({monthly:0,reserve:0,cash:1e9,families:1e6,share:100});
 assert.equal(z.fund,1e15);assert.equal(z.spent+z.unspent,z.fund);
});

test('A operação tem verba própria. A contribuição integral mantém a reserva familiar',()=>{
 const s=simulateCase({ops:20,share:100});
 assert.equal(s.keep,s.need);assert.equal(s.fund,1e9);assert.equal(s.operations,2e8);assert.equal(s.program,8e8);
 assert.equal(s.spent+s.unspent+s.operations,1e9);
 const t=simulateCase({ops:100});assert.equal(t.program,0);assert.equal(t.operations,t.fund);assert.equal(t.spent,0);
});

const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const pages=['legado-360/','legado-360/espiral/','legado-360/espiral/livro.html'];

test('As três páginas têm entrada no mapa, nas duas buscas e no cache inicial',()=>{
 const map=read('sitemap.xml');
 const worker=read('sw.js').split('const EXTRAS')[0];
 for(const route of pages){
  assert.ok(map.includes('/realmetaverso/'+route+'</loc>'),route);
  assert.ok(worker.includes("'"+route+"'"),route);
  const page=read(route.endsWith('/')?route+'index.html':route);
  assert.ok(page.includes('assets/realmetaverso.css'),route);
  for(const locale of ['','en/']){
   const index=JSON.parse(read(locale+'busca/indice.json'));
   assert.ok(index.some(([,url])=>url===(locale?'../':'')+route),locale+route);
  }
 }
 for(const dir of ['legado-360/assets/','legado-360/espiral/assets/']){
  for(const file of fs.readdirSync(path.join(__dirname,'..',dir))){
   if(/\.(js|css|png|webp|svg|woff2)$/.test(file))assert.ok(worker.includes("'"+dir+file+"'"),file);
  }
 }
});
