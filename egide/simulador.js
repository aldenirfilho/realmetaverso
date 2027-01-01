/* ÉGIDE 360X · seis situações. As respostas ficam só na memória da página. Código de origem: PR nº 94 (GPT). */
(function(){
'use strict';
const byId=id=>document.getElementById(id);
const quiz=byId('quiz'), cards=Array.from(quiz.querySelectorAll('.case'));
const restart=byId('restart'), advance=byId('continue'), skip=byId('skip');
const letters='ABC';
let current=0, answers=[];
function question(focus){
  const done=current===cards.length;
  cards.forEach((card,i)=>{card.hidden=i!==current;});
  byId('bar').value=current;
  byId('count').textContent=done?'Fim da rodada':(current+1)+' de '+cards.length;
  advance.hidden=true;
  skip.hidden=done;
  byId('final').hidden=!done;
  if(done){
    const answered=answers.filter(n=>n!==null).length;
    byId('summary').textContent='Situações respondidas nesta rodada — '+answered+' de '+cards.length+'. Reveja os temas e converse em grupo sobre as alternativas.';
    byId('review').replaceChildren();
    cards.forEach((card,i)=>{
      const li=document.createElement('li');
      li.textContent=card.querySelector('h3').textContent.replace(/^\d+\. /,'')+' • '+(answers[i]===null?'Pulada.':'Você escolheu '+letters[answers[i]]+'.')+' Resposta '+letters[Number(card.dataset.correct)]+'.';
      byId('review').appendChild(li);
    });
    if(focus)byId('finishTitle').focus();
  }else if(focus)cards[current].querySelector('h3').focus();
}
function next(){current+=1;question(true);}
function reset(focus){
  answers=[];current=0;
  byId('summary').textContent='';byId('review').replaceChildren();
  cards.forEach(card=>{
    card.querySelector('.answer').hidden=true;
    card.querySelector('.result').textContent='';
    card.querySelectorAll('button').forEach(btn=>{btn.className='choice';btn.disabled=false;});
  });
  question(focus);
}
cards.forEach((card,i)=>{
  const info=card.querySelector('.answer');
  info.tabIndex=-1;
  const key=Number(card.dataset.correct);
  card.querySelectorAll('ol li').forEach((li,n)=>{
    const btn=document.createElement('button'), letter=document.createElement('span'), msg=document.createElement('span');
    letter.textContent=letters[n]+'.';msg.textContent=li.textContent;
    btn.type='button';btn.className='choice';btn.append(letter,msg);li.replaceChildren(btn);
    btn.addEventListener('click',()=>{
      if(current!==i||answers.length!==i)return;
      answers.push(n);btn.classList.add('chosen');
      card.querySelectorAll('button').forEach((button,j)=>{button.disabled=true;if(key===j)button.classList.add('right');});
      info.querySelector('.result').textContent=n===key?'Você escolheu a alternativa indicada.':'Você escolheu '+letters[n]+'. Vamos conferir a indicação.';
      info.hidden=false;
      skip.hidden=true;
      advance.textContent=current===cards.length-1?'Concluir rodada':'Próxima situação';
      advance.hidden=false;
      byId('bar').value=current+1;
      info.focus();
    });
  });
});
advance.addEventListener('click',()=>{if(answers.length===current+1)next();});
skip.addEventListener('click',()=>{if(current<cards.length&&answers.length===current){answers.push(null);next();}});
restart.addEventListener('click',()=>reset(true));
['actions','round'].forEach(id=>{byId(id).hidden=false;});
quiz.classList.add('js');
reset(false);
})();
