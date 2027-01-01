// A capa funciona como link para o Jornal mesmo quando o índice externo não responde.
(async () => {
  'use strict';
  const a=document.getElementById('radar-manchete');
  const time=document.getElementById('radar-data');
  if(!a||!time)return;
  const ctrl=new AbortController();
  const stop=setTimeout(()=>ctrl.abort(),5000);
  try {
    const res=await fetch('https://raw.githubusercontent.com/aldenirfilho/realmetaverso/edicoes-radar-360x/radar-360x/edicoes/indice.json',
      {credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});
    if(!res.ok)return;
    const idx=await res.json();
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Fortaleza'}).format(new Date());
    const latest=idx.filter(x=>x&&typeof x.titulo==='string'&&x.titulo.trim()&&x.titulo.length<=260&&
      /^\d{4}-\d{2}-\d{2}$/.test(x.data)&&x.data>='2026-12-31'&&x.data<=today&&Number.isFinite(Date.parse(x.data))&&
      new Date(x.data).toISOString().slice(0,10)===x.data).sort((x,y)=>y.data.localeCompare(x.data))[0];
    if(!latest)return;
    a.href='/realmetaverso/radar-360x/?data='+latest.data;
    a.textContent=latest.titulo+' →';
    time.dateTime=latest.data;
    time.textContent=latest.data.split('-').reverse().join('/');
    time.hidden=false;
  } catch {} finally {clearTimeout(stop)}
})();
