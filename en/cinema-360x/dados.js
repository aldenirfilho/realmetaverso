// CINEMA 360X. Distinct spellings are retained as shown in Google Trends.
(() => {
  'use strict';
  const url = 'https://trends.google.com/trends/explore?date=now%207-d&geo=BR&gprop=youtube&hl=en';
  const seed = {
    data: '2026-12-31',
    origem: 'Google Trends · YouTube Brazil',
    dados: [
      ['música', 100],
      ['desenho', 65],
      ['filme', 62],
      ['resenha', 51],
      ['mc', 50],
      ['musica', 47],
      ['funk', 40],
      ['amor', 36],
      ['vídeo', 33],
      ['animadinhos', 27],
      ['filmes', 27],
      ['natal', 26],
      ['musicas', 25],
      ['roblox', 23],
      ['minecraft', 19],
      ['resenha dos amigos', 18],
      ['karaoke', 17],
      ['forro', 16],
      ['músicas', 15],
      ['jazzghost', 14],
      ['pagode', 14],
      ['terror', 14],
      ['sertanejo', 13],
      ['gta 6', 13],
      ['gospel', 13],
      ['cuba', null, 650],
      ['ano novo', null, 500],
      ['harry potter', null, 200],
      ['saiko', null, 170],
      ['banheiristas', null, 80],
      ['roupa nova', null, 80],
      ['365 dias mc marks', null, 80],
      ['banheiristas fc', null, 70],
      ['cnn brasil ao vivo', null, 50],
      ['felipe amorim', null, 40],
    ].map(([termo, indice, alta = null]) => ({ termo, indice, alta, conc: null })),
  };
  const chave = (s) => s.trim().toLowerCase().normalize('NFC');
  const limpar = (s) =>
    chave(s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  function hoje() {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza' }).format(new Date());
  }
  const dataValida = (d) =>
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    d >= '2004-01-01' &&
    d <= hoje() &&
    !Number.isNaN(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  function checar(termo) {
    if (!termo || termo.length > 90 || /[\u0000-\u001f<>]/.test(termo))
      throw Error('Use a term of 1–90 characters without markup.');
  }
  function numero(v, max, percent = false) {
    if (!v || v === '—') return null;
    if (
      percent &&
      /^(breakout|aumento repentino|grande aumento|em ascensao|aumento extraordinario|aumento brusco)$/i.test(
        limpar(v),
      )
    )
      return 'salto';
    let s = v.replace(/\s/g, '').replace(/^\+/, '');
    if (percent) s = s.replace(/%$/, '').replace(/[.,](?=\d{3}(?:[.,]|$))/g, '');
    s = s.replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(s) || Number(s) > max)
      throw Error('Invalid value. Check the indexes (0–100) and percentage growth.');
    return Number(s);
  }
  function campos(line) {
    const unquoted = line.replace(/"(?:""|[^"])*"/g, '');
    const sep = unquoted.includes('\t') ? '\t' : unquoted.includes(';') ? ';' : ',';
    let q = false,
      v = '',
      a = [];
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (q && line[i + 1] === '"') {
          v += '"';
          i++;
        } else q = !q;
      } else if (c === sep && !q) {
        a.push(v.trim());
        v = '';
      } else v += c;
    }
    if (q) throw Error('Check the quotation marks in the file.');
    return a.concat(v.trim());
  }
  // Accepts TOP / RISING exports and the editorial table, including the bulletin link fragment.
  function ler(input, date) {
    if (!input || input.length > 120000) throw Error('Paste a bulletin or a CSV of up to 120,000 characters.');
    let raw = input.trim().replace(/^\uFEFF/, '');
    if (raw.includes('#boletim=')) {
      try {
        raw = decodeURIComponent(raw.split('#boletim=').pop());
      } catch {
        throw Error('Incomplete bulletin link.');
      }
      if (!/^\d{4}-\d\d-\d\d\|/.test(raw)) throw Error('Check the date of the bulletin.');
    }
    const packet = /^\d{4}-\d\d-\d\d\|/.test(raw);
    if (packet) {
      date = raw.slice(0, 10);
      raw = raw.slice(11).split('|').join('\n');
    }
    if (!dataValida(date)) throw Error('Check the collection date. Future dates are not accepted.');
    const map = new Map();
    let mode = '',
      i = 0;
    for (const line of raw.split(/\r\n?|\n/)) {
      i++;
      if (!line.trim()) continue;
      const l = limpar(line).replace(/^"|"$/g, '');
      if (/^(principais|top|mais pesquisadas|consultas principais|top queries)$/.test(l)) {
        mode = 'top';
        continue;
      }
      if (/^(em ascensao|rising|ascensao|consultas em ascensao|rising queries)$/.test(l)) {
        mode = 'alta';
        continue;
      }
      if (/^(categoria|category|categorias|filtros|regiao|periodo|relatorio|region|period|report|filters)\s*:/.test(l)) continue;
      if (
        !packet &&
        /^(termo|consulta|pesquisa|query|search term|keyword|term)[;,\t]/.test(l) &&
        /indice|interesse|interest|growth|valor|score|alta|value|index|competition/.test(l)
      ) {
        mode = '';
        continue;
      }
      const a = campos(line),
        termo = a.shift();
      if (
        !packet &&
        /^(termo|consulta|pesquisa|query|search term|keyword|term)$/.test(limpar(termo)) &&
        /indice|interesse|interest|growth|valor|score|alta|value|index|competition/.test(limpar(a.join(' ')))
      ) {
        mode = '';
        continue;
      }
      if (mode === 'alta' && a.length > 1) {
        if (/^\+?\d{1,3}(,\d{3})+%$/.test(a.join(','))) a.splice(0, a.length, a.join(','));
        else throw Error('Ambiguous growth on line ' + i + '.');
      }
      if (!packet && a.length === 0 && !map.size) continue;
      if (!a.length || a.length > 3)
        throw Error('Check line ' + i + '. Use term, index, growth and competition.');
      checar(termo);
      if (a.length === 1 && (mode === 'alta' || /%$|breakout|aumento/i.test(a[0]))) a.unshift('');
      const metrics = { indice: numero(a[0], 100), alta: numero(a[1], 1e9, true), conc: numero(a[2], 100) };
      if (Object.values(metrics).every((x) => x === null))
        throw Error('A measurement is missing on line ' + i + '.');
      let key = chave(termo),
        row = map.get(key) || { termo, indice: null, alta: null, conc: null };
      for (const [k, v] of Object.entries(metrics)) {
        if (v === null) continue;
        if (row[k] !== null && row[k] !== v)
          throw Error('Conflicting values for “' + termo + '”. Review line ' + i + '.');
        row[k] = v;
      }
      map.set(key, row);
    }
    if (!map.size || map.size > 150)
      throw Error('Enter 1–150 terms with numeric data. Check the specified format.');
    return {
      dados: [...map.values()],
      data: date,
      origem: packet ? 'Received bulletin · verify source' : 'Local import · YouTube Brazil',
    };
  }
  function oportunidade(r) {
    return (
      Number.isFinite(r.indice) && r.indice >= 50 && Number.isFinite(r.conc) && r.conc >= 0 && r.conc <= 35
    );
  }
  function ranking(dados, tipo) {
    if (tipo === 'op')
      return dados.filter(oportunidade).sort((a, b) => b.indice - a.indice || a.conc - b.conc);
    const val = (r) => (r[tipo] === 'salto' ? Infinity : r[tipo]);
    return dados
      .filter((r) => r[tipo] != null && (tipo !== 'alta' || val(r) > 0))
      .sort((a, b) => val(b) - val(a));
  }
  globalThis.CineDados = { url, seed, chave, limpar, checar, hoje, dataValida, ler, oportunidade, ranking };
})();
