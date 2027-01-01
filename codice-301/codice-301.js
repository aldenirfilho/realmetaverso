/* Códice 301 · interface. Nada sai do aparelho de quem lê. */
{
"use strict";
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const TOT=PR.flatMap((p,i)=>FR.map((f,j)=>({n:i*7+j+1,s:p[0],r:p[1],t:p[2],l:p[3],j,e:p[4][j],z:norm([SRC[p[0]],...p.slice(1,4),...f,p[4][j]].join(" "))})));
const S={s:-1,f:-1,q:"",v:24,c:0,pos:0,br:""};
const carta=()=>{const a=TOT[S.c];$("carta").innerHTML=`<b>Nº ${a.n} · ${FR[a.j][0]} · ${SRC[a.s]}</b><div class="e">${esc(a.e)}</div><small>${esc(a.r)}: ${esc(a.l)}</small><small>${FR[a.j][2]}</small>`};
const lista=()=>{const q=norm(S.q.trim()),r=TOT.filter(a=>(S.s<0||a.s===S.s)&&(S.f<0||a.j===S.f)&&(!q||a.z.includes(q)));
$("conta").textContent=r.length?`${r.length} ${r.length===1?"algoritmo":"algoritmos"}`:"Nada com esses filtros. Tente outra palavra ou escolha Todas.";
$("cartas").innerHTML=r.slice(0,S.v).map(a=>`<article><header><b>${a.n}</b><span>${FR[a.j][0]} · ${esc(a.r)}</span></header><h3>${esc(a.t)}</h3><p class="se">${FR[a.j][1]},</p><p><strong>então</strong> ${esc(a.e[0].toLowerCase()+a.e.slice(1))}</p><p class="pr">${FR[a.j][2]}</p></article>`).join("");
$("mais").hidden=r.length<=S.v;
for(const[id,k,o]of[["f-fonte","s",SRC],["f-frente","f",FR.map(f=>f[0])]])$(id).innerHTML=["Todas",...o].map((x,i)=>`<button data-i="${i-1}" aria-pressed="${S[k]===i-1}">${x}</button>`).join("")};
for(const[id,k]of[["f-fonte","s"],["f-frente","f"]])$(id).onclick=e=>{const b=e.target.closest("button");if(!b)return;S[k]=+b.dataset.i;S.v=24;lista();$(id).querySelector(`[data-i="${S[k]}"]`).focus()};
$("busca").oninput=e=>{S.q=e.target.value;S.v=24;lista()};
$("mais").onclick=()=>{S.v+=24;lista()};
$("sortear").onclick=()=>{let n;do n=Math.floor(Math.random()*301);while(n===S.c);S.c=n;carta()};
$("ir-lista").onclick=()=>$("lista").scrollIntoView();$("ir-cifra").onclick=()=>$("cifras").scrollIntoView();
$("anime").innerHTML=AN.map((a,i)=>`<option value="${i}">${a[0]} (${a[1]}): ${a[2]}</option>`).join("");
const idiomas=()=>{const v=$("idioma").value||"2",a=AN[+$("anime").value];$("idioma").innerHTML=LG.map((l,i)=>`<option value="${i}">${l}: ${a[3][i]}${i===3?" ("+a[4]+")":""}</option>`).join("");$("idioma").value=v};
$("kanjis").innerHTML=KJ.map((k,i)=>`<div><b>${String.fromCharCode(65+i)}</b> <span class="k" lang="ja">${k[0]}</span><br>${k[1]}, ${k[2]}</div>`).join("");
const disco=(k,i,x)=>{const P=(r,n)=>{const t=(n/26-.25)*2*Math.PI;return[230+r*Math.cos(t),230+r*Math.sin(t)].map(v=>v.toFixed(1))};let h='<circle class="d-aro" cx="230" cy="230" r="224"/><circle class="d-anel" cx="230" cy="230" r="178"/><circle class="d-centro" cx="230" cy="230" r="126"/>';
for(let n=0;n<26;n++){const[a,b]=P(126,n+.5),[c,d]=P(224,n+.5),[e,f]=P(201,n),[g,m]=P(152,n),on=n===x;h+=`<line class="d-raio" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;if(on)h+=`<circle class="d-foco" cx="${e}" cy="${f}" r="20"/><circle class="d-foco" cx="${g}" cy="${m}" r="21"/>`;h+=`<text class="d-letra" x="${e}" y="${+f+9}" text-anchor="middle">${String.fromCharCode(65+n)}</text><text class="k d-kanji${on?" on":""}" x="${g}" y="${+m+8}" text-anchor="middle">${KJ[mod(k.a*n+k.b+k.d*i)][0]}</text>`}
if(x>=0){const y=mod(k.a*x+k.b+k.d*i);h+=`<text class="k d-grande" x="230" y="252" text-anchor="middle">${KJ[y][0]}</text><text class="d-nome" x="230" y="296" text-anchor="middle">${KJ[y][2]}</text>`}$("disco").innerHTML=h};
const lab=()=>{const w=AN[+$("anime").value][3][+$("idioma").value],k=chave(w),t=$("texto").value,m=$("modo").value,o=m==="d"?decifra(t,k):cifra(t,k,m==="k");$("saida").textContent=o||"Escreva uma mensagem.";
const L=[...norm(m==="d"?o:t)].filter(c=>c>="A"&&c<="Z");S.pos=Math.max(0,Math.min(S.pos,L.length-1));const i=S.pos,x=L.length?L[i].charCodeAt(0)-65:-1;
if(x<0)$("passo").textContent="Sem letras para calcular.";else{const y=mod(k.a*x+k.b+k.d*i);$("passo").innerHTML=`Chave <b>${w}</b>: a = ${k.a}, b = ${k.b}, derivada d = ${k.d}<br>Letra ${i+1} de ${L.length}: <b>${L[i]}</b> vale ${x}<br>(${k.a} × ${x} + ${k.b} + ${k.d} × ${i}) mod 26 = <b>${y}</b> → ${String.fromCharCode(65+y)} <span class="k" lang="ja">${KJ[y][0]}</span>`}
$("quebrado").innerHTML="";disco(k,i,x)};
$("anime").onchange=()=>{idiomas();lab()};$("idioma").onchange=$("modo").onchange=lab;$("texto").oninput=()=>{S.pos=0;lab()};
$("ant").onclick=()=>{S.pos--;lab()};$("prox").onclick=()=>{S.pos++;lab()};
$("copiar").onclick=async()=>{try{await navigator.clipboard.writeText($("saida").textContent);$("copiar").textContent="Copiado"}catch{$("copiar").textContent="Selecione e copie"}setTimeout(()=>$("copiar").textContent="Copiar",1600)};
$("quebrar").onclick=()=>{const m=$("modo").value,c=m==="d"?$("texto").value:$("saida").textContent,n=[...norm(c)].filter(x=>idx(x)>=0).length;if(n<2){$("quebrado").textContent="Escreva pelo menos duas letras.";return}
const t0=performance.now(),g=decifra(c,quebra(c)),ms=Math.max(1,Math.round(performance.now()-t0)),v=m==="d"?null:norm($("texto").value);
$("quebrado").innerHTML=`8.112 chaves testadas em ${ms} ms. Palpite: <b>${esc(g)}</b> ${v===null?"":g===v?"Cifra quebrada.":"Errou desta vez. Mensagem curta engana o teste, mas uma pessoa lê os melhores palpites e acha."}`};
// Preferências de leitura: as mesmas chaves da página inicial do Realmetaverso.
const pref=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
for(const[id,k,at,val]of[["b-pele","rm-pele","data-pele","pergaminho"],["b-fonte","rm-fonte","data-fonte","dys"]]){const b=$(id),liga=on=>{document.documentElement.toggleAttribute(at,on);if(on)document.documentElement.setAttribute(at,val);b.setAttribute("aria-pressed",on)};liga(pref(k)==="1");b.onclick=()=>{const on=b.getAttribute("aria-pressed")!=="true";liga(on);pref(k,on?"1":"0")}}
idiomas();carta();lista();lab();
}
