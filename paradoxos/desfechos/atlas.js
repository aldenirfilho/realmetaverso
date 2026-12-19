(() => {
  'use strict';
  const studies = [...document.querySelectorAll('.desfecho')];
  const links = [...document.querySelectorAll('[data-escolha]')];
  function select(scroll) {
    const target = studies.find(study => '#' + study.id === location.hash);
    const current = target || studies.find(study => !study.hidden) || studies[5];
    studies.forEach(study => { study.hidden = study !== current; });
    links.forEach(link => {
      if (link.dataset.escolha === current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    if (target && scroll) {
      current.focus({preventScroll:true});
      current.scrollIntoView({block:'start'});
    }
  }
  // Um endereço direto abre a ficha pedida. Sem script, todas ficam legíveis.
  select(true);
  window.addEventListener('hashchange', () => select(true));
})();
