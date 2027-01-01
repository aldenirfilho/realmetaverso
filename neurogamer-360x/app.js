"use strict";
const $=id=>document.getElementById(id);
const profiles={
geral:{weights:[25,25,25,25],note:"A curadoria inicial equilibra previsibilidade, flexibilidade, conforto e legibilidade. Altere quando quiser."},
foco:{weights:[55,20,10,15],note:"Prioriza objetivos previsíveis, clareza de progressão e menor carga de organização. Pode ser útil para quem prefere tarefas delimitadas."},
sensorial:{weights:[15,15,60,10],note:"Prioriza menor demanda sensorial estimada. Ainda é essencial consultar avisos de conteúdo, configurações e sua própria experiência."},
leitura:{weights:[15,20,10,55],note:"Prioriza legibilidade, instruções compreensíveis e menor dependência de leitura intensa. Confira o idioma e as legendas da edição."},
flex:{weights:[15,55,15,15],note:"Prioriza opções de assistência, ritmo próprio e adaptabilidade. Nem todo título oferece os mesmos ajustes."}
};
const labels=["Jogabilidade","Previsibilidade","Flexibilidade","Conforto sensorial","Legibilidade","Honra","Humanidade"];
const safeRead=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
let profile=safeRead("ng360x-profile","geral");if(!profiles[profile])profile="geral";
let favs=new Set((Array.isArray(safeRead("ng360x-fav",[]))?safeRead("ng360x-fav",[]):[]).filter(id=>games.some(g=>g.id===id)));
let selected=new Set(),onlyFav=false,platform="",page=1,pageCount=1;const pageSize=12;let contrast=Boolean(safeRead("ng360x-contrast",false));
const neuro=g=>Math.round(g.scores.slice(1,5).reduce((sum,n,i)=>sum+n*profiles[profile].weights[i]/100,0));
const ethics=g=>Math.round((g.scores[5]+g.scores[6])/2);
const overall=g=>Math.round(.3*g.scores[0]+.3*neuro(g)+.4*ethics(g));
const esc=text=>String(text).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const normal=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const platformName={PS5:"PS5",Xbox:"Xbox Series",Switch:"Switch"};
const modeName={solo:"Solo",ambos:"Solo / multiplayer",dupla:"Dupla obrigatória"};
const bar=(name,value,type="")=>`<div class="barrow"><span>${esc(name)}</span><div class="track" aria-hidden="true"><div class="fill ${type}" style="width:${value}%"></div></div><b aria-label="${value} de 100">${value}</b></div>`;
const card=g=>`<article class="game-card"><div class="game-top"><div class="game-meta"><span>${esc(g.genre)} · ${g.year}</span><span>${platformName[g.platform]}</span></div><h3>${esc(g.name)}</h3><div class="theme">${esc(g.theme)}</div></div><div class="card-body"><div class="scoreline"><div><strong>${overall(g)}<small> /100</small></strong><br><span>Índice 360X</span></div><span>${modeName[g.mode]}</span></div><div class="bars">${bar("Jogabilidade",g.scores[0])}${bar("Meu perfil",neuro(g),"neuro")}${bar("Honra + humanidade",ethics(g),"ethic")}</div><p class="card-summary">${esc(g.play)}</p><div class="tag"><b>Atenção:</b> ${esc(g.warn)}</div><div class="card-actions"><button class="primary" data-detail="${g.id}">Ver análise completa</button><button class="favorite" data-fav="${g.id}" aria-pressed="${favs.has(g.id)}" aria-label="${favs.has(g.id)?"Remover dos favoritos":"Adicionar aos favoritos"}: ${esc(g.name)}">${favs.has(g.id)?"♥":"♡"}</button></div><label class="compare-label"><input type="checkbox" data-compare="${g.id}" ${selected.has(g.id)?"checked":""} ${!selected.has(g.id)&&selected.size>=3?"disabled":""}>Comparar</label></div></article>`;
function render(){
 const q=normal($("search").value.trim()),genre=$("genre").value,mode=$("mode").value,sort=$("sort").value;
 const list=games.filter(g=>(!q||normal([g.name,g.genre,platformName[g.platform],g.theme,g.good,g.ethic].join(" ")).includes(q))&&(!platform||g.platform===platform)&&(!genre||g.genre===genre)&&(!onlyFav||favs.has(g.id))&&(!mode||(mode==="solo"&&g.mode!=="dupla")||(mode==="coop"&&g.mode!=="solo")||(mode==="dupla"&&g.mode==="dupla")));
 const rank={overall,play:g=>g.scores[0],neuro,ethic:ethics,comfort:g=>g.scores[3]};
 list.sort((a,b)=>sort==="az"?a.name.localeCompare(b.name,"pt-BR"):rank[sort](b)-rank[sort](a)||a.name.localeCompare(b.name,"pt-BR"));
 pageCount=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(page,pageCount);$("cards").innerHTML=list.slice((page-1)*pageSize,page*pageSize).map(card).join("");$("pagination").hidden=list.length<=pageSize;$("prevPage").disabled=page===1;$("nextPage").disabled=page===pageCount;$("pageStatus").textContent="Página "+page+" de "+pageCount;$("count").textContent=list.length===1?"1 jogo encontrado":list.length+" jogos encontrados";
 $("empty").hidden=list.length!==0;$("favOnly").setAttribute("aria-pressed",String(onlyFav));$("favOnly").textContent=(onlyFav?"♥":"♡")+" Meus favoritos";
 renderCompare();
}
function renderCompare(){
 const list=games.filter(g=>selected.has(g.id));$("comparacao").hidden=!list.length;$("compareJump").hidden=!list.length;$("compareJump").textContent="Comparar selecionados ("+list.length+"/3)";
 if(!list.length){$("compareTable").innerHTML="";return}
 const rows=[["Índice 360X",overall],["Adequação ao perfil",neuro],...labels.map((l,i)=>[l,g=>g.scores[i]]),["Plataforma",g=>platformName[g.platform]],["Modo",g=>modeName[g.mode]],["Mensagem ética",g=>g.theme],["Alerta",g=>g.warn],["Dica",g=>g.tip]];
 $("compareTable").innerHTML=`<table><caption style="text-align:left;padding:12px;color:var(--muted)">${list.length} de 3 selecionados. Pontuações editoriais.</caption><thead><tr><th scope="col">Critério</th>${list.map(g=>`<th scope="col">${esc(g.name)}</th>`).join("")}</tr></thead><tbody>${rows.map(([l,f])=>`<tr><th scope="row">${esc(l)}</th>${list.map(g=>`<td>${esc(f(g))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function chooseProfile(key){profile=key;page=1;save("ng360x-profile",key);document.querySelectorAll("[data-profile]").forEach(b=>{const active=b.dataset.profile===key;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});$("profileNote").textContent=profiles[key].note;render()}
function showDetail(g){$("detailGenre").textContent=g.genre+" · "+platformName[g.platform]+" · "+g.year+" · "+modeName[g.mode];$("detailTitle").textContent=g.name;
 const sections=[["Jogabilidade",g.play],["Crítica e carga cognitiva",g.crit],["Índole, honra e humanidade",g.ethic],["Perfil individual",g.good],["Atenção a estímulos e temas",g.warn],["Sugestão prática",g.tip]];
 $("detailBody").innerHTML=`<div class="detail-scores"><div class="scoreline"><div><strong>${overall(g)}<small> /100</small></strong><br><span>Índice 360X · estimativa editorial</span></div><span>Perfil: ${neuro(g)} / 100</span></div><div class="bars" style="margin-top:16px">${labels.map((l,i)=>bar(l,g.scores[i],i>=5?"ethic":i>0?"neuro":"")).join("")}</div></div>${sections.map(([h,p])=>`<section class="detail-section"><h3>${esc(h)}</h3><p>${esc(p)}</p></section>`).join("")}<p class="notice">Avaliação crítica interpretativa, não testada clinicamente. Confirme recursos, idioma e classificação indicativa na edição que pretende jogar. A fonte de catálogo é geral quando não houve verificação individual.</p><a class="outline" href="${esc(g.url)}" target="_blank" rel="noopener">${g.sourceType==="individual"?"Consultar fonte oficial do jogo":"Consultar catálogo oficial da plataforma"}</a>`;
 $("detail").showModal();$("closeDetail").focus();}
function applyContrast(){document.body.classList.toggle("high-contrast",contrast);$("contrast").setAttribute("aria-pressed",String(contrast));$("contrast").textContent=contrast?"◐ Contraste ativo":"◐ Alto contraste";save("ng360x-contrast",contrast)}
document.querySelectorAll("[data-platform]").forEach(b=>b.addEventListener("click",()=>choosePlatform(b.dataset.platform)));
function choosePlatform(value){platform=value;page=1;document.querySelectorAll("[data-platform]").forEach(b=>{const active=b.dataset.platform===value;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});render()}
function turnPage(delta){page=Math.max(1,Math.min(pageCount,page+delta));render();$("catalogo").scrollIntoView({block:"start"})}
$("prevPage").addEventListener("click",()=>turnPage(-1));$("nextPage").addEventListener("click",()=>turnPage(1));
document.querySelectorAll("[data-profile]").forEach(b=>b.addEventListener("click",()=>chooseProfile(b.dataset.profile)));
for(const genre of [...new Set(games.map(g=>g.genre))].sort((a,b)=>a.localeCompare(b,"pt-BR"))){const op=document.createElement("option");op.value=genre;op.textContent=genre;$("genre").append(op)}
$("search").addEventListener("input",()=>{page=1;render()});["genre","mode","sort"].forEach(id=>$(id).addEventListener("change",()=>{page=1;render()}));
$("contrast").addEventListener("click",()=>{contrast=!contrast;applyContrast()});
$("favOnly").addEventListener("click",()=>{onlyFav=!onlyFav;page=1;render()});
$("reset").addEventListener("click",()=>{$("search").value="";$("genre").value="";$("mode").value="";$("sort").value="overall";onlyFav=false;selected.clear();choosePlatform("");chooseProfile("geral")});
$("clearCompare").addEventListener("click",()=>{selected.clear();render();$("catalogo").scrollIntoView()});
$("cards").addEventListener("click",e=>{
 const d=e.target.closest("[data-detail]"),f=e.target.closest("[data-fav]");
 if(d){showDetail(games.find(g=>g.id===Number(d.dataset.detail)));return}
 if(f){const id=Number(f.dataset.fav);favs.has(id)?favs.delete(id):favs.add(id);save("ng360x-fav",[...favs]);render();$("cards").querySelector(`[data-fav="${id}"]`)?.focus()}
});
$("cards").addEventListener("change",e=>{if(!e.target.matches("[data-compare]"))return;const id=Number(e.target.dataset.compare);if(e.target.checked&&selected.size<3)selected.add(id);else selected.delete(id);render();$("cards").querySelector(`[data-compare="${id}"]`)?.focus()});
$("closeDetail").addEventListener("click",()=>$("detail").close());
$("detail").addEventListener("click",e=>{if(e.target===$("detail")){const r=$("detail").getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$("detail").close()}});
applyContrast();chooseProfile(profile);

// Links do índice de busca: ID estável, sem dados pessoais.
const directGameId=Number(new URLSearchParams(location.search).get("jogo"));
if(Number.isInteger(directGameId)&&directGameId>0){const game=games.find(g=>g.id===directGameId);if(game)showDetail(game)}
