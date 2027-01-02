/* Motor da Justiça Monetária 360X · v1.0
   ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X
   O XP de honra é régua do lucro, nunca moeda (Ato nº 99).
   Mesmo cálculo do motor em Python do agente; a paridade é conferida em tests/justica-monetaria.test.cjs. */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.JusticaMonetaria = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PILARES = ['trabalho', 'transparencia', 'qualidade', 'eficiencia', 'ambiente',
    'cadeia', 'acesso', 'legalidade', 'maestria', 'beneficio'];

  /* Faixas de lucro sobre o piso digno: proposta v1.0, ainda sem calibração com casos reais. */
  const SETORES = {
    saude: ['Saúde e remédio', 0.05, 0.15],
    alimento: ['Alimento básico', 0.05, 0.15],
    moradia: ['Moradia e reforma', 0.08, 0.18],
    educacao: ['Educação e conteúdo', 0.05, 0.20],
    comercio: ['Comércio e revenda', 0.08, 0.20],
    industria: ['Indústria e eletrônicos', 0.08, 0.20],
    transporte: ['Transporte e veículos', 0.08, 0.20],
    servicos: ['Serviços manuais', 0.10, 0.25],
    digital: ['Digital, IA e software', 0.10, 0.35],
    arte: ['Arte, artesanato e autoria', 0.15, 0.40]
  };

  /* Aceita 1.234,56 · 1234,56 · 1234.56 · 1.234. Devolve NaN se não for número. */
  function numero(texto) {
    let t = String(texto == null ? '' : texto).trim().replace(/^R\$\s*/i, '').replace(/\s|%$/g, '');
    if (t === '') return NaN;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }

  function mediana(lista) {
    const v = lista.slice().sort((a, b) => a - b), m = v.length >> 1;
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  /* xp: { pilar: 0 | 500 | 1000 | null }. null ou ausente = pendente, ainda sem prova. */
  function honra(xp) {
    for (const p of Object.keys(xp)) {
      if (!PILARES.includes(p) || ![0, 500, 1000, null].includes(xp[p])) throw new RangeError('XP inválido: ' + p);
    }
    const pendentes = PILARES.filter(p => xp[p] == null);
    const provado = PILARES.reduce((s, p) => s + (xp[p] || 0), 0);
    return { provado, potencial: provado + 1000 * pendentes.length, pendentes };
  }

  function horaDigna({ dignoMes, horasFaturaveis, fator = 1, pisoCategoria = 0, encargos = 0 }) {
    return Math.max(dignoMes * fator, pisoCategoria) * (1 + encargos) / horasFaturaveis;
  }

  function preco({ custos, horas, valorHora, faixa, xp, fixos = 0, reserva = 0.05, porDentro = 0,
    porFora = 0, mercado = [], vulneravel = false, cobrado = null, vetos = [] }) {
    if (!(porDentro >= 0 && porDentro < 1)) throw new RangeError('porDentro deve ficar entre 0 e 1');
    let [min, max] = faixa;
    if (vulneravel) { max = Math.min(max, 0.20); min = Math.min(min, max); }
    const h = honra(xp);
    const trabalho = horas * valorHora;
    const base = custos + trabalho + fixos;
    const piso = base * (1 + reserva);
    const lucro = x => min + (max - min) * x / 10000;
    const venda = l => piso * (1 + l) / (1 - porDentro) * (1 + porFora);
    const r = {
      trabalho, piso, reservaRs: base * reserva, xp: h.provado, xpPotencial: h.potencial, pendentes: h.pendentes,
      lucroPct: lucro(h.provado), minimoDigno: venda(0), precoJusto: venda(lucro(h.provado)),
      seProvarTudo: venda(lucro(h.potencial)), tetoHonrado: venda(max)
    };
    r.lucroRs = piso * r.lucroPct;
    r.tributosRs = r.precoJusto - piso - r.lucroRs;
    if (mercado.length >= 3) { r.medianaMercado = mediana(mercado); r.vsMercadoPct = r.precoJusto / r.medianaMercado - 1; }
    if (cobrado != null) {
      const l = cobrado / (1 + porFora) * (1 - porDentro) / piso - 1;
      r.lucroEmbutidoPct = l;
      r.excedenteRs = Math.max(0, cobrado - r.tetoHonrado);
      r.veredito = l < -1e-9 ? 'INDIGNO PARA QUEM FAZ'
        : cobrado > r.tetoHonrado + 0.005 ? 'EXCEDENTE SEM MÉRITO'
          : Math.abs(cobrado / r.precoJusto - 1) <= 0.05 ? 'JUSTO'
            : cobrado < r.precoJusto ? 'GENEROSO' : 'A CONQUISTAR';
      const ref = r.medianaMercado == null ? r.precoJusto : r.medianaMercado;
      r.alertaUmQuinto = vulneravel && l * piso > 0.20 * ref;
    }
    if (vetos.length) { r.selo = 'SUSPENSO'; r.veredito = 'SEM SELO'; }
    return r;
  }

  return { PILARES, SETORES, numero, mediana, honra, horaDigna, preco };
});
