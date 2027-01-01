(() => {
  'use strict';
  const M=window.ConselhoRMV, $=id=>document.getElementById(id);
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const opt=(key,name)=>`<option value="${esc(key)}">${esc(name)}</option>`;
  const link=(path,name)=>`<a href="${path.startsWith('egide/')?'../../':'../'}${esc(path)}">${esc(name)}</a>`;
  const interno=(id,name)=>`<a href="#${esc(id)}">${esc(name)}</a>`;
  const botao=(id,name)=>`<button type="button" id="${id}">${name}</button>`;
  const item=(nome,t)=>t ? `<dt>${nome}</dt><dd>${esc(t)}</dd>` : '';
  let index,items,atual,lente,ultimo='p-32',num=20,achados=[],consulta='';
  const etiqueta=p=>p.n ? (p.volume ? 'Nº '+p.n+' · Códice '+M.romano[p.volume] : 'Example '+p.n) :
    p.grupo==='Oficinas' ? 'Workshop · Códice '+M.romano[p.volume] : p.grupo;

  function baixar(texto,nome) {
    const url=URL.createObjectURL(new Blob([texto],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.download=nome; a.href=url; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  function seguinte() {
    const i=achados.indexOf(atual), span=$('seguinte');
    if(span)span.innerHTML=i>=0 && achados[i+1] ? interno(achados[i+1].id,'Next on the list →') : '';
  }

  function listar(reiniciar=true) {
    if(reiniciar) {
      num=20; $('lista').scrollTop=0;
      const g=$('grupo').value, v=Number($('volume').value), f=Number($('frente').value);
      $('filtros').hidden=g!=='Paradoxos';
      const soCaso=/^#\d+$/.test($('q').value.trim());
      const q=M.norm($('q').value).replace(/^#/,''), palavras=q.split(/\s+/);
      achados=items.filter(({p,texto})=>{
        if (soCaso && !p.n) return false;
        if (g && p.grupo!==g) return false;
        if (g==='Paradoxos' && ((v && p.volume!==v)||(f && p.frente!==f))) return false;
        if (/^\d+$/.test(q)) return p.n===Number(q) || (!p.n && p.id.endsWith('-'+Number(q)));
        return palavras.every(k=>texto.includes(k));
      }).map(x=>x.p);
    }
    seguinte();
    const lista=achados.slice(0,num);
    $('contador').textContent=achados.length ? 'Showing '+lista.length+' of '+achados.length : 'No agents found. Clear the filters or try another word.';
    $('lista').innerHTML=lista.map(p=>`<a href="#${p.id}" ${atual?.id===p.id?'aria-current="true"':''}><small>${esc(etiqueta(p))}</small>${esc(p.nome)}</a>`).join('');
    $('mais').hidden=lista.length===achados.length;
  }

  function cozinha() {
    return `<section class="campo rodada" aria-labelledby="rodada-titulo">
      <p class="rubrica">Round 32 × 82 · Fictional simulation</p>
      <h3 id="rodada-titulo">More meals in total, less access in each region?</h3>
      <p>A kitchen opened a second pickup point. See how many requests became meals delivered the same day in two weeks of equal length.</p>
      <table><caption>Meals received per request</caption>
        <thead><tr><th scope="col">Distance</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
        <tbody><tr><th scope="row">Near</th><td>9/10 <b>90%</b></td><td>72/90 <b>80%</b></td></tr>
        <tr><th scope="row">Far</th><td>36/90 <b>40%</b></td><td>3/10 <b>30%</b></td></tr>
        <tr><th scope="row">Total</th><td>45/100 <b>45%</b></td><td>75/100 <b>75%</b></td></tr></tbody>
      </table>
      <p>The share of nearby requests went from 10% to 90%. What happens if both weeks have the same composition?</p>
      <label for="peso">Percentage of nearby requests in both weeks</label>
      <input id="peso" type="range" min="0" max="100" step="10" value="50">
      <p id="mistura"></p>
      <div class="barras" aria-hidden="true"><b>A</b><span><i id="barra-a"></i></span><b id="taxa-a"></b>
        <b>B</b><span><i id="barra-b"></i></span><b id="taxa-b"></b></div>
      <output id="balanco" for="peso"></output>
      <p>In each region, the rate fell 10 percentage points. With any fixed proportion, the drop shows. This reversal is ${interno('p-82','Simpson\'s paradox')}. The cause remains open.</p>
      <p><b>Team decision · pause the change.</b> Among B's 100 requests, one was refused for lack of a name. The coordinators would keep the usual distribution, give the person back their turn and offer pickup with an anonymous code.</p>
      <p>Before repeating, investigate the drop from 90 to 10 distant requests. Check the opening hours, the food supply and the portions. Include refusals in the total and change only one condition at a time.</p>
      <p class="aux">Readings from the kingdom · ${link('constituicao-arcana/#art-21','Act 96, art. 21')} · ${interno('oficina-5','Food Bridge')} · ${interno('p-32+sec-manifesto','Hear the Guardian of Choice')}</p>
    </section>`;
  }

  function ligarCozinha(){
    const peso=$('peso');
    function atualizar(){
      const n=Number(peso.value), [a,b]=M.padronizar(n);
      const legenda=`${n}% near and ${100-n}% longe`;
      $('mistura').textContent=legenda;
      peso.setAttribute('aria-valuetext',legenda);
      $('barra-a').style.width=$('taxa-a').textContent=a+'%';
      $('barra-b').style.width=$('taxa-b').textContent=b+'%';
      $('balanco').textContent=`Fixed composition · ${a}% → ${b}% (a drop of ${a-b} percentage points).`;
    }
    $('ver-rodada').onclick=()=>{
      peso.focus({preventScroll:true});
      $('rodada-titulo').scrollIntoView({block:'start'});
    };
    peso.oninput=atualizar;
    atualizar();
  }

  function medicao(p) {
    const par=(titulo,n)=>`<fieldset><legend>${titulo}</legend>
      <label for="n${n}">Counted part</label><input type="text" inputmode="numeric" autocomplete="off" maxlength="9" id="n${n}" required>
      <label for="t${n}">Total</label><input type="text" inputmode="numeric" autocomplete="off" maxlength="9" id="t${n}" required></fieldset>`;
    return `<form class="campo" id="comparar" novalidate>
      <h3>Test the hypothesis</h3>
      <p>Compare two groups or periods with the same definition. Use only anonymous or fictional counts.</p>
      <dl>${item('Counted part',p.numerador)}${item('Total',p.denominador)}</dl>
      <p>Proposed direction · <b>${p.sentido==='subir'?'increase':'reduce'} the proportion</b>.</p>
      <div class="pares">${par('A · Reference',1)}${par('B · Test',2)}</div>
      <label for="equivalentes">Are the two groups or periods comparable?</label>
      <select id="equivalentes">${opt('incerto','Not sure yet')+opt('sim','Yes, I checked')+opt('nao','No')}</select>
      <label for="pausa">Has the pause criterion been met?</label><p>${esc(p.limite)}</p>
      <select id="pausa">${opt('incerto','Not checked yet')+opt('pausa','Yes, stop')+opt('ok','No, I checked')}</select>
      <div class="botoes"><button type="submit" class="primario">Compare</button>${botao('exemplo','Fictional example')}<button type="reset">Clear values</button></div>
      <output id="leitura" aria-live="polite"></output>
      <p class="aux">The values stay on this screen until you switch cards or reload. Choose Compare before copying or downloading the analysis to include the result.</p>
    </form>`;
  }

  function ligarFormulario(p) {
    const form=$('comparar'), out=$('leitura');
    let exemplo=false;
    function limpar(e){
      consulta='';out.textContent='';
      if(!e || e.type==='reset' || e.target.tagName==='INPUT')$('ver-exemplo').hidden=e?.target?.tagName==='INPUT';
      if(e?.target?.tagName!=='SELECT')exemplo=false;
      $('texto').hidden=true;$('texto').value='';$('aviso').textContent='';
    }
    const campos=['n1','t1','n2','t2'];
    function calcular(){
      const v=campos.map(id=>$(id).value);
      try {
        const r=M.comparar(p,v,$('pausa').value,$('equivalentes').value);
        const rotulo=exemplo?'Fictional example':'Typed-in data, not independently verified';
        const detalhes={32:' In B, a request was refused for lack of a name. The share of nearby requests also changed. ',83:' In B, a request disappeared. '};
        const detalhe=exemplo && $('pausa').value==='pausa' ? (detalhes[p.n]||' ') : ' ';
        const resultado=rotulo+' · '+r.resumo+detalhe+r.decisao+'. '+r.explicacao;
        out.textContent=resultado;
        consulta=`\n\n${resultado}\nA = ${v[0]} / ${v[1]}\nB = ${v[2]} / ${v[3]}\nComparable — ${$('equivalentes').selectedOptions[0].text}\nLimit reached — ${$('pausa').selectedOptions[0].text}`;
      } catch(e){consulta='';out.textContent=e.message;}
    }
    form.oninput=limpar;form.onreset=limpar;
    form.onsubmit=e=>{e.preventDefault();calcular();};
    $('exemplo').onclick=()=>{
      limpar();
      const v=M.exemplo(p);
      campos.forEach((k,i)=>$(k).value=v[i]);
      $('equivalentes').value=p.n===32?'nao':'sim';
      $('pausa').value=[32,83].includes(p.n)?'pausa':[82,84].includes(p.n)?'ok':'incerto';
      exemplo=true;calcular();
    };
  }

  function relacoes(p) {
    const equipe=M.equipe(index,p,lente), revisores=p.rede.equipe.map(k=>index.get('rede-'+k));
    const auxiliares=equipe.filter(a=>a!==p && !revisores.includes(a));
    const rede=p.rede, vizinho=index.get('p-'+rede.conexao);
    return `<h3>Counterpoint from the Restoration Network</h3>
      ${p.volume?`<p>${esc(rede.revisao)}</p>`:''}
      <p>${link('paradoxos/equilibrio/#p'+p.n,'Open card '+p.n+' of the Network')} · ${interno(vizinho.id,'Cross with no. '+vizinho.n+' · '+vizinho.nome)}</p>
      <details open><summary>Contributions to this case</summary>
        <dl>${auxiliares.map(a=>`<dt>${interno(a.id,a.nome)}</dt><dd>${esc(a.grupo==='Oficinas'?a.critica:(a.pergunta||a.base))}</dd>`).join('')}</dl>
      </details>
      <details><summary>Six Network reviewers</summary>
        <dl>${revisores.map(r=>`<dt>${interno(r.id,r.nome)}</dt><dd>${esc(r.pergunta)} ${esc(r.entrega)}</dd>`).join('')}</dl>
      </details>`;
  }

  function apresentar(p) {
    const base=p.n&&p.volume ? `${p.n===32||p.n===48?'Plate':'Volume'} ${M.romano[p.volume]} · PDF, p. ${p.pagina} ↗` : 'Open the source ↗';
    const equipe=p.n?M.equipe(index,p,lente):[];
    const extra=lente && index.get(lente);
    const volta=index.get(ultimo);
    return `<p class="rubrica">${esc(etiqueta(p))} · ${p.n?'Proposed trial':'Work script'}</p>
      <h2 id="titulo">${esc(p.nome)}</h2>
      ${p.rede&&p.rede.titulo!==p.nome?`<p class="aux">Title in the Network · ${esc(p.rede.titulo)}</p>`:''}
      <p class="fonte">${link(p.fonte,base)}${p.n?' · '+interno('frente-'+p.frente,index.get('frente-'+p.frente).nome):''}</p>
      ${p.sentido?'<div class="acoes"><button type="button" id="ir-teste">Go to the test</button><button type="button" id="ver-exemplo">Simulate an example</button></div>':''}
      <p>${esc(p.tensao||p.missao||p.base||p.pergunta)}</p>
      ${p.n===32?'<button type="button" id="ver-rodada">Explore the two regions ↓</button>':''}
      ${p.ponte?`<h3>What the kingdom suggests</h3><p>${esc(p.ponte)} ${p.ato?link('atos/#ato-'+p.ato,'Read Act '+p.ato):link(p.secao,'See in the kingdom')}</p>`:''}
      <section class="ensaio">
        ${p.hipotese?`<h3>Hypothesis</h3><p>${esc(p.hipotese)}</p>`:''}
        ${p.missao?`<h3>Question</h3><p>${esc(p.pergunta)}</p>`:''}
        <h3>${p.base?'Reading task':'How to test'}</h3>
        ${p.passos ? `<p>${esc(p.responsavel)}</p><ol>${p.passos.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>` : `<p>${esc(p.acao)}</p>`}
      </section>
      <dl>${item(p.entrega?'Expected deliverable':'Indicator',p.indicador)}${item('Alternative explanation',p.critica)}${item('Effect to watch',p.contrapeso)}${item('When to stop or review',p.limite)}</dl>
      ${p.n && extra?`<section class="campo"><h3>Agent added · ${esc(extra.nome)}</h3><p>${esc(extra.base||extra.missao||extra.pergunta||extra.critica)}</p><p>${esc(extra.acao||extra.hipotese)}</p>${interno(p.id,'Remove from the team')}</section>`:''}
      ${p.n===32?cozinha():''}
      ${p.n?relacoes(p):`<label for="escolher">Cross this agent with a case</label>
      <select id="escolher">${[...index.values()].filter(x=>x.n).map(a=>opt(a.id,a.n+' · '+a.nome)).join('')}</select>
      <div class="botoes">${botao('juntar','Add to the case')+interno(volta.id,'Back to no. '+volta.n)}</div>`}
      ${p.sentido?medicao(p):''}
      <section><h3>Take the work forward</h3>
      <p class="aux">${p.n?'Script with '+equipe.length+' profiles. ':''}The instructions can be used with a human team or in an AI session. The TOML profile contains only the case instructions, without your counts.</p>
      <div class="botoes">${botao('copiar','Copy script')+botao('baixar','Download analysis')+botao('perfil','Profile for Codex')+botao('imprimir','Print')}</div>
      <p id="aviso" class="aviso" role="status"></p>
      <textarea id="texto" hidden aria-label="Script to copy" readonly rows="9"></textarea></section>
      <nav class="trilhas"><a href="#catalogo">↑ Choose another agent</a><span id="seguinte"></span></nav>`;
  }

  function abrir(hash,ir=true) {
    if(['metodo','catalogo','mesa'].includes(hash)) {
      $('carga').hidden=true;
      if($('mesa').hidden)abrir('p-32',false);
      return;
    }
    const [key,adicional,...resto]=(hash||'p-32').split('+');
    const p=index.get(key), apoio=index.get(adicional);
    if(!p || resto.length || (adicional!==undefined && (!p.n || !apoio || apoio.n))) {
      $('carga').hidden=false;
      $('carga').textContent='Agent not found. Choose a profile from the list.';
      $('mesa').hidden=true;
      $('mesa').replaceChildren();
      atual=null;consulta='';listar(false);
      if(ir)$('carga').scrollIntoView();
      return;
    }
    $('carga').hidden=true;
    const novo=adicional||null;
    if(!achados.includes(p)){
      $('grupo').value=p.grupo;
      for(const k of ['q','volume','frente'])$(k).value='';
      listar();
    }
    if(ir && achados.indexOf(p)>num && !$('grupo').value && !$('q').value.trim()) {
      $('grupo').value=p.grupo;listar();
    }
    const pos=achados.indexOf(p);
    if(pos>=num) {num=pos+1;listar(false);}
    if(atual===p && lente===novo && !$('mesa').hidden){
      if(ir){$('mesa').focus({preventScroll:true});$('mesa').scrollIntoView({block:'start'});}
      return;
    }
    $('mesa').hidden=false;
    atual=p; lente=novo;
    if (p.n) ultimo=p.id;
    consulta='';
    const mesa = $('mesa');
    mesa.innerHTML = apresentar(p);
    const cena = $('cena-caso-' + p.n);
    if (cena) {
      const ensaio = mesa.querySelector('.ensaio');
      ensaio.before(cena.content.cloneNode(true));
    }
    seguinte();
    $('lista').querySelectorAll('a').forEach(a=>{
      if (a.hash==='#'+p.id) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    if ($('escolher')) {
      $('escolher').value=ultimo;
      $('juntar').onclick=()=>location.hash=$('escolher').value+'+'+p.id;
    }
    if(p.n===32)ligarCozinha();
    if(p.sentido) {
      ligarFormulario(p);
      $('ir-teste').onclick=()=>{
        $('n1').focus({preventScroll:true});
        $('comparar').scrollIntoView({block:'start'});
      };
      $('ver-exemplo').onclick=()=>{
        $('exemplo').click();
        $('exemplo').focus({preventScroll:true});
        $('leitura').scrollIntoView({block:'center'});
      };
    }
    const roteiro=()=>M.instrucao(index,p,lente)+consulta;
    $('copiar').onclick=async()=>{
      const text=roteiro(),caixa=$('texto'),alerta=$('aviso');
      try {await navigator.clipboard.writeText(text);alerta.textContent='Script copied.';}
      catch {caixa.hidden=false;caixa.value=text;caixa.select();alerta.textContent='Select the text and copy it with your browser.';}
    };
    $('baixar').onclick=()=>baixar(roteiro()+'\n','realmetaverso-'+p.id+'.txt');
    $('perfil').onclick=()=>baixar(M.toml(index,p,lente),'rmv_'+p.id.replaceAll('-','_')+'.toml');
    $('imprimir').onclick=()=>window.print();
    if (ir) { $('mesa').focus({preventScroll:true});$('mesa').scrollIntoView({block:'start'}); }
  }

  async function inicio() {
    const dados=Object.fromEntries(await Promise.all(M.arquivos.map(async k=>{
      const r=await fetch('../../agentes/dados/'+k+'.json');
      if(!r.ok) throw Error('Could not open '+k);
      return [k,await r.json()];
    })));
    index=M.montar(dados,window.REDE_360X);
    items=[...index.values()].map(p=>({p,texto:M.norm([p.id,p.nome,p.grupo,p.base,p.tensao,p.ponte,p.missao,p.pergunta,p.hipotese,p.rede?.titulo].join(' '))}));
    const grupos=[...new Set(items.map(x=>x.p.grupo))];
    $('grupo').innerHTML=opt('','All families · '+items.length)+grupos.map(g=>opt(g,({"Paradoxos": "Paradoxes", "Contraprovas": "Counterproofs", "Oficinas": "Workshops", "Frentes da Arca": "Ark fronts", "Seções": "Sections", "Rede de Restauração": "Restoration Network", "Atos": "Acts", "Códice": "Codex", "Livros": "Books", "Magia Branca": "White Magic", "Tribunal": "Tribunal", "Incisos": "Clauses", "Eixos": "Axes", "Axiomas": "Axioms", "Juízo": "Judgement", "Legislação": "Legislation", "Autoria": "Authorship", "Carta Arcana": "Arcane Card", "Eras": "Eras", "Casas": "Houses", "Debates": "Debates", "Revisão": "Review", "Glossário": "Glossary", "Ofícios": "Crafts", "Guildas": "Guilds", "Módulos": "Modules", "Temas": "Themes", "Provas": "Proofs", "Mundos": "Worlds", "Essências": "Essences", "Extra": "Extra"}[g]||g)+' · '+items.filter(x=>x.p.grupo===g).length)).join('');
    $('grupo').value='';
    $('volume').innerHTML=opt('','All volumes')+dados.oficinas.map(o=>opt(o.volume,M.romano[o.volume]+' · '+o.titulo)).join('');
    $('frente').innerHTML=opt('','All fronts')+dados.frentes.map((f,i)=>opt(i+1,f.nome)).join('');
    $('resumo').textContent=items.length+' profiles available, including '+dados.egide.length+' ÉGIDE 360X profiles in Portuguese. Other groups include '+dados.paradoxos.length+' paradoxes from the books, '+dados.contraprovas.length+' counter-checks, '+dados.oficinas.length+' workshops, '+dados.secoes.length+' sections, '+dados.frentes.length+' Ark fronts, '+window.REDE_360X.agentes.length+' Network reviewers and '+dados.ideias.length+' reading agents.';
    $('painel').hidden=true;
    $('grupo').onchange=()=>listar();
    $('frente').onchange=$('volume').onchange=()=>listar();
    $('q').oninput=()=>{
      if(/^#\d+$/.test($('q').value.trim())) {
        for(const k of ['grupo','volume','frente'])$(k).value='';
      }
      listar();
    };
    $('limpar').onclick=()=>{for(const k of ['grupo','q','volume','frente'])$(k).value='';listar();$('q').focus();};
    $('mais').onclick=()=>{const anterior=num;num+=30;listar(false);$('lista').children[anterior]?.focus();};
    $('painel').hidden=false; $('carga').hidden=true;
    const hash=location.hash.slice(1);
    const selecionado=index.get(hash.split('+')[0]);
    if(selecionado)$('grupo').value=selecionado.grupo;
    listar();
    const ancora=['metodo','catalogo','mesa'].includes(hash);
    abrir(ancora?'p-32':hash,Boolean(hash&&!ancora));
    if(ancora)$(hash).scrollIntoView();
    window.addEventListener('hashchange',()=>abrir(location.hash.slice(1)));
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#"]');
      if(a && a.hash===location.hash && index.has(a.hash.slice(1).split('+')[0])) {
        e.preventDefault();$('mesa').focus();$('mesa').scrollIntoView();
      }
    });
  }
  inicio().catch(e=>{
    $('carga').hidden=false;
    $('carga').textContent='Could not open the catalog. Check your connection and reload the page. The readings are still available in Paradoxes.';
    console.error(e);
  });
})();
