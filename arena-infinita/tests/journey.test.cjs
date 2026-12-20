"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const journey = require("../dist/journey.js");
const { missions, newState, normalizeState, answer, selectMission, nextMission } = journey;

test("six unique missions cover all six arenas and have exactly one valid solution", () => {
  assert.equal(missions.length, 6);
  assert.equal(new Set(missions.map(item => item.id)).size, 6);
  assert.deepEqual(missions.map(item => item.arenaId), ["basalto", "horizonte", "runas", "portais", "orion", "aurora"]);
  for (const mission of missions) {
    assert.equal(mission.choices.length, 3);
    assert.equal(new Set(mission.choices.map(item => item.id)).size, 3);
    assert.equal(mission.choices.filter(item => item.id === mission.correctId).length, 1);
    assert.ok(mission.choices.every(item => item.feedback.length > 40));
  }
});

test("wrong answers and invalid or future missions never progress or mutate the input", () => {
  const original = newState();
  const wrongChoice = missions[0].choices.find(item => item.id !== missions[0].correctId);
  const wrong = answer(original, missions[0].id, wrongChoice.id);
  assert.equal(wrong.status, "incorrect");
  assert.deepEqual(wrong.state, original);
  assert.ok(wrong.feedback);
  assert.equal(answer(original, missions[1].id, missions[1].correctId).status, "invalid");
  assert.equal(answer(original, missions[0].id, "unknown").status, "invalid");
  assert.deepEqual(nextMission(original), original);
  assert.deepEqual(selectMission(original, 5), original);
  assert.deepEqual(original, { version: 1, completed: [], current: 0 });
});

test("a correct answer completes once, keeps the current step, and permits explicit advancement", () => {
  const original = newState();
  const first = answer(original, missions[0].id, missions[0].correctId);
  assert.equal(first.status, "correct");
  assert.deepEqual(first.state.completed, [missions[0].id]);
  assert.equal(first.state.current, 0);
  const repeated = answer(first.state, missions[0].id, missions[0].correctId);
  assert.equal(repeated.status, "already-complete");
  assert.deepEqual(repeated.state, first.state);
  assert.equal(nextMission(first.state).current, 1);
  assert.deepEqual(original.completed, []);
});

test("normalization discards incompatible and malformed storage safely", () => {
  for (const bad of [null, undefined, "{invalid", "null", "[]", [], {}, { version: 2, completed: [] }, { version: 1, completed: "all" }]) {
    assert.deepEqual(normalizeState(bad), newState());
  }
  assert.equal(normalizeState({ version: 1, completed: [], current: 99 }).current, 0);
  assert.equal(normalizeState({ version: 1, completed: [], current: -4 }).current, 0);
});

test("restored progress accepts only a valid sequential prefix and clamps the current step", () => {
  const stored = { version: 1, completed: [missions[0].id, missions[1].id, "invented", missions[3].id], current: 5 };
  assert.deepEqual(normalizeState(stored), { version: 1, completed: [missions[0].id, missions[1].id], current: 2 });
  assert.deepEqual(normalizeState({ version: 1, completed: [missions[1].id], current: 1 }), newState());
  assert.deepEqual(normalizeState({ version: 1, completed: [missions[0].id, missions[0].id], current: 2 }).completed, [missions[0].id]);
  assert.equal(normalizeState({ version: 1, completed: [missions[0].id], current: "1" }).current, 1);
});

test("all missions complete, survive a storage round trip, and remain revisitable without losing progress", () => {
  let state = newState();
  for (let index = 0; index < missions.length; index += 1) {
    assert.equal(state.current, index);
    const result = answer(state, missions[index].id, missions[index].correctId);
    assert.equal(result.correct, true);
    state = nextMission(result.state);
  }
  assert.equal(state.completed.length, 6);
  assert.equal(state.current, 5);
  assert.deepEqual(normalizeState(JSON.stringify(state)), state);
  const revisit = selectMission(state, 0);
  assert.equal(revisit.current, 0);
  assert.equal(revisit.completed.length, 6);
  assert.equal(answer(revisit, missions[0].id, "a").state.completed.length, 6);
  assert.deepEqual(nextMission(state), state);
  assert.deepEqual(newState(), { version: 1, completed: [], current: 0 });
});
