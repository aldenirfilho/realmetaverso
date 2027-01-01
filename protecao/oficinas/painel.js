(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const t = (pt, eng) => en ? eng : pt;
  const showDate = date => en ? date : date.split('-').reverse().join('/');
  const today = () => new Date().toISOString().slice(0, 10);
  const globalPanel = Boolean($('news-za'));
  const americas = Boolean($('news-us'));
  const endpoint = 'https://raw.githubusercontent.com/aldenirfilho/realmetaverso/dados-internacionais-360x/protecao/' +
    (globalPanel ? 'global.json' : americas ? 'americas.json' : 'internacional.json');
  const titles = {
    za: 'Be vigilant against cybercrime this festive season',
    sg: 'Advisory on Detecting and Responding to Deepfake Scams',
    au: 'Spotting and avoiding scams',
    us: 'Identity theft',
    ca: 'Spotting fraud in a changing digital landscape',
    ar: 'Recomendaciones para evitar estafas en internet',
    bde: 'Tómate un tiempo antes de hacer click',
    gb: 'Avoid and report internet scams and phishing'
  };
  const sources = globalPanel ? [
    {id: 'za', fonte: 'SAnews', idioma: 'en', origem: 'https://www.sanews.gov.za/south-africa/be-vigilant-against-cybercrime-festive-season'},
    {id: 'sg', fonte: 'CSA', idioma: 'en', origem: 'https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2024-006/'},
    {id: 'au', fonte: 'NSW Government', idioma: 'en', origem: 'https://www.nsw.gov.au/education-and-training/digital-citizenship/online-safety/scams'}
  ] : americas ? [
    {id:'us', fonte:'USA.gov', idioma:'en', origem:'https://www.usa.gov/identity-theft'},
    {id:'ca', fonte:'CAFC', idioma:'en', origem:'https://antifraudcentre-centreantifraude.ca/features-vedette/2026/10/spotting-fraud-reperer-fraude-eng.htm'},
    {id:'ar', fonte:'Argentina.gob.ar', idioma:'es', origem:'https://www.argentina.gob.ar/seguridad/ciberdelito/recomendaciones-para-evitar-estafas-en-internet'}
  ] : [
    {id: 'es', fonte: 'INCIBE', idioma: 'es', origem: 'https://www.incibe.es/ciudadania/avisos'},
    {id: 'gb', fonte: 'GOV.UK', idioma: 'en', origem: 'https://www.gov.uk/report-suspicious-emails-websites-phishing'},
    {id:'bde', fonte:'Banco de España', idioma:'es', origem:'https://clientebancario.bde.es/pcb/es/blog/como-en-el-padel-la-calma-gana-el-punto.html'}
  ];

  function fields(obj, keys) {
    return obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.keys(obj).length === keys.length && keys.every(key => Object.hasOwn(obj, key));
  }
  function validDate(date) {
    return typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && date <= today() &&
      Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  }
  function validArticle(item, feed) {
    if (!fields(item, ['data', 'titulo', 'url']) || !validDate(item.data) || item.data > feed.atualizado ||
        typeof item.url !== 'string' || typeof item.titulo !== 'string') return false;
    if (feed.id !== 'es') {
      return item.url === feed.origem && item.titulo === titles[feed.id];
    }
    return /^https:\/\/www\.incibe\.es\/ciudadania\/avisos\/[a-z][a-z0-9-]{10,150}$/.test(item.url) &&
      !/\d{4}/.test(item.url) && /^[\p{L} ,'-]{10,120}$/u.test(item.titulo) &&
      /\b(fals[oa]s?|suplanta\p{L}*|fraude\p{L}*|estafa\p{L}*|smishing|phishing)\b/iu.test(item.titulo) &&
      !/\b(vulnerabil|exploit|malware|ransomware|porn|sexual|acusad|detenid|condenad|investigad|denunci|policía|menor)/i.test(item.titulo) &&
      !/\b[A-ZÀ-Ý][a-zà-ÿ]+ [A-ZÀ-Ý][a-zà-ÿ]+\b/.test(item.titulo.replaceAll('Seguridad Social', ''));
  }
  function validFeed(feed, source, previous) {
    return fields(feed, [...Object.keys(source), 'estado', 'tentativa', 'atualizado', 'avisos']) &&
      Object.keys(source).every(key => feed[key] === source[key]) &&
      validDate(feed.tentativa) && validDate(feed.atualizado) && feed.atualizado <= feed.tentativa &&
      feed.atualizado >= previous.date && feed.tentativa >= previous.attempt &&
      (feed.estado === 'falha' || (feed.estado === 'ok' && feed.atualizado === feed.tentativa)) &&
      Array.isArray(feed.avisos) && feed.avisos.length >= 1 && feed.avisos.length <= 3 &&
      feed.avisos.every(item => validArticle(item, feed)) &&
      new Set(feed.avisos.map(item => item.url)).size === feed.avisos.length;
  }
  function describe(node) {
    const {date, attempt, state} = node.dataset;
    const delayed = Date.parse(today()) - Date.parse(date) > 10 * 86400000;
    node.textContent = t('Última consulta válida em ', 'Last successful check on ') + showDate(date) + '.' +
      (state === 'falha' ? t(' A coleta falhou em ', ' Collection failed on ') + showDate(attempt) + '.' : '') +
      (delayed ? t(' Há mais de 10 dias sem atualização. Consulte a fonte.', ' Over 10 days since the last check. See the source.') : '');
  }
  function update(feed, source) {
    const node = $('date-' + source.id);
    if (!validFeed(feed, source, node.dataset)) return false;
    const list = document.createDocumentFragment();
    for (const item of feed.avisos) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const info = document.createElement('small');
      link.href = item.url;
      link.lang = source.idioma;
      link.referrerPolicy = 'no-referrer';
      link.textContent = item.titulo;
      info.textContent = (americas ? t('Data do texto', 'Article date') :
        source.id !== 'es' ? t('Revisado', 'Reviewed') : t('Publicado', 'Published')) +
        ' · ' + showDate(item.data);
      row.append(link, info);
      list.append(row);
    }
    if (feed.estado === 'ok' || feed.atualizado > node.dataset.date) {
      $('news-' + source.id).replaceChildren(list);
    }
    Object.assign(node.dataset, {state: feed.estado, date: feed.atualizado, attempt: feed.tentativa});
    describe(node);
    return feed.estado === 'ok';
  }

  // Limit the decoded stream even if the host omits Content-Length.
  async function read(signal) {
    const response = await fetch(endpoint, {
      cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal
    });
    const limit = 10000;
    if (!response.ok || Number(response.headers.get('Content-Length')) > limit) throw Error();
    const reader = response.body.getReader();
    const bytes = new Uint8Array(limit);
    let length = 0;
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if (length + value.length > limit) throw Error();
      bytes.set(value, length);
      length += value.length;
    }
    const data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes.subarray(0, length)));
    if (!fields(data, ['versao', 'fontes']) || data.versao !== 1 || !Array.isArray(data.fontes) ||
        data.fontes.length !== sources.length) throw Error();
    return data.fontes;
  }

  function setup() {
    const button = $('refresh');
    const result = $('refresh-result');
    async function refresh() {
      if (button.disabled) return;
      button.disabled = true;
      result.textContent = t('Consultando o boletim…', 'Checking the bulletin…');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const feeds = await read(controller.signal);
        const failed = sources.filter((source, index) => !update(feeds[index], source));
        if (!americas && !globalPanel && failed.length === 1 && ['es','bde'].includes(failed[0].id)) {
          const current = failed[0].id === 'es' ? 'Banco de España' : 'INCIBE';
          result.textContent = t('Espanha · consulta válida em ', 'Spain · successful check via ') + current +
            t('. Última edição válida mantida para ', '. Last valid edition retained for ') + failed[0].fonte + '.';
          return;
        }
        result.textContent = failed.length ?
          t('Última edição válida mantida para ', 'Last valid edition retained for ') + failed.map(f => f.fonte).join(', ') + '.' :
          t('Boletim semanal consultado. Confira as datas de cada fonte.', 'Weekly bulletin loaded. Check the dates for each source.');
      } catch {
        result.textContent = t('Boletim indisponível. Mantivemos as edições exibidas.', 'Bulletin unavailable. The displayed editions were retained.');
      } finally {
        clearTimeout(timer);
        controller.abort();
        button.disabled = false;
      }
    }
    sources.forEach(source => describe($('date-' + source.id)));
    button.addEventListener('click', refresh);
    // The vault and exercises need no external request. The global bulletin is opt-in.
    if (!globalPanel) refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, {once: true});
  else setup();
})();
