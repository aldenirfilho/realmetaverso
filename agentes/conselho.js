(() => {
  'use strict';
  const M=window.ConselhoRMV, $=id=>document.getElementById(id);
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const opt=(key,name)=>`<option value="${esc(key)}">${esc(name)}</option>`;
  const link=(path,name)=>`<a href="../${esc(path)}">${esc(name)}</a>`;
  const interno=(id,name)=>`<a href="#${esc(id)}">${esc(name)}</a>`;
  const botao=(id,name)=>`<button type="button" id="${id}">${name}</button>`;
  const item=(nome,t)=>t ? `<dt>${nome}</dt><dd>${esc(t)}</dd>` : '';
  let index,items,atual,lente,ultimo='p-32',num=20,achados=[],consulta='';
  const etiqueta=p=>p.n ? (p.volume ? 'Nº '+p.n+' · Códice '+M.romano[p.volume] : 'Exemplo '+p.n) :
    p.grupo==='Oficinas' ? 'Oficina · Códice '+M.romano[p.volume] : p.grupo;

  function baixar(texto,nome) {
    const url=URL.createObjectURL(new Blob([texto],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.download=nome; a.href=url; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  function seguinte() {
    const i=achados.indexOf(atual), span=$('seguinte');
    if(span)span.innerHTML=i>=0 && achados[i+1] ? interno(achados[i+1].id,'Próximo da lista →') : '';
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
    $('contador').textContent=achados.length ? 'Mostrando '+lista.length+' de '+achados.length : 'Nenhum agente encontrado. Limpe os filtros ou tente outra palavra.';
    $('lista').innerHTML=lista.map(p=>`<a href="#${p.id}" ${atual?.id===p.id?'aria-current="true"':''}><small>${esc(etiqueta(p))}</small>${esc(p.nome)}</a>`).join('');
    $('mais').hidden=lista.length===achados.length;
  }

  function cozinha() {
    return `<section class="campo rodada" aria-labelledby="rodada-titulo">
      <p class="rubrica">Rodada 32 × 82 · Simulação fictícia</p>
      <h3 id="rodada-titulo">Mais refeições no total, menos acesso em cada região?</h3>
      <p>Uma cozinha abriu um segundo ponto de retirada. Veja quantos pedidos viraram refeições entregues no mesmo dia em duas semanas de igual duração.</p>
      <table><caption>Refeições recebidas por pedidos</caption>
        <thead><tr><th scope="col">Distância</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
        <tbody><tr><th scope="row">Perto</th><td>9/10 <b>90%</b></td><td>72/90 <b>80%</b></td></tr>
        <tr><th scope="row">Longe</th><td>36/90 <b>40%</b></td><td>3/10 <b>30%</b></td></tr>
        <tr><th scope="row">Total</th><td>45/100 <b>45%</b></td><td>75/100 <b>75%</b></td></tr></tbody>
      </table>
      <p>A parcela de pedidos próximos passou de 10% para 90%. O que acontece se as duas semanas tiverem a mesma composição?</p>
      <label for="peso">Percentual de pedidos próximos em ambas as semanas</label>
      <input id="peso" type="range" min="0" max="100" step="10" value="50">
      <p id="mistura"></p>
      <div class="barras" aria-hidden="true"><b>A</b><span><i id="barra-a"></i></span><b id="taxa-a"></b>
        <b>B</b><span><i id="barra-b"></i></span><b id="taxa-b"></b></div>
      <output id="balanco" for="peso"></output>
      <p>Em cada região, a taxa caiu 10 pontos percentuais. Com qualquer proporção fixa, a queda aparece. Essa inversão é o ${interno('p-82','paradoxo de Simpson')}. A causa continua em aberto.</p>
      <p><b>Decisão da equipe · pausar a mudança.</b> Entre os 100 pedidos de B, um foi recusado por falta de nome. A coordenação manteria a distribuição habitual, devolveria a vez à pessoa e ofereceria retirada por senha anônima.</p>
      <p>Antes de repetir, investigue a queda de 90 para 10 pedidos distantes. Confira os horários, a oferta de alimentos e as porções. Inclua as recusas no total e altere só uma condição por vez.</p>
      <p class="aux">Leituras do reino · ${link('constituicao-arcana/#art-21','Ato 96, art. 21')} · ${interno('oficina-5','Ponte dos Alimentos')} · ${interno('p-32+sec-manifesto','Ouvir o Guardião da Escolha')}</p>
    </section>`;
  }

  function ligarCozinha(){
    const peso=$('peso');
    function atualizar(){
      const n=Number(peso.value), [a,b]=M.padronizar(n);
      const legenda=`${n}% perto e ${100-n}% longe`;
      $('mistura').textContent=legenda;
      peso.setAttribute('aria-valuetext',legenda);
      $('barra-a').style.width=$('taxa-a').textContent=a+'%';
      $('barra-b').style.width=$('taxa-b').textContent=b+'%';
      $('balanco').textContent=`Composição fixa · ${a}% → ${b}% (queda de ${a-b} pontos percentuais).`;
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
      <label for="n${n}">Parte contada</label><input type="text" inputmode="numeric" autocomplete="off" maxlength="9" id="n${n}" required>
      <label for="t${n}">Total</label><input type="text" inputmode="numeric" autocomplete="off" maxlength="9" id="t${n}" required></fieldset>`;
    return `<form class="campo" id="comparar" novalidate>
      <h3>Testar a hipótese</h3>
      <p>Compare dois grupos ou períodos com a mesma definição. Use apenas contagens anônimas ou fictícias.</p>
      <dl>${item('Parte contada',p.numerador)}${item('Total',p.denominador)}</dl>
      <p>Direção proposta · <b>${p.sentido==='subir'?'aumentar':'reduzir'} a proporção</b>.</p>
      <div class="pares">${par('A · Referência',1)}${par('B · Teste',2)}</div>
      <label for="equivalentes">Os dois grupos ou períodos são comparáveis?</label>
      <select id="equivalentes">${opt('incerto','Ainda não sei')+opt('sim','Sim, conferi')+opt('nao','Não')}</select>
      <label for="pausa">O critério de pausa foi atingido?</label><p>${esc(p.limite)}</p>
      <select id="pausa">${opt('incerto','Ainda não verifiquei')+opt('pausa','Sim, parar')+opt('ok','Não, conferi')}</select>
      <div class="botoes"><button type="submit" class="primario">Comparar</button>${botao('exemplo','Exemplo fictício')}<button type="reset">Limpar valores</button></div>
      <output id="leitura" aria-live="polite"></output>
      <p class="aux">Os valores ficam nesta tela até você trocar de ficha ou recarregar. Escolha Comparar antes de copiar ou baixar a análise para incluir o resultado.</p>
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
        const rotulo=exemplo?'Exemplo fictício':'Dados digitados, sem verificação independente';
        const detalhes={32:' Em B, recusaram um pedido por falta de nome. A participação dos pedidos próximos também mudou. ',83:' Em B, um pedido desapareceu. '};
        const detalhe=exemplo && $('pausa').value==='pausa' ? (detalhes[p.n]||' ') : ' ';
        const resultado=rotulo+' · '+r.resumo+detalhe+r.decisao+'. '+r.explicacao;
        out.textContent=resultado;
        consulta=`\n\n${resultado}\nA = ${v[0]} / ${v[1]}\nB = ${v[2]} / ${v[3]}\nComparáveis — ${$('equivalentes').selectedOptions[0].text}\nLimite atingido — ${$('pausa').selectedOptions[0].text}`;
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
    return `<h3>Contraponto da Rede de Restauração</h3>
      ${p.volume?`<p>${esc(rede.revisao)}</p>`:''}
      <p>${link('paradoxos/equilibrio/#p'+p.n,'Abrir a ficha '+p.n+' da Rede')} · ${interno(vizinho.id,'Cruzar com o nº '+vizinho.n+' · '+vizinho.nome)}</p>
      <details open><summary>Contribuições para este caso</summary>
        <dl>${auxiliares.map(a=>`<dt>${interno(a.id,a.nome)}</dt><dd>${esc(a.grupo==='Oficinas'?a.critica:(a.pergunta||a.base))}</dd>`).join('')}</dl>
      </details>
      <details><summary>Seis revisores da Rede</summary>
        <dl>${revisores.map(r=>`<dt>${interno(r.id,r.nome)}</dt><dd>${esc(r.pergunta)} ${esc(r.entrega)}</dd>`).join('')}</dl>
      </details>`;
  }

  function apresentar(p) {
    const base=p.n&&p.volume ? `${p.n===32||p.n===48?'Tábua':'Volume'} ${M.romano[p.volume]} · PDF, p. ${p.pagina} ↗` : 'Abrir a fonte ↗';
    const equipe=p.n?M.equipe(index,p,lente):[];
    const extra=lente && index.get(lente);
    const volta=index.get(ultimo);
    return `<p class="rubrica">${esc(etiqueta(p))} · ${p.n?'Ensaio proposto':'Roteiro de trabalho'}</p>
      <h2 id="titulo">${esc(p.nome)}</h2>
      ${p.rede&&p.rede.titulo!==p.nome?`<p class="aux">Título na Rede · ${esc(p.rede.titulo)}</p>`:''}
      <p class="fonte">${link(p.fonte,base)}${p.n?' · '+interno('frente-'+p.frente,index.get('frente-'+p.frente).nome):''}</p>
      ${p.sentido?'<div class="acoes"><button type="button" id="ir-teste">Ir ao teste</button><button type="button" id="ver-exemplo">Simular um exemplo</button></div>':''}
      <p>${esc(p.tensao||p.missao||p.base||p.pergunta)}</p>
      ${p.n===32?'<button type="button" id="ver-rodada">Explorar as duas regiões ↓</button>':''}
      ${p.ponte?`<h3>O que o reino sugere</h3><p>${esc(p.ponte)} ${p.ato?link('atos/#ato-'+p.ato,'Ler o Ato '+p.ato):link(p.secao,'Ver no reino')}</p>`:''}
      <section class="ensaio">
        ${p.hipotese?`<h3>Hipótese</h3><p>${esc(p.hipotese)}</p>`:''}
        ${p.missao?`<h3>Pergunta</h3><p>${esc(p.pergunta)}</p>`:''}
        <h3>${p.base?'Tarefa de leitura':'Como testar'}</h3>
        ${p.passos ? `<p>${esc(p.responsavel)}</p><ol>${p.passos.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>` : `<p>${esc(p.acao)}</p>`}
      </section>
      <dl>${item(p.entrega?'Entrega esperada':'Indicador',p.indicador)}${item('Explicação alternativa',p.critica)}${item('Efeito a vigiar',p.contrapeso)}${item('Quando parar ou rever',p.limite)}</dl>
      ${p.n && extra?`<section class="campo"><h3>Agente adicionado · ${esc(extra.nome)}</h3><p>${esc(extra.base||extra.missao||extra.pergunta||extra.critica)}</p><p>${esc(extra.acao||extra.hipotese)}</p>${interno(p.id,'Retirar da equipe')}</section>`:''}
      ${p.n===32?cozinha():''}
      ${p.n?relacoes(p):`<label for="escolher">Cruzar este agente com um caso</label>
      <select id="escolher">${[...index.values()].filter(x=>x.n).map(a=>opt(a.id,a.n+' · '+a.nome)).join('')}</select>
      <div class="botoes">${botao('juntar','Adicionar ao caso')+interno(volta.id,'Voltar ao nº '+volta.n)}</div>`}
      ${p.sentido?medicao(p):''}
      <section><h3>Levar o trabalho adiante</h3>
      <p class="aux">${p.n?'Roteiro com '+equipe.length+' perfis. ':''}As instruções podem ser usadas com uma equipe humana ou em uma sessão de IA. O perfil TOML contém apenas as instruções do caso, sem suas contagens.</p>
      <div class="botoes">${botao('copiar','Copiar roteiro')+botao('baixar','Baixar análise')+botao('perfil','Perfil para Codex')+botao('imprimir','Imprimir')}</div>
      <p id="aviso" class="aviso" role="status"></p>
      <textarea id="texto" hidden aria-label="Roteiro para copiar" readonly rows="9"></textarea></section>
      <nav class="trilhas"><a href="#catalogo">↑ Escolher outro agente</a><span id="seguinte"></span></nav>`;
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
      $('carga').textContent='Agente não encontrado. Escolha um perfil na lista.';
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
      try {await navigator.clipboard.writeText(text);alerta.textContent='Roteiro copiado.';}
      catch {caixa.hidden=false;caixa.value=text;caixa.select();alerta.textContent='Selecione o texto e copie pelo navegador.';}
    };
    $('baixar').onclick=()=>baixar(roteiro()+'\n','realmetaverso-'+p.id+'.txt');
    $('perfil').onclick=()=>baixar(M.toml(index,p,lente),'rmv_'+p.id.replaceAll('-','_')+'.toml');
    $('imprimir').onclick=()=>window.print();
    if (ir) { $('mesa').focus({preventScroll:true});$('mesa').scrollIntoView({block:'start'}); }
  }

  async function inicio() {
    const dados=Object.fromEntries(await Promise.all(M.arquivos.map(async k=>{
      const r=await fetch('dados/'+k+'.json');
      if(!r.ok) throw Error('Não foi possível abrir '+k);
      return [k,await r.json()];
    })));
    index=M.montar(dados,window.REDE_360X);
    items=[...index.values()].map(p=>({p,texto:M.norm([p.id,p.nome,p.grupo,p.base,p.tensao,p.ponte,p.missao,p.pergunta,p.hipotese,p.rede?.titulo].join(' '))}));
    const grupos=[...new Set(items.map(x=>x.p.grupo))];
    $('grupo').innerHTML=opt('','Todas as famílias · '+items.length)+grupos.map(g=>opt(g,g+' · '+items.filter(x=>x.p.grupo===g).length)).join('');
    $('grupo').value='';
    $('volume').innerHTML=opt('','Todos os volumes')+dados.oficinas.map(o=>opt(o.volume,M.romano[o.volume]+' · '+o.titulo)).join('');
    $('frente').innerHTML=opt('','Todas as frentes')+dados.frentes.map((f,i)=>opt(i+1,f.nome)).join('');
    $('resumo').textContent=items.length+' perfis disponíveis, incluindo '+dados.egide.length+' da ÉGIDE 360X. As demais famílias incluem '+dados.paradoxos.length+' paradoxos dos livros, '+dados.contraprovas.length+' contraprovas, '+dados.oficinas.length+' oficinas, '+dados.secoes.length+' seções, '+dados.frentes.length+' frentes da Arca, '+window.REDE_360X.agentes.length+' revisores da Rede e '+dados.ideias.length+' agentes de leitura.';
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
    $('carga').textContent='Não foi possível abrir o catálogo. Confira a conexão e recarregue a página. As leituras continuam disponíveis em Paradoxos.';
    console.error(e);
  });
})();
