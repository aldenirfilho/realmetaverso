"use strict";
(() => {
  const page = document.documentElement;
  const en = page.lang === "en";
  const t = (pt, english) => en ? english : pt;
  const $ = (id) => document.getElementById(id);
  const rows = Array.from(document.querySelectorAll(".portal[data-url]"));
  const auditPath = page.dataset.audit;
  const checklistKey = "farol-360x-checklist-v1";
  const filters = { search: $("portal-search"), status: $("portal-status") };
  const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();

  function filterRows() {
    const query = normalize(filters.search.value.trim());
    const choice = filters.status.value;
    let visible = 0;
    rows.forEach((row) => {
      const searchText = normalize(row.dataset.search || row.textContent);
      const matches = (!query || searchText.includes(query)) &&
        (choice === "all" || row.dataset.status === choice);
      row.hidden = !matches;
      if (matches) visible++;
    });
    $("result-count").textContent = t(`${visible} de ${rows.length}`, `${visible} of ${rows.length}`);
    $("empty-result").hidden = visible !== 0;
  }
  filters.search.addEventListener("input", filterRows);
  filters.status.addEventListener("change", filterRows);
  // Filters are hidden without JavaScript; public links stay available.
  $("directory-controls").hidden = false;
  filterRows();

  function showAuditNote(kind, message) {
    $("audit-note").dataset.kind = kind;
    $("audit-message").textContent = message;
  }
  function updateStats(report) {
    const checks = new Map(report.checks.filter((check) => check && typeof check.url === "string" &&
      typeof check.ok === "boolean").map((check) => [check.url, check]));
    let reviewed = 0;
    let accessible = 0;
    let problems = 0;
    rows.forEach((row) => {
      const check = checks.get(row.dataset.url);
      const status = row.querySelector(".status");
      const detail = row.querySelector(".audit-detail");
      if (!check) return;
      reviewed++;
      const http = Number.isInteger(check.status) ? `HTTP ${check.status}` : "";
      if (check.ok) {
        accessible++;
        row.dataset.status = "good";
        status.dataset.kind = "good";
        status.textContent = http || t("Acessível", "Reachable");
      } else {
        problems++;
        row.dataset.status = "bad";
        status.dataset.kind = "bad";
        status.textContent = http || t("Sem resposta", "Unconfirmed response");
      }
      if (check.final_url && check.final_url !== check.url) {
        detail.textContent = t("Redirecionamento detectado", "Redirect detected");
        detail.title = check.final_url;
      } else if (check.error) {
        detail.textContent = String(check.error).slice(0, 110);
      }
    });
    $("portals-value").textContent = `${reviewed}/${rows.length}`;
    $("accessible-value").textContent = String(accessible);
    $("problem-value").textContent = String(problems);
    const validMap = (item) => item && item.ok === true && Number.isInteger(item.count) && item.count >= 0;
    const sitemap = report.sitemaps?.realmetaverso || report.sitemap;
    const medicalSitemap = report.sitemaps?.aldenirmed89;
    $("sitemap-value").textContent = validMap(sitemap) ? String(sitemap.count) : "—";
    $("sitemap-amed-value").textContent = validMap(medicalSitemap) ? String(medicalSitemap.count) : "—";
    // Legacy snapshots leave newly monitored routes unmeasured, not failed.
    const wikiRows = rows.filter((row) => row.dataset.wiki === "true");
    const wikiMeasured = wikiRows.filter((row) => checks.has(row.dataset.url));
    const wikiReachable = wikiMeasured.filter((row) => checks.get(row.dataset.url).ok);
    $("wiki-checked-value").textContent = `${wikiMeasured.length}/${wikiRows.length}`;
    $("wiki-reachable-value").textContent = wikiMeasured.length
      ? `${wikiReachable.length}/${wikiMeasured.length}` : "—";
    const wikiListed = report.wiki?.sitemap_listed_routes;
    const wikiListingConfirmed = validMap(sitemap) && validMap(medicalSitemap) &&
      Number.isInteger(wikiListed) && wikiListed >= 0 && wikiListed <= wikiRows.length;
    $("wiki-listed-value").textContent = wikiListingConfirmed ? `${wikiListed}/${wikiRows.length}` : "—";
    const when = Date.parse(report.generated_at);
    const now = Date.now();
    if (!Number.isFinite(when) || when > now + 5 * 60 * 1000) {
      showAuditNote("bad", t("Snapshot sem data válida. Não interprete os resultados como atuais.",
        "Snapshot has no valid date. Do not interpret these results as current."));
    } else {
      const auditDate = new Intl.DateTimeFormat(en ? "en-GB" : "pt-BR", {
        dateStyle: "medium", timeStyle: "short", timeZone: "America/Fortaleza"
      }).format(when);
      const age = now - when;
      if (age > 48 * 60 * 60 * 1000) {
        showAuditNote("bad", t(`Snapshot desatualizado · ${auditDate} (Fortaleza). Execute nova auditoria.`,
          `Stale snapshot · ${auditDate} (Fortaleza). Run a new audit.`));
      } else if (problems > 0 || reviewed !== rows.length || !validMap(sitemap) || !validMap(medicalSitemap) ||
          !wikiListingConfirmed || wikiListed !== wikiRows.length) {
        showAuditNote("warning", t(`Última coleta · ${auditDate} (Fortaleza). Há itens sem leitura ou para revisar.`,
          `Last collection · ${auditDate} (Fortaleza). Some items need review or are not measured.`));
      } else {
        showAuditNote("good", t(`Última coleta · ${auditDate} (Fortaleza). Sem falhas HTTP nesta amostra.`,
          `Last collection · ${auditDate} (Fortaleza). No HTTP failures in this sample.`));
      }
    }
    filterRows();
  }
  fetch(auditPath, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("snapshot unavailable");
      return response.json();
    })
    .then((report) => {
      if (!report || !Array.isArray(report.checks)) throw new Error("invalid snapshot");
      updateStats(report);
    })
    .catch(() => showAuditNote("bad", t("Coleta indisponível. Os endereços continuam acessíveis pela lista; os estados permanecem não confirmados.",
      "Snapshot unavailable. Open addresses from the list; their status remains unconfirmed.")));

  const checklist = Array.from(document.querySelectorAll(".check-list input[type=checkbox]"));
  const progress = $("check-progress");
  const checkLabel = $("check-label");
  function syncChecks() {
    const done = checklist.filter((input) => input.checked).length;
    progress.value = done;
    checkLabel.textContent = t(`${done} de ${checklist.length} concluídas`, `${done} of ${checklist.length} completed`);
    try {
      localStorage.setItem(checklistKey, JSON.stringify(checklist.filter((input) => input.checked).map((input) => input.value)));
    } catch (_) { /* Private browsing can block storage. */ }
  }
  try {
    const stored = JSON.parse(localStorage.getItem(checklistKey) || "[]");
    if (Array.isArray(stored)) checklist.forEach((input) => { input.checked = stored.includes(input.value); });
  } catch (_) { /* Ignore corrupt or inaccessible storage. */ }
  checklist.forEach((input) => input.addEventListener("change", syncChecks));
  $("reset-checklist").addEventListener("click", () => {
    checklist.forEach((input) => { input.checked = false; });
    syncChecks();
  });
  syncChecks();
})();
