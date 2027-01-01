"use strict";
(() => {
  const form=document.querySelector("[data-filter]"), query=document.querySelector("#query"), category=document.querySelector("#category"), cards=[...document.querySelectorAll("[data-entry]")], count=document.querySelector("#count");
  if (!form || !query || !category || !count) return;
  const normalize=(s)=>s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase();
  function filter(){const words=normalize(query.value.trim()).split(/\\s+/).filter(Boolean);let shown=0;for(const card of cards){const text=normalize(card.textContent);card.hidden=!(words.every(w=>text.includes(w))&&(!category.value||card.dataset.category===category.value));if(!card.hidden)shown++;}count.textContent=shown+" / "+cards.length+" "+count.dataset.label;}
  form.addEventListener("submit",(event)=>event.preventDefault());query.addEventListener("input",filter);category.addEventListener("change",filter);form.addEventListener("reset",()=>{requestAnimationFrame(filter);});form.hidden=false;filter();
})();
