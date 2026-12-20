"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

require("../dist/expansion-data.js");
require("../dist/lore-data.js");
const originalIds = new Set(globalThis.ArenaLore.artworks.map(art => art.id));
require("../dist/astra-data.js");

const { characters, arenas } = globalThis.ArenaExpansion;
const { profiles, artworks, worlds } = globalThis.ArenaLore;
const byId = new Map(artworks.map(art => [art.id, art]));

test("Astra reúne 26 obras distintas, preserva a coleção e marca só as 10 estreias", () => {
  assert.equal(artworks.length, 26);
  assert.equal(byId.size, 26);
  assert.equal(new Set(artworks.map(art => art.image)).size, 26);
  const previous = new Set([...originalIds, ...arenas.map(arena => arena.id), "hero"]);
  assert.deepEqual(new Set(artworks.filter(art => !art.fresh).map(art => art.id)), previous);
  const fresh = artworks.filter(art => art.fresh);
  assert.equal(fresh.length, 10);
  assert.equal(fresh.filter(art => art.kind === "atletas").length, 9);
  assert.equal(byId.get("astra").fresh, true);
  const covers = artworks.filter(art => art.kind === "capas");
  assert.deepEqual(new Set(covers.map(art => art.id)), new Set(["astra", "hero"]));
  for (const cover of covers) assert.equal(cover.world, null);
});

test("cada um dos 12 perfis aponta para o retrato da pessoa e da delegação corretas", () => {
  assert.equal(characters.length, 12);
  assert.deepEqual(new Set(Object.keys(profiles)), new Set(characters.map(c => c.id)));
  const linked = new Set();
  for (const person of characters) {
    const portrait = byId.get(profiles[person.id].portraitId);
    assert.ok(portrait, person.name);
    assert.equal(portrait.kind, "atletas", person.name);
    assert.equal(portrait.world, person.world, person.name);
    assert.ok(portrait.name.includes(person.name), person.name);
    assert.ok(portrait.alt.includes(person.name), person.name);
    linked.add(portrait.id);
  }
  assert.equal(linked.size, 12);
  assert.deepEqual(linked, new Set(artworks.filter(art => art.kind === "atletas").map(art => art.id)));
});

test("cada mundo conserva a capital, o espaço de aprendizado, duas arenas e quatro retratos", () => {
  assert.deepEqual(new Set(worlds.map(world => world.id)), new Set(["terra", "arcana", "cosmos"]));
  for (const world of worlds) {
    const collection = artworks.filter(art => art.world === world.id);
    const locations = [world.landmark, world.sanctuary];
    assert.equal(world.landmark.name, world.capital);
    assert.equal(world.sanctuary.name, world.institution.name);
    const venues = arenas.filter(arena => arena.world === world.id);
    assert.equal(venues.length, 2);
    assert.equal(collection.filter(art => art.kind === "atletas").length, 4);
    for (const [kind, items] of [["lugares", locations], ["arenas", venues]]) {
      const present = collection.filter(art => art.kind === kind);
      assert.deepEqual(new Set(present.map(art => art.id)), new Set(items.map(item => item.id)));
      for (const item of items) {
        assert.equal(byId.get(item.id).name, item.name);
        assert.equal(byId.get(item.id).image, item.image);
      }
    }
  }
});

test("toda obra tem título, texto alternativo e legenda próprios", () => {
  for (const field of ["name", "alt", "description"]) {
    const values = artworks.map(art => {
      assert.equal(typeof art[field], "string", art.id + " / " + field);
      assert.ok(art[field].trim(), art.id + " / " + field);
      return art[field].trim();
    });
    assert.equal(new Set(values).size, artworks.length, field);
  }
  for (const art of artworks) assert.notEqual(art.alt, art.description, art.id);
});

// Lê os cabeçalhos WebP sem depender de ferramentas de edição de imagens.
function webpSize(file) {
  const bytes = fs.readFileSync(path.join(__dirname, "../dist", file));
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF", file);
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP", file);
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file + " incompleto");
  switch (bytes.toString("ascii", 12, 16)) {
    case "VP8 ":
      return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
    case "VP8X":
      return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
    case "VP8L": {
      const size = bytes.readUInt32LE(21);
      return [(size & 0x3fff) + 1, ((size >>> 14) & 0x3fff) + 1];
    }
    default:
      assert.fail("Cabeçalho WebP desconhecido em " + file);
  }
}

test("as 26 obras têm arquivos WebP completos, em resolução principal e móvel", () => {
  for (const art of artworks) {
    assert.match(art.image, /^assets\/[a-z0-9-]+\.webp$/);
    assert.deepEqual(webpSize(art.image), [1600, 900], art.id);
    const small = art.image.replace(/\.webp$/, "-small.webp");
    assert.deepEqual(webpSize(small), art.id === "hero" ? [960, 540] : [800, 450], small);
  }
});
