/* ÉGIDE 360X · Só o catálogo local fornece o texto das sugestões. */
(function () {
  'use strict';
  const source = 'https://raw.githubusercontent.com/aldenirfilho/realmetaverso/dados-egide-360x/egide/ia.json';
  const model = 'Qwen2.5-1.5B-Instruct-Q4_K_M';
  const reasons = {
    modelo: 'O modelo ficou indisponível.',
    inferencia: 'A execução deste perfil falhou.',
    resposta: 'A resposta não passou pela validação.',
    tempo: 'A execução excedeu o tempo previsto.'
  };
  const get = id => document.getElementById(id);
  const element = (tag, text, css) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (css) node.className = css;
    return node;
  };
  const obj = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const fields = (value, names) => obj(value) && Object.keys(value).length === names.length &&
    names.every(name => Object.hasOwn(value, name));
  const period = day => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7));
  const dateOK = d => typeof d === 'string' && d >= '1995-01-01' && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
  const utcOK = t => typeof t === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t) &&
    Number.isFinite(Date.parse(t)) && new Date(t).toISOString() === t.replace('Z', '.000Z');
  const stamp = t => new Date(t).toLocaleString('pt-BR', {timeZone: 'UTC'}) + ' UTC';
  const statusText = {
    loading: 'Consultando o registro das revisões de IA.',
    missing: 'A primeira rodada de IA ainda não foi confirmada nesta edição.',
    offline: 'Registro de IA indisponível. Consulte novamente mais tarde.',
    invalid: 'O registro de IA não passou pela validação. Revisões suspensas nesta edição.'
  };

  function valid(data, ids, catalog) {
    if (!fields(data, ['schema', 'model', 'order', 'start', 'days', 'latest']) ||
        !fields(data.latest, ['bulletin', 'utc', 'run', 'results', 'errors']) ||
        data.schema !== 1 || data.model !== model || !dateOK(data.start) || !obj(data.days) ||
        !Array.isArray(data.order) || data.order.length !== 10 ||
        !ids.every((key, i) => data.order[i] === key)) return false;
    const {utc, bulletin, run, results, errors} = data.latest;
    if (!utcOK(utc) || !utcOK(bulletin) || bulletin > utc || Date.parse(utc) > Date.now() ||
        !Number.isSafeInteger(run) || run < 1 || !obj(results) || !obj(errors)) return false;
    const dates = Object.keys(data.days);
    const last = bulletin.slice(0, 10);
    if (!dates.length || dates.length > 36 * 31 || !dates.every(day => dateOK(day) &&
        day >= data.start && day <= last && period(last) - period(day) < 36 && typeof data.days[day] === 'string' &&
        /^[01]{10}$/.test(data.days[day]))) return false;
    if (Object.keys(results).length + Object.keys(errors).length !== 10) return false;
    const row = data.days[last];
    return row && ids.every((id, i) => {
      if (Object.hasOwn(results, id) === Object.hasOwn(errors, id)) return false;
      if (row[i] === '0') {
        return typeof errors[id] === 'string' && Object.hasOwn(reasons, errors[id]);
      }
      const code = results[id];
      return typeof code === 'string' && /^[ABC]$/.test(code) && Object.hasOwn(catalog[id].choices, code);
    });
  }

  // A cópia local só pode exibir um registro previamente incorporado ao HTML.
  async function read() {
    if (location.protocol === 'file:') {
      const local = get('dados-ia');
      return local && !['', 'null'].includes(local.textContent.trim()) ? {text: local.textContent} : {state: 'missing'};
    }
    const res = await fetch(source, {
      credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
      redirect: 'error', signal: AbortSignal.timeout(9000)
    });
    if (!res.ok) return {state: res.status === 404 ? 'missing' : 'offline'};
    return {text: await res.text()};
  }

  function draw(doc, record, catalog) {
    const box = get('ia');
    if (!box) return;
    const title = element('h2', 'Revisões diárias dos dez agentes');
    title.id = 'ia-titulo';
    box.setAttribute('aria-labelledby', title.id);
    const notice = element('div', null, 'strip');
    notice.id = 'ia-estado';
    notice.setAttribute('role', 'status');
    const note = 'Cada perfil recebe contagens técnicas e escolhe uma de três sugestões editoriais. ' +
      'Uma resposta válida confirma o formato da escolha. Sua pertinência depende de revisão humana.';
    const children = [element('div', 'Inteligência artificial', 'tag'), title, element('p', note), notice];
    if (!record.data) {
      notice.textContent = statusText[record.state];
      if (record.state !== 'loading') notice.classList.add('warn');
      box.replaceChildren(...children);
      return;
    }
    const {latest, model, order} = record.data;
    const count = Object.keys(latest.results).length;
    const late = Date.now() - Date.parse(latest.utc) > 36 * 3600000;
    const matches = latest.bulletin === doc.utc;
    const messages = [];
    if (!matches) messages.push('A última rodada corresponde a outro boletim. Aguardando a revisão desta edição.');
    if (late) messages.push('Registro de IA com mais de 36 horas.');
    if (count !== 10) messages.push('Há respostas inválidas ou ausentes.');
    const summary = element('strong', count + ' de 10 respostas válidas na última rodada registrada');
    summary.id = 'ia-contagem';
    notice.append(summary);
    if (messages.length) {
      notice.classList.add('warn');
      notice.append(element('p', messages.join(' ')));
    }
    const run = element('a', 'Conferir execução ↗');
    run.href = 'https://github.com/aldenirfilho/realmetaverso/actions/runs/' + latest.run;
    run.rel = 'noreferrer noopener';
    const info = element('p', 'Modelo ' + model + ' · Rodada de ' + stamp(latest.utc) +
      ' · Boletim de ' + stamp(latest.bulletin) + ' · ', 'small');
    info.append(run);
    const grid = element('div', null, 'ia-grid');
    grid.id = 'ia-perfis';
    for (const [i, id] of order.entries()) {
      const card = element('article', null, 'ia-perfil');
      card.id = 'ia-' + id.replaceAll('_', '-');
      const label = catalog[id];
      const code = latest.results[id];
      const ready = matches && !late && !!code;
      const state = !code ? 'Falha' : !matches ? 'Outra edição' : late ? 'Atrasada' : 'Válida';
      const reason = !code ? reasons[latest.errors[id]] : 'Sem sugestão válida para esta edição.';
      card.append(element('span', state, ready ? 'ia-valida' : 'ia-pausa'),
        element('h3', String(i + 1).padStart(2, '0') + ' · ' + label.name),
        element('p', ready ? label.choices[code] : reason));
      grid.append(card);
    }
    children.push(info, grid);
    box.replaceChildren(...children);
  }

  let latestDoc, activeRead, lastRecord, generation = 0;
  function init(doc, onChange) {
    const sequence = ++generation;
    if (latestDoc === doc && lastRecord && lastRecord.data) {
      draw(doc, lastRecord, lastRecord.catalog);
      return lastRecord;
    }
    latestDoc = doc;
    lastRecord = null;
    const pending = {state: 'loading'};
    draw(doc, pending);
    // A página primeiro abre a cópia interna e depois recebe o boletim remoto.
    // Reutilizar a leitura em curso impede duplicações e corridas entre as duas.
    if (!activeRead) {
      activeRead = read().catch(() => ({state: 'offline'})).finally(() => { activeRead = null; });
    }
    activeRead.then(payload => {
      if (generation !== sequence) return;
      let record = {state: payload.state || 'invalid'};
      try {
        if (payload.text && payload.text.length <= 100000) {
          const catalog = JSON.parse(get('perfis-ia').textContent);
          const ids = Object.keys(doc.agents);
          const data = JSON.parse(payload.text);
          if (ids.length === 10 && fields(catalog, ids) && ids.every(id => typeof catalog[id]?.name === 'string' &&
              ['A', 'B', 'C'].every(c => typeof catalog[id].choices?.[c] === 'string')) &&
              valid(data, ids, catalog)) record = {state: 'valid', data, catalog};
        }
      } catch {
        record = {state: 'invalid'};
      }
      lastRecord = record;
      draw(doc, record, record.catalog);
      onChange(record);
    });
    return pending;
  }
  window.egideIA = Object.freeze({init, statusText});
})();
