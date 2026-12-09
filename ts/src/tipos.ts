/** Tipos de dados/espectros.json (o mesmo arquivo que o Python lê). */

export type NomeDaCor = "Rubro" | "Âmbar" | "Ouro" | "Verde" | "Azul" | "Índigo" | "Violeta" | "Prisma";

export interface Cor {
  nome: NomeDaCor;
  slug: string;
  hex: `#${string}`;
  escola: string;
  /** Cor complementar: o Anjo da Guarda (Ato nº 66). */
  anjo: NomeDaCor;
  lema: string;
  perfil: string;
  estilo: string;
  polo_de_luz: string;
  polo_de_sombra: string;
  troca_com_o_anjo: string;
}

export interface Espectros {
  titulo: string;
  fontes: string[];
  aviso?: string;
  cores: Cor[];
  signos: {
    limites_por_mes: { mes: number; dia_de_corte: number; antes: string; a_partir: string }[];
    cor: Record<string, NomeDaCor>;
  };
  lua: {
    mes_sinodico_dias: number;
    lua_nova_de_referencia_utc: string;
    fases: { nome: string; cor: NomeDaCor }[];
  };
  desempate: ("Hora" | "Signo" | "Nome")[];
}

export type NomeDaFrequencia = "Hora" | "Data" | "Nome" | "Signo" | "Lua" | "Ano";

export interface Frequencia {
  nome: NomeDaFrequencia;
  leitura: string;
  cor: NomeDaCor;
}

export interface Entrada {
  /** AAAA-MM-DD */
  data: string;
  /** HH:MM, hora local; vazio se não souber */
  hora?: string;
  nome?: string;
  /** Fuso do local de nascimento, em horas (padrão −3). */
  fuso?: number;
}

export interface Resultado {
  frequencias: Frequencia[];
  pontos: Record<NomeDaCor, number>;
  cor_de_nascimento: NomeDaCor;
  anjo: NomeDaCor;
  segundo_tom: NomeDaCor | null;
  empate: boolean;
  desempate: string | null;
}
