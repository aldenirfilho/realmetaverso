const test = require("node:test");
const assert = require("node:assert/strict");
require("../dist/expansion-data.js");
const {createCircuit} = require("../dist/season.js");
const data = globalThis.ArenaExpansion;
const engine = createCircuit(data);
const initial = engine.start();

test("a temporada completa equivale a seis avanços e uma recarga em cada prova", () => {
  let partial = initial;
  for (let i = 1; i <= 6; i++) {
    partial = engine.normalize(JSON.stringify(engine.transition(partial, "next")));
    assert.equal(partial.stage, i);
    assert.equal(engine.results(partial).races.length, i);
  }
  const complete = engine.transition(initial, "all");
  assert.deepEqual(engine.results(partial), engine.results(complete));
  assert.deepEqual(engine.transition(complete, "next"), complete);
  assert.equal(initial.stage, 0);
});

test("as seis provas classificam os 12 atletas, pontuam todos e somam o resultado de cada participante", () => {
  const {races, standings} = engine.results(engine.transition(initial, "all"));
  assert.equal(races.length, 6);
  assert.equal(standings.length, 12);
  assert.equal(new Set(races.map(r => r.arena.id)).size, 6);
  for (const {entries} of races) {
    assert.deepEqual(new Set(entries.map(e => e.id)), new Set(data.characters.map(c => c.id)));
    assert.deepEqual(entries.map(e => e.points), [25,18,15,12,10,8,6,5,4,3,2,1]);
    assert.ok(entries.every((e, i) => e.score <= 100 && e.score >= 0 && (!i || entries[i-1].score >= e.score)));
  }
  for (const row of standings) {
    const events = races.map(r => r.entries.find(e => e.id === row.id));
    assert.equal(row.points, events.reduce((sum,e) => sum + e.points, 0));
    assert.equal(row.podiums, events.filter(e => e.place <= 3).length);
    assert.equal(row.wins, events.filter(e => e.place === 1).length);
    assert.equal(row.last, events.at(-1).place);
  }
  assert.equal(standings.reduce((sum,e) => sum + e.podiums, 0), 18);
});

test("acompanhar outro atleta preserva as provas e toda a classificação da edição", () => {
  const before = engine.transition(initial, "next");
  const after = engine.transition(before, "follow", "sora-quiral");
  assert.equal(after.athlete, "sora-quiral");
  assert.deepEqual(engine.results(before), engine.results(after));
  assert.deepEqual(engine.transition(after, "follow", "inexistente"), after);
  const next = engine.transition(after, "new");
  assert.equal(next.athlete, after.athlete);
  assert.equal(next.edition, after.edition + 1);
  assert.equal(next.stage, 0);
  assert.notDeepEqual(engine.results(after), engine.results(engine.transition(next, "next")));
});

test("o estado local descarta edições e etapas inválidas e ignora placares armazenados", () => {
  for (const value of ["invalid", null, {}, {...initial,edition:0}, {...initial,stage:7}, {...initial,stage:-1}, {...initial,stage:2.5}, {...initial,version:2}]) {
    assert.deepEqual(engine.normalize(value), initial);
  }
  const saved = {...initial,stage:4};
  assert.deepEqual(engine.normalize({...saved, athlete:"ninguém", points:10000}), saved);
});

test("desempates por vitórias, pódios e posição da última prova mantêm a ordem total", () => {
  let tied = 0;
  for (let edition = 1; edition <= 75; edition++) {
    const {standings} = engine.results({...initial, stage:6, edition});
    for (let i = 1; i < standings.length; i++) {
      const [first, next] = [standings[i-1], standings[i]];
      if (first.points !== next.points) { assert.ok(first.points > next.points); continue; }
      tied++;
      if (first.wins !== next.wins) assert.ok(first.wins > next.wins);
      else if (first.podiums !== next.podiums) assert.ok(first.podiums > next.podiums);
      else assert.ok(first.last < next.last);
    }
  }
  assert.ok(tied > 0);
});
