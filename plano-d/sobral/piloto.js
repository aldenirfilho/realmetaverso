(() => {
  const form = document.getElementById('avaliacao');
  const field = id => document.getElementById(id);
  const pairs = field('duplas'), successes = field('acertos');
  const initial = field('saldo').textContent;
  const percent = new Intl.NumberFormat('pt-BR', {style:'percent', maximumFractionDigits:1});
  const money = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
  function update(){
    const n = pairs.valueAsNumber, k = successes.valueAsNumber;
    const error = k > n ? 'O número de recuperações deve ser igual ou menor que o de duplas.' : '';
    successes.setCustomValidity(error);
    const ok = Number.isSafeInteger(n) && n > 0 && Number.isSafeInteger(k) && k >= 0 && !error;
    field('saldo').textContent = error || (ok ? 'Recuperação correta em '+k+' de '+n+' ('+percent.format(k/n)+').' : initial);
    field('retorno').textContent = '';
    return ok;
  }
  form.addEventListener('input',update);
  form.addEventListener('reset',()=>{
    successes.setCustomValidity('');
    field('saldo').textContent=initial;
    field('retorno').textContent='';
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!update() || !form.reportValidity()) return;
    const cost=field('custo'), time=field('tempo'), date=field('dia').value;
    const lines=['360 X Sobral–Ceará · Plano D | Realmetaverso · Projeto Piloto 1',
      'Memória do Acaraú — registro local para revisão','',
      field('etapa').value+' · '+date.split('-').reverse().join('/'),
      'Duplas participantes — '+pairs.value,
      'Recuperações com título, autoria e origem confirmados — '+successes.value,
      field('saldo').textContent,
      'Custo total — '+(cost.value ? money.format(cost.valueAsNumber) : 'A apurar'),
      'Tempo da equipe — '+(time.value ? time.value+' min' : 'A apurar'),
      'Barreiras e próximos ajustes — '+(field('ajuste').value.trim()||'A apurar'),'',
      'Registro informado por quem preencheu a ficha. Revisar antes de compartilhar.',
      'A taxa isolada não decide a expansão. Conferir consentimento, custo, acesso e manutenção.',
      'https://aldenirfilho.github.io/realmetaverso/plano-d/sobral/#expansao'];
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff',lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    a.download='sobral-piloto-1-'+date+'.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    field('retorno').textContent='Ficha gerada. Confira o arquivo em Downloads. Nenhum dado foi enviado.';
  });
  form.hidden=false;
})();
