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
      label.textContent=a?.hasAttribute('data-best')?'Good choice.':'Worth reviewing this decision.';
    });
    count.textContent=complete+' of 3 decisions answered'+(complete>good?' • '+(complete-good)+' to review':'');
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
    const lines=['PRESERVAÇÃO 360X  |  THE SILENCE OF THE ACARAÚ','Educational agenda • fictional case','',
      'The recorder failed. The drop in level persisted at comparable points. The cause is unknown.',
      'Which records have valid time? What still needs checking?',
      'Who should take part in the inspection and the review?',
      'What is the proposed measure, the estimated cost, the source of funds and the deadline?',
      'How will the community be able to challenge the results?',
      'M2 indicator • cases with a correction confirmed in a new inspection among all that reached their deadline. Report recurrences separately.',
      'Do not disclose names or locations of sensitive species. This agenda is not a complaint.','',
      'https://aldenirfilho.github.io/realmetaverso/preservacao-360x/'];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=UTF-8'}));a.download='Preservacao-360X-roteiro-Acarau.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  });
  document.querySelector('.mission').classList.add('active');render();
})();
