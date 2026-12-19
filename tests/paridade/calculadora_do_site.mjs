// Roda a calculadora JavaScript que está NO SITE (cor/index.html) sem navegador,
// para conferir que Python, TypeScript e site dão o mesmo resultado.
// Uso: node tests/paridade/calculadora_do_site.mjs tests/casos_cor.json [--en | --gerar]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const [arquivo, flag] = process.argv.slice(2);
const html = readFileSync(join(raiz, flag === "--en" ? "en" : "", "cor", "index.html"), "utf8");
const ini = html.indexOf('<section class="sec" id="calculadora">');
const s0 = html.indexOf("<script>", ini) + "<script>".length;
const codigo = html.slice(s0, html.indexOf("</script>", s0));

export function rodar(caso) {
  const campos = {
    "cc-nome": { value: caso.nome ?? "" },
    "cc-data": { value: caso.data },
    "cc-hora": { value: caso.hora ?? "" },
    "cc-local": { value: "" },
    "cc-fuso": { value: String(caso.fuso ?? -3) },
    "cc-saida": { innerHTML: "" },
    "cc-form": new EventTarget(),
  };
  const document = { getElementById: (id) => campos[id] };
  vm.runInNewContext(codigo, { document, Math, Date, String, Number });
  const envio = new Event("submit", { cancelable: true });
  campos["cc-form"].dispatchEvent(envio);
  if (!envio.defaultPrevented) throw new Error("O envio da calculadora não foi interceptado.");
  const out = campos["cc-saida"].innerHTML;
  const linhas = [...out.matchAll(/<tr><td>(.+?)<\/td><td>(.*?)<\/td><td><b[^>]*>(.+?)<\/b><\/td><\/tr>/g)];
  const nomes = { "🕰️ Hora": "Hora", "📅 Data": "Data", "✍️ Nome": "Nome", "☀️ Signo": "Signo", "🌙 Lua": "Lua", "🔁 Ano": "Ano" };
  const frequencias = linhas.map((m) => ({ nome: nomes[m[1]], leitura: m[2].replace(/&amp;/g, "&"), cor: m[3] }));
  const dom = out.match(/Cor de Nascimento: <b[^>]*>(.+?)<\/b>/)[1];
  const anjo = out.match(/Anjo da Guarda: <b[^>]*>(.+?)<\/b>/)[1];
  const seg = out.match(/Segundo tom:<\/b> <b[^>]*>(.+?)<\/b>/);
  return { frequencias, cor_de_nascimento: dom, anjo, segundo_tom: seg ? seg[1] : null, empate: out.includes("Houve empate") };
}

if (arquivo) {
  const casos = JSON.parse(readFileSync(arquivo, "utf8"));
  let falhas = 0;
  for (const c of casos.casos) {
    const r = rodar(c.entrada);
    if (flag === "--gerar") c.esperado = r;
    else if (JSON.stringify(r) !== JSON.stringify(c.esperado)) {
      falhas++;
      console.error("✗", JSON.stringify(c.entrada), "\n  site:", JSON.stringify(r), "\n  esperado:", JSON.stringify(c.esperado));
    }
  }
  if (flag === "--gerar") writeFileSync(arquivo, JSON.stringify(casos, null, 1) + "\n");
  console.log(flag === "--gerar" ? `gerados ${casos.casos.length} casos` : `${casos.casos.length - falhas}/${casos.casos.length} casos iguais ao site`);
  process.exit(falhas ? 1 : 0);
}
