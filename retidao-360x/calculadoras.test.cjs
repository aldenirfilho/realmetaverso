'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load the browser file in a Node VM regardless of package.json module type.
const source = fs.readFileSync(path.join(__dirname, 'calculadoras.js'), 'utf8');
const scope = { module: { exports: {} } };
vm.runInNewContext(source, scope, { filename: 'calculadoras.js', timeout: 1000 });
const { fairPrice, remuneration, distributeBudget, evidenceReview, CATEGORIES, PILLARS } = scope.module.exports;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, String(actual));
const plain = o => JSON.parse(JSON.stringify(o));
const code = name => err => err && err.code === name;

const priceInputs = { material: 40, labor: 20, overhead: 10, reserve: 5, fee: 8, margin: 15 };

test('price: explicitly separates operational cost, fees, reserve and target gross-price margin', () => {
  const r = fairPrice(priceInputs);
  close(r.cost, 70);
  close(r.breakEven, 70 / .92);
  close(r.coveragePrice, 75 / .92);
  close(r.sustainablePrice, 75 / .77);
  close(r.sustainablePrice * .77, r.coveredCost);
});

test('price: without fee, margin or reserve, cost equals modeled price', () => {
  const r = fairPrice({ material: 23.45, labor: 0, overhead: 0, reserve: 0, fee: 0, margin: 0 });
  close(r.sustainablePrice, 23.45);
  close(r.breakEven, 23.45);
});

test('price: rejects invalid values and invalid combined percentages', () => {
  assert.throws(() => fairPrice({ ...priceInputs, material: -1 }), code('money'));
  assert.throws(() => fairPrice({ ...priceInputs, overhead: NaN }), code('money'));
  assert.throws(() => fairPrice({ ...priceInputs, reserve: 0.001 }), code('precision'));
  assert.throws(() => fairPrice({ ...priceInputs, fee: 100 }), code('percentage'));
  assert.throws(() => fairPrice({ ...priceInputs, fee: 85, margin: 15 }), code('price_total'));
  assert.throws(() => fairPrice({ ...priceInputs, fee: 90, margin: 20 }), code('price_total'));
  assert.throws(() => fairPrice({ ...priceInputs, material: 0, labor: 0, overhead: 0 }), code('price_zero'));
});

const payInputs = { floor: 1800, market: 2300, living: 2200, deductions: 10, gross: 2000, benefits: 400 };

test('remuneration: converts net living budget to estimated gross and uses largest planning reference', () => {
  const r = remuneration(payInputs);
  close(r.livingGross, 2200 / .9);
  close(r.reference, 2200 / .9);
  close(r.floorGap, 0);
  close(r.planningGap, 2200 / .9 - 2000);
  assert.equal(r.benefits, 400);
});

test('remuneration: benefits do not offset a shortfall to the supplied wage floor', () => {
  const a = remuneration({ ...payInputs, gross: 1500, benefits: 1000 });
  const b = remuneration({ ...payInputs, gross: 1500, benefits: 0 });
  close(a.floorGap, 300);
  close(a.floorGap, b.floorGap);
  close(a.planningGap, b.planningGap);
});

test('remuneration: clamps gaps at zero and validates reference/percentage fields', () => {
  const r = remuneration({ ...payInputs, gross: 10000 });
  assert.equal(r.planningGap, 0);
  assert.throws(() => remuneration({ ...payInputs, floor: 0 }), code('money'));
  assert.throws(() => remuneration({ ...payInputs, market: Infinity }), code('money'));
  assert.throws(() => remuneration({ ...payInputs, deductions: 100 }), code('percentage'));
  assert.throws(() => remuneration({ ...payInputs, gross: '' }), code('money'));
});

const weights = { environment: 15, sport: 10, education: 20, technology: 15, product: 25, humanitarian: 15 };

test('allocation: exact cents and categories; no hidden mandatory weight', () => {
  const r = plain(distributeBudget(10000, weights));
  assert.deepEqual(r, { environment: 1500, sport: 1000, education: 2000, technology: 1500, product: 2500, humanitarian: 1500 });
  assert.deepEqual(Object.keys(r), Array.from(CATEGORIES));
  const only = distributeBudget(12.34, { environment: 0, sport: 0, education: 0, technology: 0, product: 100, humanitarian: 0 });
  assert.equal(only.product, 12.34);
  assert.equal(only.environment, 0);
});

test('allocation: smallest budgets still sum exactly to budget cents', () => {
  for (const b of [.01, .02, .05, 3.31, 999.99, 1000000000]) {
    const output = distributeBudget(b, weights);
    assert.equal(Object.values(output).reduce((s, v) => s + Math.round(v * 100), 0), Math.round(b * 100));
  }
  const thirds = distributeBudget(.02, { environment: 33.33, sport: 33.33, education: 33.34, technology: 0, product: 0, humanitarian: 0 });
  assert.equal(thirds.education, .01);
});

