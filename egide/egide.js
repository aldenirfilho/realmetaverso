/* ÉGIDE 360X · conferência de endereço, filtro e preferências. Nada sai do aparelho. */
(function (raiz) {
  'use strict';
  const EXATOS = ['aldenirfilho.github.io', 'passagem-plantao-uti.vercel.app'];

  /* Devolve 'reconhecido', 'temporario', 'desconhecido', 'inseguro' ou 'invalido'. */
  function conferir(texto) {
    let s = String(texto || '').trim();
    if (!s || /\s/.test(s)) return 'invalido';
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
    let u;
    try { u = new URL(s); } catch (e) { return 'invalido'; }
    if (!u.hostname.includes('.')) return 'invalido';
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return 'inseguro';
    const h = u.hostname.toLowerCase();
    if (EXATOS.includes(h)) return 'reconhecido';
    if (h === 'github.com' && u.pathname.split('/')[1].toLowerCase() === 'aldenirfilho') return 'reconhecido';
    if (/^[a-z0-9-]+\.aldenirmed\.chatgpt\.site$/.test(h)) return 'temporario';
    return 'desconhecido';
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { conferir }; return; }

  const d = raiz.document, en = d.documentElement.lang === 'en', r = d.documentElement;
  const FALA = en ? {
    reconhecido: '✅ This address is on the 360X list. Still check any payment request before paying.',
    temporario: '🟡 This is a recognized address on temporary hosting. Do not use it to pay.',
    desconhecido: '⚠️ This address is not on the list. Do not pay or send data until you confirm it another way.',
    inseguro: '⚠️ This address has an unsafe format. Do not open it.',
    invalido: 'This does not look like a full address. Paste everything from https:// onward.'
  } : {
    reconhecido: '✅ Este endereço está na lista do 360X. Mesmo assim, confira qualquer cobrança antes de pagar.',
    temporario: '🟡 Endereço reconhecido, em hospedagem temporária. Não use para pagamento.',
    desconhecido: '⚠️ Este endereço não está na lista. Não pague nem envie dados antes de confirmar por outro caminho.',
    inseguro: '⚠️ Este endereço tem um formato inseguro. Não abra.',
    invalido: 'Isto não parece um endereço completo. Cole tudo a partir de https://.'
  };
  const f = d.getElementById('f-conferir'), v = d.getElementById('veredito');
  if (f) f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    const x = conferir(d.getElementById('endereco').value);
    v.className = x === 'reconhecido' ? 'sim' : 'nao';
    v.textContent = FALA[x];
  });

  const fichas = [...d.querySelectorAll('.ficha')], botoes = [...d.querySelectorAll('[data-filtro]')], conta = d.querySelector('.conta');
  if (fichas.length) {
    function filtrar(chave) {
      let n = 0;
      fichas.forEach(function (x) { x.hidden = !!chave && x.dataset.baluarte !== chave; if (!x.hidden) n++; });
      botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtro === chave)); });
      conta.textContent = n + (en ? ' of 15 threats, highest score first' : ' de 15 ameaças, da maior nota para a menor');
    }
    d.querySelector('.filtros').hidden = false;
    botoes.forEach(function (b) { b.addEventListener('click', function () { filtrar(b.dataset.filtro); }); });
    filtrar('');
    /* Um link do mapa sempre encontra a ficha, mesmo com filtro ligado. */
    d.addEventListener('click', function (ev) {
      const a = ev.target.closest('a[href^="#a"]');
      const alvo = a && d.getElementById(a.getAttribute('href').slice(1));
      if (alvo && alvo.hidden) filtrar('');
    });
  }

  function pref(k, x) { try { if (x === undefined) return localStorage.getItem(k); localStorage.setItem(k, x); } catch (e) { /* sem armazenamento */ } return null; }
  [['b-pele', 'data-pele', 'pergaminho', 'rm-pele'], ['b-fonte', 'data-fonte', 'dys', 'rm-fonte']].forEach(function (c) {
    const b = d.getElementById(c[0]);
    function liga(on) { if (on) r.setAttribute(c[1], c[2]); else r.removeAttribute(c[1]); b.setAttribute('aria-pressed', String(on)); }
    liga(pref(c[3]) === '1');
    b.addEventListener('click', function () { const on = b.getAttribute('aria-pressed') !== 'true'; liga(on); pref(c[3], on ? '1' : '0'); });
  });

  /* Botões de copiar: data-copia traz o id do texto. */
  d.querySelectorAll('[data-copia]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      const t = d.getElementById(b.dataset.copia).textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        function () { b.textContent = en ? 'Copied' : 'Copiado'; }, function () { b.textContent = en ? 'Select and copy' : 'Selecione e copie'; });
    });
  });
  d.querySelectorAll('[data-imprimir]').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { raiz.print(); }); });
})(typeof window !== 'undefined' ? window : globalThis);
