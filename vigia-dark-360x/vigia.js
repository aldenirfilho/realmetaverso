/* VIGIA DARK 360X — progressive, local-only interaction; no network or persistence. */
(() => {
  "use strict";
  const root = document.documentElement;
  const english = /^(en)(?:-|$)/i.test(root.lang || "");
  const tr = (pt, en) => english ? en : pt;
  const normalize = value => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .trim();

  const cards = Array.from(document.querySelectorAll("[data-threat]"));
  const filters = Array.from(document.querySelectorAll("[data-filter]"));
  const search = document.querySelector("[data-search]");
  const filterStatus = document.querySelector("[data-filter-status], [data-results]");
  let selected = "all";
  const filterPanel = document.querySelector(".filters");
  if (filterPanel && cards.length) filterPanel.hidden = false;

  function isAll(category) {
    return ["", "*", "all", "todos", "todas"].includes(normalize(category));
  }

  function filterAtlas() {
    const query = normalize(search && search.value);
    const requested = normalize(selected);
    let count = 0;
    for (const card of cards) {
      const category = normalize(card.getAttribute("data-category") || card.getAttribute("data-threat"));
      const categories = category.split(/[,;|\s]+/);
      const content = normalize(card.textContent + " " + category);
      const matchesCategory = isAll(requested) || category === requested || categories.includes(requested);
      const matchesText = query.split(/\s+/).every(part => content.includes(part));
      const visible = matchesCategory && matchesText;
      card.hidden = !visible;
      if (visible) count++;
    }
    if (filterStatus) {
      filterStatus.setAttribute("role", "status");
      filterStatus.textContent = tr(
        `${count} de ${cards.length} ameaças exibidas.`,
        `${count} of ${cards.length} threats shown.`
      );
    }
  }

  if (cards.length && filters.length) {
    const initial = filters.find(button => button.getAttribute("aria-pressed") === "true") ||
      filters.find(button => isAll(button.getAttribute("data-filter"))) || filters[0];
    selected = initial.getAttribute("data-filter") || "all";
    for (const button of filters) {
      button.setAttribute("aria-pressed", String(button === initial));
      button.addEventListener("click", event => {
        if (button.tagName === "A") event.preventDefault();
        selected = button.getAttribute("data-filter") || "all";
        for (const other of filters) other.setAttribute("aria-pressed", String(other === button));
        filterAtlas();
      });
    }
  }
  if (cards.length && search) search.addEventListener("input", filterAtlas);
  if (cards.length && (filters.length || search || filterStatus)) filterAtlas();

  const checks = Array.from(new Set(Array.from(document.querySelectorAll("[data-check]"))
    .map(element => element.matches('input[type="checkbox"]') ? element : element.querySelector('input[type="checkbox"]'))
    .filter(Boolean)));
  const meters = Array.from(document.querySelectorAll("[data-progress]"));
  const checklistStatus = document.querySelector("[data-check-status]");
  function updateChecklist() {
    const complete = checks.filter(check => check.checked).length;
    const total = checks.length;
    const result = tr(`${complete} de ${total} concluídos`, `${complete} of ${total} completed`);
    for (const meter of meters) {
      if (meter.tagName === "PROGRESS") {
        meter.max = Math.max(1, total);
        meter.value = complete;
        meter.setAttribute("aria-label", result);
      } else {
        meter.textContent = result;
        meter.setAttribute("role", "status");
      }
    }
    if (checklistStatus && !meters.includes(checklistStatus)) {
      checklistStatus.setAttribute("role", "status");
      checklistStatus.textContent = result;
    }
  }
  // Browser form-state restoration is not used for this checklist.
  for (const check of checks) {
    check.autocomplete = "off";
    check.checked = false;
    check.addEventListener("change", updateChecklist);
  }
  for (const reset of document.querySelectorAll("[data-reset]")) {
    reset.hidden = false;
    reset.addEventListener("click", event => {
      event.preventDefault();
      for (const check of checks) check.checked = false;
      updateChecklist();
    });
  }
  if (checks.length) updateChecklist();
})();
