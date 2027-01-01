/* VIGIA DARK 360X — read-only public editions, no user data or persistent state. */
(function () {
  "use strict";

  const LAUNCH = "2027-01-01";
  const ZONE = "America/Fortaleza";
  const RAW = "https://raw.githubusercontent.com/aldenirfilho/realmetaverso/edicoes-vigia-dark-360x/vigia-dark-360x/edicoes/";
  const MAX_BYTES = 512 * 1024;
  const MAX_EDITIONS = 1800;
  const HOSTS = new Set([
    "www.cisa.gov", "cisa.gov", "nvd.nist.gov", "www.nist.gov", "csrc.nist.gov",
    "digital.nhs.uk", "www.gov.br", "cert.br", "www.cert.br", "cartilha.cert.br",
    "cloud.google.com", "www.enisa.europa.eu", "enisa.europa.eu", "op.europa.eu",
    "www.ncsc.gov.uk", "www.cyber.gc.ca", "www.cyber.gov.au",
    "hhscyber.hhs.gov", "www.hhs.gov"
  ]);
  const PRIORITIES = ["alta", "moderada", "informativa"];
  const STATUSES = ["verificado", "sem_novidades_confirmadas", "verificacao_incompleta"];
  const DATE_TYPES = ["publicada", "consultada", "incluida_kev"];
  const labels = {
    pt: {
      priority: {alta: "Prioridade editorial alta", moderada: "Prioridade editorial moderada", informativa: "Informativa"},
      status: {verificado: "Fontes verificadas", sem_novidades_confirmadas: "Sem novidades confirmadas", verificacao_incompleta: "Verificação incompleta"},
      types: {publicada: "Publicação", consultada: "Consulta", incluida_kev: "Inclusão no KEV"},
      edition: "Edição", defense: "Ação defensiva", live: "Arquivo público consultado.",
      offline: "Arquivo remoto indisponível ou inválido. Exibindo a edição local de referência.",
      invalid: "Não foi possível carregar esta data. A edição abaixo permanece identificada pela sua data original.",
      unavailableDate: "A data solicitada não está no arquivo verificado. Exibindo a edição disponível indicada abaixo.",
      loading: "Consultando arquivo público…", zone: "horário de Fortaleza", source: "Fontes oficiais",
    },
    en: {
      priority: {alta: "High editorial priority", moderada: "Moderate editorial priority", informativa: "Informational"},
      status: {verificado: "Verified sources", sem_novidades_confirmadas: "No confirmed developments", verificacao_incompleta: "Incomplete verification"},
      types: {publicada: "Published", consultada: "Consulted", incluida_kev: "KEV inclusion"},
      edition: "Edition", defense: "Defensive action", live: "Public archive retrieved.",
      offline: "Public archive unavailable or invalid. Showing the local reference edition.",
      invalid: "This date could not be loaded. The edition below retains its original date.",
      unavailableDate: "The requested date is not in the verified archive. Showing the available edition identified below.",
      loading: "Retrieving public archive…", zone: "Fortaleza time", source: "Official sources",
    }
  };

  function today() {
    const p = new Intl.DateTimeFormat("en-CA", {timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit"}).formatToParts();
    const get = type => p.find(x => x.type === type).value;
    return get("year") + "-" + get("month") + "-" + get("day");
  }
  function dateOK(value, max) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value > max) return false;
    const d = new Date(value + "T00:00:00Z");
    return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === value;
  }
  function keys(value, expected) {
    return !!value && Object.getPrototypeOf(value) === Object.prototype &&
      Object.keys(value).length === expected.length && expected.every(k => Object.prototype.hasOwnProperty.call(value,k));
  }
  function string(value, max) {
    return typeof value === "string" && value.length >= 1 && value.length <= max &&
      value.trim() === value && !/[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value);
  }
  function bilingual(value, max) {
    return keys(value, ["pt","en"]) && string(value.pt,max) && string(value.en,max);
  }
  function official(url) {
    if (!string(url, 1000)) return false;
    try {
      const u = new URL(url);
      return u.protocol === "https:" && !u.username && !u.password && !u.port &&
        !u.search && !u.hash && HOSTS.has(u.hostname) && url.startsWith("https://" + u.hostname + "/");
    } catch (_) { return false; }
  }
  function indexOK(rows, max = today()) {
    return Array.isArray(rows) && rows.length > 0 && rows.length <= MAX_EDITIONS &&
      rows.every((row, i) => keys(row, ["data","titulo"]) &&
        dateOK(row.data,max) && row.data >= LAUNCH && bilingual(row.titulo,180) &&
        (i === 0 || rows[i-1].data > row.data));
  }
  function editionOK(d, expectedDate, max = today()) {
    if (!keys(d, ["schema","data","horario","fuso","status","nota","itens"]) || d.schema !== 1 ||
        d.data !== expectedDate || !dateOK(d.data,max) || d.data < LAUNCH || d.fuso !== ZONE ||
        typeof d.horario !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.horario) ||
        !STATUSES.includes(d.status) || !bilingual(d.nota,900) ||
        !Array.isArray(d.itens) || d.itens.length > 10 ||
        (d.status === "verificado" && !d.itens.length) ||
        (d.status === "sem_novidades_confirmadas" && d.itens.length)) return false;
    const ids = new Set();
    return d.itens.every(item => {
      if (!keys(item, ["id","prioridade","titulo","resumo","defesa","fontes"]) ||
          typeof item.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id) ||
          item.id.length > 100 || ids.has(item.id) ||
          !PRIORITIES.includes(item.prioridade) || !bilingual(item.titulo,180) ||
          !bilingual(item.resumo,1000) || !bilingual(item.defesa,1000) ||
          !Array.isArray(item.fontes) || item.fontes.length < 1 || item.fontes.length > 5) return false;
      ids.add(item.id);
      const urls = new Set();
      return item.fontes.every(s => {
        if (!keys(s, ["nome","data","tipo_data","url"]) ||
            !string(s.nome,110) || !dateOK(s.data,d.data) ||
            !DATE_TYPES.includes(s.tipo_data) || !official(s.url) || urls.has(s.url)) return false;
        urls.add(s.url);
        return true;
      });
    });
  }

  async function read(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(url, {
        credentials: "omit", cache: "no-store", redirect: "error",
        referrerPolicy: "no-referrer", signal: controller.signal
      });
      if (!response.ok || Number(response.headers.get("content-length")) > MAX_BYTES) throw Error("response");
      const reader = response.body && response.body.getReader ? response.body.getReader() : null;
      let content;
      if (reader) {
        let length = 0;
        const chunks = [];
        try {
          while (true) {
            const {done,value} = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > MAX_BYTES) throw Error("payload size");
            chunks.push(value);
          }
          const bytes = new Uint8Array(length);
          let offset = 0;
          for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.length; }
          content = new TextDecoder("utf-8",{fatal:true}).decode(bytes);
        } finally {
          await reader.cancel().catch(() => {});
        }
      } else {
        content = await response.text();
        if (new TextEncoder().encode(content).byteLength > MAX_BYTES) throw Error("payload size");
      }
      return JSON.parse(content);
    } finally { clearTimeout(timeout); }
  }

  // Export validation for deterministic Node tests; browsers use only the DOM below.
  if (typeof module === "object" && module.exports) {
    module.exports = {dateOK, indexOK, editionOK, official};
    return;
  }
  const section = document.getElementById("boletins");
  if (!section || !document.currentScript) return;
  const LOCAL = new URL("edicoes/",document.currentScript.src).href;
  const lang = document.documentElement.lang.startsWith("en") ? "en" : "pt";
  const tr = labels[lang];
  const picker = section.querySelector("[data-bulletin-date]");
  const tools = section.querySelector("[data-bulletin-tools]");
  const message = section.querySelector("[data-bulletin-update]");
  const result = section.querySelector("[data-bulletin-edition]");
  if (!picker || !tools || !message || !result) return;
  let generation = 0;
  let currentDate = LAUNCH;

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function displayDate(s) {
    return lang === "en" ? s : s.split("-").reverse().join("/");
  }
  function timestamp(s) {
    const element = node("time",displayDate(s));
    element.dateTime = s;
    return element;
  }
  function render(d) {
    const heading = node("div",undefined,"bulletin-summary");
    const title = node("h3");
    title.append(tr.edition + " · ",timestamp(d.data));
    const pill = node("p",tr.status[d.status],"tag");
    if (d.status === "verificacao_incompleta") pill.classList.add("warn");
    heading.append(title,pill,node("p",d.horario + " · " + tr.zone,"bulletin-meta"),node("p",d.nota[lang]));
    const cards = node("div",undefined,"bulletin-grid");
    for (const item of d.itens) {
      const card = node("article",undefined,"card bulletin-card");
      const p = node("p",tr.priority[item.prioridade],"tag");
      if (item.prioridade === "alta") p.classList.add("danger");
      if (item.prioridade === "moderada") p.classList.add("warn");
      const mitigation = node("p");
      mitigation.append(node("strong",tr.defense + ": "),item.defesa[lang]);
      const list = node("ul",undefined,"bulletin-sources");
      for (const s of item.fontes) {
        const row = node("li");
        const a = node("a",s.nome);
        a.href = s.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        row.append(a," · " + tr.types[s.tipo_data] + " ",timestamp(s.data));
        list.append(row);
      }
      card.append(p,node("h4",item.titulo[lang]),node("p",item.resumo[lang]),mitigation,node("p",tr.source,"bulletin-source-label"),list);
      cards.append(card);
    }
    result.replaceChildren(heading,cards);
    currentDate = d.data;
  }

  function shareDate(value) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("data",value);
      url.hash = "boletins";
      window.history.replaceState(null,"",url.href);
    } catch (_) { /* Local preview may restrict history changes. */ }
  }

  async function showDate(value, base, max, share = false) {
    if (!dateOK(value,max) || value < LAUNCH) return;
    const request = ++generation;
    message.textContent = tr.loading;
    try {
      let actual = base;
      let edition;
      try {
        edition = await read(base + value + ".json");
        if (!editionOK(edition,value,max)) throw Error("schema");
      } catch (error) {
        if (base !== RAW || value !== LAUNCH) throw error;
        actual = LOCAL;
        edition = await read(LOCAL + LAUNCH + ".json");
        if (!editionOK(edition,LAUNCH,max)) throw Error("schema");
      }
      if (request !== generation) return;
      render(edition);
      picker.value = edition.data;
      message.textContent = actual === RAW ? tr.live : tr.offline;
      if (share) shareDate(edition.data);
      return true;
    } catch (_) {
      if (request !== generation) return;
      // Keep the clearly dated inline reference (or previously validated edition).
      picker.value = currentDate;
      message.textContent = tr.invalid;
    }
  }

  async function init() {
    message.textContent = tr.loading;
    const max = today();
    let rows, base = RAW;
    try {
      rows = await read(RAW + "indice.json");
      if (!indexOK(rows,max)) throw Error("schema");
    } catch (_) {
      base = LOCAL;
      try {
        rows = await read(LOCAL + "indice.json");
        if (!indexOK(rows,max)) throw Error("schema");
      } catch (_) {
        message.textContent = tr.offline;
        return;
      }
    }
    const options = rows.map(row => {
      const option = node("option",displayDate(row.data) + " — " + row.titulo[lang]);
      option.value = row.data;
      return option;
    });
    // Inline launch edition always remains selectable, even when archive windows are pruned.
    if (!rows.some(row => row.data === LAUNCH)) {
      const option = node("option",displayDate(LAUNCH));
      option.value = LAUNCH;
      options.push(option);
    }
    picker.replaceChildren(...options);
    tools.hidden = false;
    const baseFor = value => value === LAUNCH && !rows.some(row => row.data === LAUNCH) ? LOCAL : base;
    picker.addEventListener("change", () => showDate(picker.value, baseFor(picker.value), max, true));
    const query = new URLSearchParams(window.location.search);
    const asked = query.getAll("data");
    const accepted = asked.length === 1 && dateOK(asked[0],max) &&
      (asked[0] === LAUNCH || rows.some(row => row.data === asked[0]));
    const target = accepted ? asked[0] : rows[0].data;
    picker.value = target;
    // Remote launch edition may include corrections; local data remains the fallback.
    const loaded = await showDate(target,baseFor(target),max);
    if (asked.length && !accepted && loaded) message.textContent += " " + tr.unavailableDate;
  }

  init().catch(() => { message.textContent = tr.offline; });
})();
