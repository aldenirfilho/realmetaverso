import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { calcular, type Espectros } from "../src/index.js";

// dist/test → raiz do repositório
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const esp = JSON.parse(readFileSync(join(raiz, "dados", "espectros.json"), "utf8")) as Espectros;
const { casos } = JSON.parse(readFileSync(join(raiz, "tests", "casos_cor.json"), "utf8")) as {
  casos: { entrada: Parameters<typeof calcular>[1]; esperado: Record<string, unknown> }[];
};

test(`TypeScript dá o mesmo resultado que o site nos ${casos.length} casos`, () => {
  for (const c of casos) {
    const r = calcular(esp, c.entrada);
    const { frequencias, cor_de_nascimento, anjo, segundo_tom, empate } = r;
    assert.deepEqual({ frequencias, cor_de_nascimento, anjo, segundo_tom, empate }, c.esperado, JSON.stringify(c.entrada));
  }
});

test("o Anjo é sempre o complemento, e o par é simétrico", () => {
  for (const c of esp.cores) {
    const par = esp.cores.find((x) => x.nome === c.anjo)!;
    assert.equal(par.anjo, c.nome);
  }
});