test('allocation: rejects totals other than 100 and invalid weights/budget', () => {
  assert.throws(() => distributeBudget(100, { ...weights, education: 21 }), code('budget_total'));
  assert.throws(() => distributeBudget(100, { ...weights, technology: -.01 }), code('percentage'));
  assert.throws(() => distributeBudget(100, { ...weights, sport: 10.001 }), code('precision'));
  assert.throws(() => distributeBudget(-10, weights), code('money'));
  assert.throws(() => distributeBudget(10, undefined), code('percentage'));
});

const allDocumented = Object.fromEntries(Array.from(PILLARS).map(key => [key, 'documented']));

test('evidence: documented evidence allows only review and cannot issue recognition', () => {
  const r = evidenceReview(allDocumented, 'none_known');
  assert.equal(r.status, 'review_only');
  assert.equal(r.pending.length, 0);
  assert.equal(r.recognitionIssued, false);
});

test('evidence: even complete stated documentation cannot offset an unresolved critical risk', () => {
  for (const s of ['unresolved', 'confirmed']) {
    const r = evidenceReview(allDocumented, s);
    assert.equal(r.status, 'critical');
    assert.equal(r.recognitionIssued, false);
  }
  assert.equal(evidenceReview(allDocumented, 'not_assessed').status, 'critical_unknown');
});

test('evidence: distinguish unverified reports, contested and missing evidence without a score', () => {
  const r = evidenceReview({ ...allDocumented, work: 'reported', suppliers: 'contested', impact: 'not_evaluated' }, 'none_known');
  assert.equal(r.status, 'pending');
  assert.deepEqual(Array.from(r.pending), ['work', 'suppliers', 'impact']);
  assert.equal(Object.prototype.hasOwnProperty.call(r, 'score'), false);
  assert.throws(() => evidenceReview({ ...allDocumented, work: 'approved' }, 'none_known'), code('review'));
  assert.throws(() => evidenceReview(allDocumented, 'invalid'), code('review'));
});

// Minimal DOM simulation for script mounting and event handlers, not a real browser/rendering test.
class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.listeners = {};
    this.attributes = {};
    this.value = '';
    this.contents = '';
  }
  append(...children) {
    children.forEach(child => {
      if (this.tag === 'select' && this.children.length === 0 && child.tag === 'option') this.value = child.value;
      this.children.push(child);
    });
  }
  replaceChildren(...children) {
    this.children = children;
    this.contents = '';
  }
  set textContent(value) {
    this.replaceChildren();
    this.contents = String(value);
  }
  get textContent() {
    return this.contents + this.children.map(child => child.textContent).join(' ');
  }
  get valueAsNumber() {
    return this.value === '' ? NaN : Number(this.value);
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  addEventListener(name, callback) {
    (this.listeners[name] ||= []).push(callback);
  }
  dispatch(name) {
    let prevented = false;
    (this.listeners[name] || []).forEach(fn => fn({ preventDefault: () => { prevented = true; } }));
    return prevented;
  }
  find(predicate) {
    return [this, ...this.children.flatMap(child => child.find(predicate))].filter(predicate);
  }
}

function simulatedDom(lang) {
  const host = new Element('div');
  host.id = 'calculadoras';
  const document = {
    documentElement: { lang }, readyState: 'complete',
    getElementById: id => host.find(el => el.id === id)[0] || null,
    createElement: tag => new Element(tag)
  };
  vm.runInNewContext(source, { document }, { filename: 'calculadoras.js', timeout: 1000 });
  return {
    cards: host.find(el => el.className === 'calc-card'),
    form: i => host.find(el => el.tag === 'form')[i],
    result: i => host.find(el => el.className === 'calc-result')[i],
    find: document.getElementById,
    host
  };
}

test('DOM simulation: PT mounts four forms, responds to submit/change and protects against invalid inputs', () => {
  const d = simulatedDom('pt-BR');
  assert.equal(d.cards.length, 4);
  assert.match(d.host.textContent, /Preço digno do produto/);
  assert.equal(d.form(0).dispatch('submit'), true);
  assert.match(d.result(0).textContent, /97,40/);
  d.find('pricing-fee').value = '100';
  d.form(0).dispatch('input');
  assert.match(d.result(0).textContent, /Valores alterados/);
  d.form(0).dispatch('submit');
  assert.match(d.result(0).textContent, /inferiores a 100%/);
  assert.equal(d.form(1).dispatch('submit'), true);
  assert.match(d.result(1).textContent, /444,44/);
  assert.equal(d.form(2).dispatch('submit'), true);
  assert.match(d.result(2).textContent, /1\.500,00/);
  d.find('evidence-critical').value = 'confirmed';
  assert.equal(d.form(3).dispatch('submit'), true);
  assert.match(d.result(3).textContent, /Prioridade crítica/);
  assert.equal(d.result(3).attributes.role, 'status');
});

test('DOM simulation: English labels and default qualitative gate render correctly', () => {
  const d = simulatedDom('en');
  assert.equal(d.cards.length, 4);
  assert.match(d.host.textContent, /Dignified product pricing/);
  d.form(0).dispatch('submit');
  assert.match(d.result(0).textContent, /97\.40/);
  d.form(3).dispatch('submit');
  assert.match(d.result(3).textContent, /Critical risks unassessed/);
  assert.match(d.result(3).textContent, /No honor score/);
});
