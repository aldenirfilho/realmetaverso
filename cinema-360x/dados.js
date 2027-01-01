// CINEMA 360X. As grafias distintas são mantidas como no Google Trends.
(() => {
  'use strict';
  const url = 'https://trends.google.com/trends/explore?date=now%207-d&geo=BR&gprop=youtube&hl=pt-BR';
  const seed = {
    data: '2026-12-31',
    origem: 'Google Trends · YouTube Brasil',
    dados: [
      ['música', 100, null, 68, [63, 81.7, 88]],
      ['desenho', 66, null, 37, [41.1, 46, 37.9]],
      ['filme', 63, null, 32, [25.4, 34.1, 28.6]],
      ['mc', 52, null, 45, [35.2, 41.7, 56.4]],
      ['resenha', 51, null, 44, [33.3, 47, 67.4]],
      ['musica', 50],
      ['funk', 42],
      ['amor', 38],
      ['vídeo', 34],
      ['animadinhos', 27],
      ['filmes', 27],
      ['musicas', 26],
      ['natal', 26],
      ['roblox', 23],
      ['resenha dos amigos', 20],
      ['minecraft', 19],
      ['resenha 011', 18],
      ['karaoke', 18],
      ['forro', 17],
      ['músicas', 15],
      ['jazzghost', 15],
      ['pagode', 14],
      ['gta 6', 14],
      ['sertanejo', 14],
      ['gospel', 14],
      ['cuba', null, 650],
      ['ano novo', null, 550],
      ['harry potter', null, 250],
      ['saiko', null, 160],
      ['banheiristas', null, 90],
      ['365 dias mc marks', null, 80],
      ['banheiristas fc', null, 80],
      ['cnn brasil ao vivo', null, 60],
      ['roupa nova', null, 50],
      ['brawl stars', null, 50],
      ['felipe amorim', null, 40],
    ].map(([termo, indice, alta = null, dia, blocos]) => ({
      termo, indice, alta, conc: null, ...(dia == null ? {} : { dia, blocos }),
    })),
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
      throw Error('Use um termo de 1 a 90 caracteres sem marcações.');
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
      throw Error('Valor inválido. Confira os índices (0 a 100) e a alta em %.');
    return Number(s);
  }
  // Três médias de seis horas, da mais antiga à mais recente, na mesma escala.
  function ritmo(blocos) {
    if (!Array.isArray(blocos) || blocos.length !== 3 ||
        !blocos.every((x) => Number.isFinite(x) && x >= 0 && x <= 100)) return null;
    const [a, b, c] = blocos;
    const antes = Math.round((b - a) * 10) / 10;
    const agora = Math.round((c - b) * 10) / 10;
    return { antes, agora, acelerou: antes > 0 && agora > antes };
  }
  function comparar(dados) {
    const medidas = dados.filter((r) => Number.isFinite(r.dia));
    const grupo = medidas.length ? medidas : ranking(dados, 'indice').slice(0, 5);
    if (grupo.length < 2 || grupo.some((r) => r.termo.includes(','))) return null;
    return url.replace('now%207-d', 'now%201-d') + '&q=' +
      grupo.map((r) => encodeURIComponent(r.termo)).join(',');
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
    if (q) throw Error('Confira as aspas no arquivo.');
    return a.concat(v.trim());
  }
  // Aceita exportações TOP / RISING e a tabela da redação, inclusive pelo fragmento do link.
  function ler(input, date) {
    if (!input || input.length > 120000) throw Error('Cole um boletim ou um CSV de até 120 mil caracteres.');
    let raw = input.trim().replace(/^\uFEFF/, '');
    if (raw.includes('#boletim=')) {
      try {
        raw = decodeURIComponent(raw.split('#boletim=').pop());
      } catch {
        throw Error('Link de boletim incompleto.');
      }
      if (!/^\d{4}-\d\d-\d\d\|/.test(raw)) throw Error('Confira a data do boletim.');
    }
    const packet = /^\d{4}-\d\d-\d\d\|/.test(raw);
    let diario;
    if (packet) {
      const partes = raw.split('|@24h|');
      if (partes.length > 2) throw Error('Use uma única comparação de 24 horas.');
      [raw, diario] = partes;
      date = raw.slice(0, 10);
      raw = raw.slice(11).split('|').join('\n');
    }
    if (!dataValida(date)) throw Error('Confira a data de coleta. Datas futuras não são aceitas.');
    const map = new Map();
    let mode = '',
      i = 0;
    for (const line of raw.split(/\r\n?|\n/)) {
      i++;
      if (!line.trim()) continue;
      const l = limpar(line).replace(/^"|"$/g, '');
      if (/^(principais|top|mais pesquisadas|consultas principais)$/.test(l)) {
        mode = 'top';
        continue;
      }
      if (/^(em ascensao|rising|ascensao|consultas em ascensao)$/.test(l)) {
        mode = 'alta';
        continue;
      }
      if (/^(categoria|category|categorias|filtros|regiao|periodo|relatorio)\s*:/.test(l)) continue;
      if (
        !packet &&
        /^(termo|consulta|pesquisa|query|search term|keyword)[;,\t]/.test(l) &&
        /indice|interesse|growth|valor|score|alta|value|index/.test(l)
      ) {
        mode = '';
        continue;
      }
      const a = campos(line),
        termo = a.shift();
      if (
        !packet &&
        /^(termo|consulta|pesquisa|query|search term|keyword)$/.test(limpar(termo)) &&
        /indice|interesse|growth|valor|score|alta|value|index/.test(limpar(a.join(' ')))
      ) {
        mode = '';
        continue;
      }
      if (mode === 'alta' && a.length > 1) {
        if (/^\+?\d{1,3}(,\d{3})+%$/.test(a.join(','))) a.splice(0, a.length, a.join(','));
        else throw Error('Alta ambígua na linha ' + i + '.');
      }
      if (!packet && a.length === 0 && !map.size) continue;
      if (!a.length || a.length > 3)
        throw Error('Confira a linha ' + i + '. Use termo, índice, alta e concorrência.');
      checar(termo);
      if (a.length === 1 && (mode === 'alta' || /%$|breakout|aumento/i.test(a[0]))) a.unshift('');
      const metrics = { indice: numero(a[0], 100), alta: numero(a[1], 1e9, true), conc: numero(a[2], 100) };
      if (Object.values(metrics).every((x) => x === null))
        throw Error('Falta uma medida na linha ' + i + '.');
      let key = chave(termo),
        row = map.get(key) || { termo, indice: null, alta: null, conc: null };
      for (const [k, v] of Object.entries(metrics)) {
        if (v === null) continue;
        if (row[k] !== null && row[k] !== v)
          throw Error('Valores divergentes para “' + termo + '”. Revise a linha ' + i + '.');
        row[k] = v;
      }
      map.set(key, row);
    }
    if (!map.size || map.size > 150)
      throw Error('Use de 1 a 150 termos com dados numéricos. Confira o formato indicado.');
    // O bloco de 24h, quando presente, vem de um único gráfico de comparação.
    if (diario !== undefined) {
      const linhas = diario.split('|');
      if (linhas.length < 2 || linhas.length > 5)
        throw Error('Compare de 2 a 5 consultas no mesmo gráfico de 24 horas.');
      for (const linha of linhas) {
        const [termo, media, ...blocos] = campos(linha);
        const r = map.get(chave(termo));
        const dia = numero(media, 100);
        if (!r || r.dia != null || dia == null || termo.includes(','))
          throw Error('Confira os termos e médias de 24 horas. Use grafias da lista semanal sem repetir.');
        r.dia = dia;
        if (blocos.length) {
          r.blocos = blocos.map((x) => numero(x, 100));
          if (!ritmo(r.blocos)) throw Error('Informe as três médias de 6 horas ou omita os três campos.');
        }
      }
    }
    return {
      dados: [...map.values()],
      data: date,
      origem: packet ? 'Boletim recebido · conferir fonte' : 'Importação local · YouTube Brasil',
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
  globalThis.CineDados = { url, seed, chave, limpar, checar, hoje, dataValida, ler, oportunidade, ranking, ritmo, comparar };
})();
