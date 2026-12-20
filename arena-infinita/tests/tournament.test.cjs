const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../dist/tournament.js");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const characters = ["terra", "arcana", "cosmos"].flatMap((world, worldIndex) => Array.from({ length: 4 }, (_, index) => ({
  id: `${world}-${index}`,
  name: `Representante ${world} ${index}`,
  world,
  role: "Competidor fictício",
  stats: { agility: 70 + index * 4, strategy: 74 + worldIndex * 3, control: 83 - index * 2, teamwork: 77 + worldIndex + index }
})));
const arenas = [
  { id: "basalto", name: "Estádio de Basalto", world: "terra", sport: "circuito-impulso", focus: "agility" },
  { id: "runas", name: "Círculo das Runas", world: "arcana", sport: "duelo-runas", focus: "strategy" },
  { id: "orion", name: "Anéis de Órion", world: "cosmos", sport: "slalom-orbital", focus: "control" }
];
const create = (seed = "ARENA-360X", arenaId = "basalto") => engine.createTournament({ characters, arenas, arenaId, seed });
const matches = state => Object.values(state.bracket).flat();

test("uma mesma semente e arena reproduzem a chave e todos os resultados", () => {
  assert.deepEqual(engine.finishTournament(create()), engine.finishTournament(create()));
  assert.notDeepEqual(engine.finishTournament(create("OUTRA-SEMENTE")), engine.finishTournament(create()));
});

test("seleção possui oito identidades únicas e quotas 3/3/2 que alternam", () => {
  const reduced = new Set();
  for (const arena of arenas) {
    const state = create("QUOTAS", arena.id);
    assert.equal(state.participants.length, 8);
    assert.equal(new Set(state.participants.map(person => person.id)).size, 8);
    const counts = ["terra", "arcana", "cosmos"].map(world => state.participants.filter(person => person.world === world).length);
    assert.deepEqual(counts.sort(), [2, 3, 3]);
    assert.equal(state.participants.filter(person => person.world === state.reducedWorld).length, 2);
    reduced.add(state.reducedWorld);
  }
  assert.equal(reduced.size, 3);
});

test("somente vencedores avançam e semifinalistas eliminados disputam bronze", () => {
  const initial = create();
  const quarters = engine.advanceRound(initial);
  const semis = engine.advanceRound(quarters);
  const final = engine.advanceRound(semis);
  assert.equal(initial.nextRound, 0);
  assert.ok(initial.bracket.quarters.every(match => !match.winnerId));
  assert.deepEqual(quarters.bracket.semis.flatMap(match => [match.a, match.b]), quarters.bracket.quarters.map(match => match.winnerId));
  assert.deepEqual(semis.bracket.final.flatMap(match => [match.a, match.b]), semis.bracket.semis.map(match => match.winnerId));
  assert.deepEqual(semis.bracket.bronze.flatMap(match => [match.a, match.b]), semis.bracket.semis.map(match => match.loserId));
  assert.equal(final.podium[0], final.bracket.final[0].winnerId);
  assert.equal(final.podium[1], final.bracket.final[0].loserId);
  assert.equal(final.podium[2], final.bracket.bronze[0].winnerId);
  assert.equal(new Set(final.podium).size, 3);
  assert.equal(matches(final).length, 8);
  assert.ok(final.completed);
});

test("simular tudo equivale a avançar por fases e repetir ao final não duplica resultados", () => {
  let sequential = create();
  for (let index = 0; index < 3; index++) sequential = engine.advanceRound(sequential);
  assert.deepEqual(sequential, engine.finishTournament(create()));
  assert.deepEqual(engine.advanceRound(sequential), sequential);
  assert.deepEqual(engine.finishTournament(sequential), sequential);
});

test("desempates seguem atributo principal, cooperação e sorteio estável", () => {
  const a = { id: "a", stats: { agility: 90, strategy: 80, control: 80, teamwork: 70 } };
  const b = { id: "b", stats: { agility: 80, strategy: 80, control: 80, teamwork: 90 } };
  assert.equal(engine.resolveWinner(a, b, 81, 81, "agility", "EMPATE").winnerId, "a");
  assert.equal(engine.resolveWinner(a, b, 81, 81, "strategy", "EMPATE").winnerId, "b");
  const tiedB = { ...b, stats: { ...a.stats } };
  const tied = engine.resolveWinner(a, tiedB, 81, 81, "control", "EMPATE");
  assert.deepEqual(tied, engine.resolveWinner(a, tiedB, 81, 81, "control", "EMPATE"));
  assert.ok(["a", "b"].includes(tied.winnerId));
  assert.match(tied.tieBreak, /Sorteio/);
});

test("pontuações ficam em 0–100, com uma casa decimal, e resultados têm um vencedor", () => {
  for (let seed = 0; seed < 40; seed++) {
    const state = engine.finishTournament(create("LIMITES-" + seed, arenas[seed % arenas.length].id));
    for (const match of matches(state)) {
      for (const score of [match.scoreA, match.scoreB]) {
        assert.ok(Number.isFinite(score) && score >= 0 && score <= 100);
        assert.ok(Math.abs(score * 10 - Math.round(score * 10)) < 1e-8);
      }
      assert.ok([match.a, match.b].includes(match.winnerId));
      assert.notEqual(match.winnerId, match.loserId);
    }
  }
});

test("entradas inválidas são recusadas sem alterar os dados de origem", () => {
  assert.throws(() => create(" "), /semente/);
  assert.throws(() => create("x".repeat(65)), /semente/);
  assert.throws(() => create("ABC", "inexistente"), /arena/);
  const duplicated = characters.concat(characters[0]);
  assert.throws(() => engine.createTournament({ characters: duplicated, arenas, arenaId: "basalto", seed: "ABC" }), /repetidos/);
  const invalidStats = characters.map((character, index) => index === 0 ? { ...character, stats: { ...character.stats, agility: NaN } } : character);
  assert.throws(() => engine.createTournament({ characters: invalidStats, arenas, arenaId: "basalto", seed: "ABC" }), /atributos/);
  const snapshot = JSON.stringify(characters);
  engine.finishTournament(create());
  assert.equal(JSON.stringify(characters), snapshot);
});

test("as seis arenas e os doze personagens do site completam a competição", () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../dist/expansion-data.js"), "utf8"), context);
  const data = context.ArenaExpansion;
  assert.equal(data.characters.length, 12);
  assert.equal(data.arenas.length, 6);
  for (const arena of data.arenas) {
    const finished = engine.finishTournament(engine.createTournament({ characters: data.characters, arenas: data.arenas, arenaId: arena.id, seed: "ARENA-360X" }));
    assert.equal(finished.arena.focus, arena.focus);
    assert.equal(finished.participants.length, 8);
    assert.equal(finished.podium.length, 3);
    assert.ok(finished.completed);
  }
});
