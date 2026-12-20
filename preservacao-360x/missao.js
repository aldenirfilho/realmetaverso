(() => {
  'use strict';
  const cards=[...document.querySelectorAll('.mission details')];
  const progress=[...document.querySelectorAll('.progress i')];
  const count=document.querySelector('#count');
  const reset=document.querySelector('#retry');
  const finish=document.querySelector('#finish');
  const draft=document.querySelector('#pauta');
  const answers=new Map();
  function render(){
    const complete=cards.filter(c=>answers.has(c)).length;
    const good=cards.filter(c=>answers.get(c)?.hasAttribute('data-best')).length;
    cards.forEach((c,i)=>{
      progress[i].classList.toggle('done',answers.has(c));
      const a=answers.get(c);
      c.querySelector('.explain').hidden=!a;
      c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(a===b)));
      const label=c.querySelector('.feedback');
      label.textContent=a?.hasAttribute('data-best')?'Boa escolha.':'Vale revisar a decisão.';
    });
    count.textContent=complete+' de 3 decisões respondidas'+(complete>good?' • '+(complete-good)+' para rever':'');
    finish.hidden=good!==3;reset.hidden=!complete;
  }
  cards.forEach(card=>{
    let intro=document.createElement('span');intro.className='feedback';
    let note=card.querySelector('.explain');note.prepend(intro);note.setAttribute('aria-live','polite');
    card.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{answers.set(card,button);render()}));
  });
  reset.addEventListener('click',()=>{
    answers.clear();cards.forEach((d,i)=>d.open=i===0);render();cards[0].querySelector('summary').focus();
  });
  draft.hidden=false;
  draft.addEventListener('click',()=>{
    const lines=['PRESERVAÇÃO 360X  |  O SILÊNCIO DO ACARAÚ','Roteiro educativo • caso fictício','',
      'O gravador falhou. A queda de nível persistiu em pontos comparáveis. A causa é desconhecida.',
      'Quais registros têm tempo válido? O que falta verificar?',
      'Quem deve participar da vistoria e da revisão?',
      'Qual a medida proposta, o custo estimado, a fonte dos recursos e o prazo?',
      'Como a comunidade poderá contestar os resultados?',
      'Indicador M2 • ocorrências com correção confirmada em nova vistoria entre todas as que chegaram ao prazo. Informar reincidências em separado.',
      'Não divulgar nomes ou locais de espécies sensíveis. Esta pauta não é uma denúncia.','',
      'https://aldenirfilho.github.io/realmetaverso/preservacao-360x/'];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=UTF-8'}));a.download='Preservacao-360X-roteiro-Acarau.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  });
  document.querySelector('.mission').classList.add('active');render();
})();
