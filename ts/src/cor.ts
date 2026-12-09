/**
 * Calculadora da Cor de Nascimento (Ato nº 66, Art. 1º-A), em TypeScript.
 * Mesma regra da página cor/ e do módulo Python realmetaverso.cor.
 * Função pura: recebe os dados do cânone, não envia nem guarda nada.
 * Ficção: a cor é influência, não destino (Art. 1º-A, VIII).
 */
import type { Entrada, Espectros, Frequencia, NomeDaCor, Resultado } from "./tipos.js";

const somaDigitos = (s: string): number => [...s].reduce((a, d) => a + Number(d), 0);

export function reduzir(n: number): number {
  while (n > 9) n = somaDigitos(String(n));
  return n;
}

export function valorDoNome(nome: string): number {
  const s = nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  let t = 0;
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) t += ((c - 65) % 9) + 1;
  }
  return t;
}

export function signo(esp: Espectros, mes: number, dia: number): string {
  const lim = esp.signos.limites_por_mes[mes - 1];
  if (!lim) throw new RangeError(`mês inválido: ${mes}`);
  return dia < lim.dia_de_corte ? lim.antes : lim.a_partir;
}

export function faseDaLua(esp: Espectros, instanteUtcMs: number): number {
  const sin = esp.lua.mes_sinodico_dias;
  const ref = Date.parse(esp.lua.lua_nova_de_referencia_utc);
  const idade = ((((instanteUtcMs - ref) / 864e5) % sin) + sin) % sin;
  return Math.round((idade / sin) * 8) % 8;
}

export function calcular(esp: Espectros, e: Entrada): Resultado {
  const C = esp.cores.map((c) => c.nome);
  const at = (i: number): NomeDaCor => C[i] as NomeDaCor;
  const doNumero = (n: number): NomeDaCor => at((reduzir(n) - 1) % 8);
  const [y, m, d] = e.data.split("-").map(Number) as [number, number, number];
  const hora = e.hora?.trim() || "";
  const nome = e.nome?.trim() || "";
  const F: Frequencia[] = [];

  if (hora) F.push({ nome: "Hora", leitura: hora, cor: at(Math.floor(Number(hora.split(":")[0]) / 3)) });
  const caminho = somaDigitos(`${y}${m}${d}`);
  F.push({ nome: "Data", leitura: `Caminho ${reduzir(caminho)}`, cor: doNumero(caminho) });
  if (nome) {
    const vn = valorDoNome(nome);
    if (vn > 0) F.push({ nome: "Nome", leitura: `Número ${reduzir(vn)}`, cor: doNumero(vn) });
  }
  const sg = signo(esp, m, d);
  F.push({ nome: "Signo", leitura: sg, cor: esp.signos.cor[sg] as NomeDaCor });
  const [hh, mm] = hora ? hora.split(":").map(Number) : [12, 0];
  const t = Date.UTC(y, m - 1, d, hh ?? 12, mm ?? 0) - (e.fuso ?? -3) * 36e5;
  const fase = esp.lua.fases[faseDaLua(esp, t)]!;
  F.push({ nome: "Lua", leitura: fase.nome, cor: fase.cor });
  F.push({ nome: "Ano", leitura: `${y} (resto ${y % 8})`, cor: at(y % 8) });

  const pontos = Object.fromEntries(C.map((c) => [c, 0])) as Record<NomeDaCor, number>;
  for (const f of F) pontos[f.cor]++;
  const max = Math.max(...C.map((c) => pontos[c]));
  const empatadas = C.filter((c) => pontos[c] === max);
  let dominante = empatadas[0]!;
  let desempate: string | null = null;
  if (empatadas.length > 1) {
    desempate = "ordem das cores do Ato nº 65";
    for (const criterio of esp.desempate) {
      const f = F.find((x) => x.nome === criterio);
      if (f && empatadas.includes(f.cor)) {
        dominante = f.cor;
        desempate = criterio;
        break;
      }
    }
  }
  const anjo = esp.cores.find((c) => c.nome === dominante)!.anjo;
  const segundo = C.filter((c) => pontos[c] && c !== dominante).sort(
    (a, b) => pontos[b] - pontos[a] || C.indexOf(a) - C.indexOf(b),
  )[0];
  return { frequencias: F, pontos, cor_de_nascimento: dominante, anjo, segundo_tom: segundo ?? null, empate: empatadas.length > 1, desempate };
}
