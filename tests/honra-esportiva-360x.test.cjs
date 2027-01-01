'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

for (const prefix of ['', 'en/']) {
  test(`THD: cálculo, evidências e salvaguardas (${prefix || 'pt-BR'})`, () => {
    const html = readFileSync(join(__dirname, '..', prefix, 'honra-esportiva-360x/index.html'), 'utf8');
    const source = html.match(/const evaluate=[\s\S]*?\n};/);
    assert.ok(source, 'função de avaliação presente');
    const evaluate = vm.runInNewContext(source[0] + '\nevaluate;');
    const all = [true, true, true];
    const period = '2026-27';
    const verify = (result, score, status, seal) => {
      assert.equal(result.score, score);
      assert.equal(result.status, status);
      assert.equal(result.seal, seal);
    };
    verify(evaluate([88, 84, 92], all, false, period), 88, 'excellent', true);
    verify(evaluate([100, 100, 55], all, false, period), 85, 'alert', false);
    verify(evaluate([80, 80, 80], all, true, period), 80, 'reviewalert', false);
    verify(evaluate([95, 95, 79], all, false, period), 269 / 3, 'consistent', false);
    verify(evaluate([88, 84, 92], [true, false, true], false, period), null, 'missing', false);
    verify(evaluate([88, 84, 92], all, false, '  '), null, 'missing', false);
    verify(evaluate([101, 84, 92], all, false, period), null, 'missing', false);
    verify(evaluate([0, 0, 60], all, false, period), 20, 'critical', false);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, 'IDs HTML únicos');
  });
}
