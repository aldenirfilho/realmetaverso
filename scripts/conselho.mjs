// Executar com Node 22+. Não há chamadas a provedores de IA nem envio de dados.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';
import M from '../agentes/motor.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const ler=path=>readFileSync(join(root,path),'utf8');
const dados=Object.fromEntries(M.arquivos.map(k=>[k,JSON.parse(ler('agentes/dados/'+k+'.json'))]));
const rede=JSON.parse(ler('paradoxos/equilibrio/dados.js').replace(/^\s*window\.REDE_360X\s*=\s*/,'').replace(/;\s*$/,''));
const index=M.montar(dados,rede), rows=[...index.values()];
const args=process.argv.slice(2);
const flag=key=>args.includes(key);
const param=key=>{
  const v=args[args.indexOf(key)+1];
  if (!v || v.startsWith('--')) throw Error('Argumento necessário para '+key);
  return v;
};
const esc=s=>s.replaceAll('|','/').replaceAll('\n',' ');
const cache=new Map(), destinos=new Set();
const indice=JSON.parse(ler('busca/indice.json'));
const urls=new Set(indice.map(x=>x[1]));
const mapa=new Set([...ler('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
const local=path=>new URL(path,M.origem);
const chaves=new Set(rows.map(p=>p.id));
const perfis=rows.filter(p=>['Oficinas','Frentes da Arca','ÉGIDE 360X'].includes(p.grupo));
const nome=p=>'rmv_'+p.id.replaceAll('-','_')+'.toml';

function verificarDestino(path) {
  if (destinos.has(path)) return;
  const u=local(path);
  assert.ok(!/^[\/\\]|:|\.\.\//.test(path) && u.href.startsWith(M.origem),path);
  const site=u.href.split('#')[0];
  const file=decodeURIComponent(site.slice(M.origem.length))+(site.endsWith('/')?'index.html':'');
  if (file.endsWith('.pdf')) {
    const data=readFileSync(join(root,file));
    assert.equal(data.toString('ascii',0,5),'%PDF-',file);
    assert.match(u.hash,/^#page=[1-9]\d*$/);
  } else {
    assert.ok(mapa.has(site),'Fora do mapa: '+site);
    if(!cache.has(file))cache.set(file,ler(file));
    const source=cache.get(file), id=u.hash.slice(1);
    if(id && !source.includes('id="'+id+'"') && !source.includes("id='"+id+"'")){
      if(file==='codice/index.html'){
        const [sec,anchor]=id.split('--');
        assert.ok(chaves.has('codice-'+sec),'Rota desconhecida: '+path);
        if(anchor)assert.match(anchor,/^(art-\d+|rt-\d+|livro-[IVXL]+|inc-[IVXL]+|eixo-[IVXL]+|ax-[a-z0-9-]+|pol-[a-z0-9-]+|termo-[a-z0-9-]+|rev-pendencias|soc-constituicao|soc-casas|gen-eras|conto-cisao|saga-fortaleza)$/);
      } else if(file==='guildas/index.html' && id.startsWith('ficha-'))assert.ok(source.includes('"id":"'+id.slice(6)+'"'),path);
      else if(file==='paradoxos/equilibrio/index.html')assert.ok(rede.casos.some(x=>'p'+x.id===id),path);
      else assert.fail('Âncora não encontrada: '+path);
    }
  }
  destinos.add(path);
}

function rodada(){
  // Traduções são edições do mesmo acervo; só as seções em português exigem perfil canônico.
  const secaoPortuguesa=URL=>!['en/','zh/','ar/'].some(locale=>URL.startsWith(M.origem+locale));
  assert.ok(secaoPortuguesa(M.origem));
  assert.ok(secaoPortuguesa(M.origem+'enigma/'));
  assert.ok(secaoPortuguesa(M.origem+'arca/')); // prefixo semelhante continua sendo seção PT.
  for(const locale of ['en/','zh/','ar/']){
    assert.ok(!secaoPortuguesa(M.origem+locale));
    assert.ok(!secaoPortuguesa(M.origem+locale+'comece/'));
  }
  const todos=[...mapa].filter(secaoPortuguesa);
  const selecionadas=new Set(dados.secoes.map(s=>local(s.fonte).href.split('#')[0]));
  assert.deepEqual(selecionadas,new Set(todos),'Toda seção PT precisa de um perfil com fonte.');
  assert.equal(selecionadas.size,dados.secoes.length);
  assert.deepEqual(dados.paradoxos.map(p=>p.n),Array.from({length:81},(_,i)=>i+1));
  assert.deepEqual(rede.casos.map(x=>x.id),rows.filter(p=>p.n).map(p=>p.n));
  assert.equal(index.size,rows.length);
  assert.equal(dados.oficinas.length,9);
  assert.equal(dados.egide.length,10);
  for(const p of dados.egide)assert.ok(urls.has('agentes/#'+p.id),'Falta na busca '+p.id);
  assert.equal(dados.frentes.length,6);
  const atos=JSON.parse(ler('numeracao.json')).ultima_publicada.ato;
  const sw=ler('sw.js');
  for(const k of M.arquivos)assert.ok(sw.includes('agentes/dados/'+k+'.json'),k);
  for(let i=1;i<=atos;i++)assert.ok(chaves.has('atos-'+i),'Falta Ato '+i);
  const ensaios=[],grupos={};
  for(const p of rows){
    grupos[p.grupo]=(grupos[p.grupo]||0)+1;
    assert.match(p.id,/^[a-z0-9-]+$/);
    assert.ok(p.nome && (p.acao || p.passos?.length===3),p.id);
    verificarDestino(p.fonte);
    if(p.secao)verificarDestino(p.secao);
    if(p.grupo==='Seções' || p.n) assert.ok(urls.has('agentes/#'+p.id),'Fora da busca: '+p.id);
    if(p.n){
      const time=M.equipe(index,p);
      assert.ok(chaves.has('atos-'+p.ato) && chaves.has('frente-'+p.frente),p.id);
      assert.equal(time.filter(x=>x.grupo==='Rede de Restauração').length,6,p.id);
      assert.ok(chaves.has('p-'+p.rede.conexao),p.id);
      if(p.volume) assert.ok(p.fonte.endsWith('#page='+p.pagina));
      assert.ok(p.ponte && p.ato && p.limite && p.critica && p.rede.revisao,p.id);
    }
    const instrucoes=M.instrucao(index,p);
    assert.ok(!instrucoes.includes('undefined') && instrucoes.includes(M.origem+p.fonte),p.id);
    if (p.n || p.grupo==='Oficinas'){
      assert.ok(p.numerador && p.denominador && p.hipotese && p.critica && p.limite,p.id);
      const sobe=[5,10,7,10],desce=[7,10,5,10], bom=p.sentido==='subir'?sobe:desce;
      const sim=(val,limite='ok',equiv='sim')=>M.comparar(p,val,limite,equiv).decisao;
      assert.equal(sim(bom),'Repetir para confirmar');
      assert.equal(sim(p.sentido==='subir'?desce:sobe),'Revisar');
      assert.equal(sim(bom,'pausa'),'Pausar');
      assert.equal(sim(bom,'incerto'),'Revisar');
      assert.equal(sim(bom,'ok','nao'),'Revisar');
      assert.equal(sim([1,2,3,6]),'Revisar');
      for(const val of [[1,0,1,2],[4,3,1,4],[0,1,-1,1],['',5,3,5],[1.5,2,2,3]])assert.throws(()=>sim(val));
      assert.equal(sim(M.exemplo(p)), 'Repetir para confirmar',p.id);
      ensaios.push(p);
    }
  }
  const lim=M.comparar({sentido:'subir'},[999999997,999999998,999999998,999999999],'ok','sim');
  assert.ok(lim.delta>0);
  // O total agregado da ficha 82 simula avanço com deterioração nos dois bairros.
  const caso=index.get('p-82');
  const bairroA=M.comparar(caso,[9,10,72,90],'ok','sim');
  const bairroB=M.comparar(caso,[36,90,3,10],'ok','sim');
  const juntos=M.comparar(caso,[45,100,75,100],'ok','nao');
  assert.equal(juntos.decisao,'Revisar');
  assert.deepEqual([bairroA.delta,bairroB.delta,juntos.delta],[-10,-10,30]);
  assert.deepEqual(M.padronizar(50),[65,55]);
  for(let n=0;n<=100;n++){
    const [a,b]=M.padronizar(n);
    assert.equal(a-b,10);
  }
  const comida=index.get('p-32');
  assert.equal(M.comparar(comida,M.exemplo(comida),'pausa','nao').decisao,'Pausar');
  const fila=index.get('p-83');
  const interrupcao=M.comparar(fila,M.exemplo(fila),'pausa','sim');
  assert.equal(interrupcao.decisao,'Pausar');
  assert.equal(interrupcao.delta,-20);
  const distribuicao=dados.frentes.map(f=>({
    nome:f.nome, casos:dados.paradoxos.filter(p=>'frente-'+index.get('p-'+p.n).frente===f.id).length
  })).sort((a,b)=>a.casos-b.casos);
  const cruzamentos=new Set();
  for (const caso of rows.filter(p=>p.n)){
    for (const membro of M.equipe(index,caso)){
      if(membro.grupo==='Seções')cruzamentos.add(membro.id);
    }
  }
  const candidatos=dados.secoes.filter(s=>!cruzamentos.has(s.id));
  const analise=[
    '# Conselho dos Paradoxos · verificação da edição','',
    'Testes de software com números fictícios. As hipóteses aguardam avaliação humana.','',
    rows.length+' perfis verificados em '+destinos.size+' referências. '+todos.length+' seções em português. '+ensaios.length+' roteiros quantitativos passaram por 11 cenários cada.',
    '', '## Quando a média engana','',
    'Ficha 82. A média observada sobe de 45% para 75%. Nos bairros A e B, as taxas caem 10 pontos percentuais. Com pesos iguais, a média passa de 65% a 55%. Reexaminar a composição antes de afirmar que houve melhora.',
    'A comparação de bairros explica o problema. No ensaio 82, a medida é outra, a proporção de leitores que reconhecem as duas pioras.',
    '', '## Quando interromper','',
    'Ficha 83. Na simulação, os erros caem de 3 em 10 para 1 em 10. A operação perdeu um pedido. Decisão do comparador — '+interrupcao.decisao+'. Reconstruir a sequência antes de repetir.',
    '', '## Cobertura dos 81 casos por frente principal','',
    ...distribuicao.map(f=>'- '+f.nome+' · '+f.casos),
    '', '## Prioridades para revisão humana','',
    '- Verifique a população excluída nos casos 14 e 82. Compare as filas com a mesma regra de entrada.',
    '- Confira se a entrada digital do caso 26 sobrevive à interrupção simulada no 83.',
    '- Confira se o ganho de eficiência no caso 84 preserva as horas de serviço.',
    '', '## Seções para novos cruzamentos','',
    'O roteamento padrão já seleciona '+cruzamentos.size+' seções. As demais estão disponíveis no catálogo. Para cada uma abaixo, procure uma objeção útil ao ensaio correspondente antes de alterar a equipe padrão. Descarte relações fracas.','',
    ...candidatos.map(s=>`- [${s.nome}](${M.origem}agentes/#${s.id}) · ${s.pergunta}`),
    '', '## Cobertura por família','',
    ...Object.entries(grupos).map(([g,n])=>'- '+g+' · '+n), '',
    '## Matriz de testes propostos','',
    '| Ficha | Ensaio | O que contar | Critério de interrupção ou revisão |',
    '|---|---|---|---|',
    ...ensaios.map(p=>`| [${p.id}](${M.origem}agentes/#${p.id}) | ${esc(p.nome)} | ${esc(p.numerador)} / ${esc(p.denominador)} | ${esc(p.limite)} |`)
  ].join('\n')+'\n';
  console.log(analise.split('\n')[4]);
  if(flag('--relatorio'))writeFileSync(param('--relatorio'),analise);
}
function gravar(lista,dir){
  mkdirSync(dir,{recursive:true});
  for(const p of lista)writeFileSync(join(dir,nome(p)),M.toml(index,p));
}
if (flag('--caso')) {
  const id=param('--caso'), p=index.get(id);
  assert.ok(p,'Perfil desconhecido: '+id);
  const extra=flag('--com')?param('--com'):null;
  if(extra)assert.ok(p.n && index.has(extra) && !index.get(extra).n, 'Combine um caso com um perfil de apoio');
  console.log(M.instrucao(index,p,extra));
} else {
  rodada();
  const dir=join(root,'.codex/agents');
  if(flag('--atualizar'))gravar(perfis,dir);
  for(const p of perfis)assert.ok(ler('.codex/agents/'+nome(p))===M.toml(index,p),'Perfil desatualizado: '+p.id);
  if(flag('--exportar'))gravar(rows,resolve(param('--exportar')));
}

