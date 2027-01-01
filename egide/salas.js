/* Salas da ÉGIDE 360X: ficha de pausa, mensagens e fila de validade. Nada sai do aparelho. */
(function (raiz) {
  'use strict';
  /* Ficha de pausa: devolve 'seguir', 'pausa' ou 'amanha'. */
  function pausa(gatilhos, sai) {
    if (gatilhos.includes('segredo') || gatilhos.length >= 3) return 'amanha';
    return gatilhos.length || sai ? 'pausa' : 'seguir';
  }
  /* Validade: soma meses à revisão (AAAA-MM-DD). Devolve {estado, ate}. */
  function validade(revisado, meses, hoje) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(revisado || '');
    if (!m) return { estado: 'sem', ate: null };
    const alvo = new Date(Date.UTC(+m[1], +m[2] - 1 + meses, 1));
    const ultimo = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0)).getUTCDate();
    alvo.setUTCDate(Math.min(+m[3], ultimo));
    const ate = alvo.toISOString().slice(0, 10);
    if (revisado > hoje) return { estado: 'sem', ate: null };
    return { estado: hoje <= ate ? 'valida' : 'vencida', ate: ate };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { pausa, validade }; return; }

  const d = raiz.document, $ = function (s) { return d.querySelector(s); };
  d.querySelectorAll('.js').forEach(function (x) { x.hidden = false; });

  const fp = $('#f-pausa');
  if (fp) fp.addEventListener('change', function () {
    const g = [...fp.querySelectorAll('[name=g]:checked')].map(function (x) { return x.value; });
    $('#r-pausa').textContent = {
      amanha: '✋ Espere até amanhã e converse com alguém de confiança. Pedido verdadeiro aguenta uma noite.',
      pausa: '⏱️ Espere 10 minutos. Depois ligue para um número que você já tinha.',
      seguir: 'Nenhum gatilho marcado. Mesmo assim, confira o pedido em um canal oficial.'
    }[pausa(g, fp.elements.sai.checked)];
  });

  const ms = [...d.querySelectorAll('.msgs li')];
  ms.forEach(function (li) {
    li.querySelectorAll('[data-r]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (li.dataset.ok) return;
        li.dataset.ok = b.dataset.r === li.dataset.certo ? 's' : 'n';
        b.classList.add('escolhido');
        li.querySelector('details').open = true;
        const f = ms.filter(function (x) { return x.dataset.ok; }).length, s = ms.filter(function (x) { return x.dataset.ok === 's'; }).length;
        $('#placar').textContent = s + ' de ' + f + ' respostas iguais ao comentário' + (f === ms.length ? '. Converse sobre as diferentes.' : '');
      });
    });
  });

  const fila = $('.fila');
  if (fila) ['../validade.json', '/aldenirmed89/data/validade-clinica.json'].forEach(function (arq) {
    fetch(arq).then(function (x) { return x.ok ? x.json() : Promise.reject(); }).then(function (j) {
      const hoje = new Date().toISOString().slice(0, 10), base = 'https://aldenirfilho.github.io/aldenirmed89/';
      j.paginas.forEach(function (p) {
        const url = p.url || base + p.path.replace(/index\.html$/, '');
        const tr = [...fila.querySelectorAll('tr[data-url]')].find(function (x) { return x.dataset.url === url; });
        if (!tr || !p.revisor || !p.fonte) return;
        const v = validade(p.revisado_em, j.meses_de_validade[p.tipo], hoje);
        if (v.estado === 'sem') return;
        const s = tr.querySelector('.est');
        s.className = 'est ' + v.estado;
        s.textContent = (v.estado === 'valida' ? 'válida até ' : 'venceu em ') + v.ate.split('-').reverse().join('/');
      });
    }).catch(function () { /* a tabela escrita na página continua valendo */ });
  });
})(typeof window !== 'undefined' ? window : globalThis);
