/* Frentes da ÉGIDE 360X. Nada sai do aparelho e nada é guardado, fora a aparência da página. */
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

  const d = raiz.document, r = d.documentElement, $ = function (s) { return d.querySelector(s); };
  function pref(k, x) { try { if (x === undefined) return localStorage.getItem(k); localStorage.setItem(k, x); } catch (e) { /* sem armazenamento */ } return null; }
  [['b-pele', 'data-pele', 'pergaminho', 'rm-pele'], ['b-fonte', 'data-fonte', 'dys', 'rm-fonte']].forEach(function (c) {
    const b = d.getElementById(c[0]);
    function liga(on) { if (on) r.setAttribute(c[1], c[2]); else r.removeAttribute(c[1]); b.setAttribute('aria-pressed', String(on)); }
    liga(pref(c[3]) === '1');
    b.addEventListener('click', function () { const on = b.getAttribute('aria-pressed') !== 'true'; liga(on); pref(c[3], on ? '1' : '0'); });
  });
  d.querySelectorAll('.js').forEach(function (x) { x.hidden = false; });
  d.querySelectorAll('[data-copia]').forEach(function (b) {
    b.addEventListener('click', function () {
      const t = d.getElementById(b.dataset.copia).textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        function () { b.textContent = 'Copiada'; }, function () { b.textContent = 'Selecione e copie'; });
    });
  });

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

  const fo = [...d.querySelectorAll('[name=forte]')];
  if (fo.length) {
    const conta = function () {
      const n = fo.filter(function (x) { return x.checked; }).length, falta = fo.find(function (x) { return !x.checked; });
      $('#r-forte').textContent = n + ' de ' + fo.length + ' proteções. ' + (falta ? 'Próxima: ' + falta.parentNode.textContent.trim() + '.' : 'Repita a conferência em três meses.');
    };
    fo.forEach(function (x) { x.addEventListener('change', conta); });
    conta();
  }

  const fd = $('#f-decl');
  if (fd) fd.addEventListener('submit', function (ev) {
    ev.preventDefault();
    const x = fd.elements;
    if (!x.assunto.value.trim()) { $('#r-decl').textContent = 'Escreva o assunto avaliado.'; x.assunto.focus(); return; }
    const t = ['DECLARAÇÃO DE INTERESSE · ÉGIDE 360X', 'Data: ' + new Date().toLocaleDateString('pt-BR'), 'Assunto: ' + x.assunto.value.trim(),
      'Vínculo: ' + x.vinculo.value, 'Explicação: ' + (x.texto.value.trim() || 'não informada'), '', 'Nome e assinatura: ______________________________', '',
      'ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X'].join('\n');
    const a = d.createElement('a');
    a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' }));
    a.download = 'declaracao-de-interesse-360x.txt';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    $('#r-decl').textContent = 'Declaração baixada. Assine antes de entregar.';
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
