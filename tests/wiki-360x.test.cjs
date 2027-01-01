"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("Wiki search ignores accents, filters categories and resets", () => {
  const handlers = {};
  const form = { hidden: true, addEventListener: (n, f) => { handlers["form:" + n] = f; } };
  const input = { value: "", addEventListener: (n, f) => { handlers["input:" + n] = f; } };
  const category = { value: "", addEventListener: (n, f) => { handlers["category:" + n] = f; } };
  const count = { dataset: { label: "verbetes" }, textContent: "" };
  const cards = [
    { textContent: "A Honra Acima do Poder", dataset: { category: "Axiomas" } },
    { textContent: "Códice Vivo", dataset: { category: "Obras" } }
  ];
  const doc = {
    querySelector: (s) => ({ "[data-filter]": form, "#query": input, "#category": category, "#count": count }[s]),
    querySelectorAll: () => cards
  };
  const script = fs.readFileSync(path.join(__dirname, "../wiki/wiki.js"), "utf8");
  vm.runInNewContext(script, { document: doc, requestAnimationFrame: f => f() });
  assert.equal(form.hidden, false);
  assert.equal(count.textContent, "2 / 2 verbetes");
  input.value = "codice vivo"; handlers["input:input"]();
  assert.equal(cards[0].hidden, true);
  assert.equal(cards[1].hidden, false);
  category.value = "Axiomas"; handlers["category:change"]();
  assert.equal(count.textContent, "0 / 2 verbetes");
  input.value = ""; category.value = ""; handlers["form:reset"]();
  assert.equal(count.textContent, "2 / 2 verbetes");
  let prevented = false;
  handlers["form:submit"]({preventDefault(){prevented = true;}});
  assert.equal(prevented, true);
});
