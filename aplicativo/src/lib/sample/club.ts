import type { Player, Team } from "@/lib/types";

export const TEAMS: Record<string, Team> = {
  BOT: { code: "BOT", name: "Botafogo-PB", short: "Belo" },
  TRE: { code: "TRE", name: "Treze", short: "Treze" },
  CAM: { code: "CAM", name: "Campinense", short: "Campinense" },
  SBR: { code: "SBR", name: "Serra Branca", short: "Serra Branca" },
  NAC: { code: "NAC", name: "Nacional", short: "Nacional" },
  CSP: { code: "CSP", name: "CSP", short: "CSP" },
  ATL: { code: "ATL", name: "Atlético-PB", short: "Atlético-PB" },
  SOU: { code: "SOU", name: "Sousa", short: "Sousa" },
  CRY: { code: "CRY", name: "Crystal", short: "Crystal" },
  POM: { code: "POM", name: "Pombal", short: "Pombal" },
  NAU: { code: "NAU", name: "Náutico", short: "Náutico" },
  MAG: { code: "MAG", name: "Maguary", short: "Maguary" },
  VIS: { code: "VIS", name: "Visitante", short: "Visitante" },
};

const player = (
  number: number,
  name: string,
  short: string,
  role: string,
  position: Player["position"],
  crowd: number,
  spot: [number, number],
  isNew?: boolean,
): Player => ({ number, name, short, role, position, crowd, spot, isNew });

export const SQUAD: Player[] = [
  player(1, "Rafael Lima", "Rafael", "Goleiro", "gol", 91, [50, 90]),
  player(12, "Diogo Alves", "Diogo", "Goleiro", "gol", 9, [50, 90]),
  player(2, "Caio Mendes", "Caio", "Lateral", "lat", 67, [88, 70]),
  player(13, "Wesley Rocha", "Wesley", "Lateral", "lat", 33, [88, 70]),
  player(6, "Lucas Prado", "Lucas", "Lateral", "lat", 61, [12, 70]),
  player(16, "Ítalo Dias", "Ítalo", "Lateral", "lat", 39, [12, 70]),
  player(3, "Bruno Sales", "Bruno", "Zagueiro", "zag", 65, [37, 73]),
  player(4, "Henrique Paz", "Paz", "Zagueiro", "zag", 66, [63, 73]),
  player(14, "Marcão", "Marcão", "Zagueiro", "zag", 34, [37, 73]),
  player(15, "Tiago Nery", "Nery", "Zagueiro", "zag", 35, [50, 74]),
  player(5, "Felipe Duarte", "Felipe", "Volante", "mei", 55, [50, 56]),
  player(8, "Juninho", "Juninho", "Volante", "mei", 45, [38, 56]),
  player(17, "Renan Costa", "Renan", "Volante", "mei", 18, [62, 56]),
  player(10, "Gabriel Sousa", "Gabriel", "Meia", "mei", 87, [40, 42]),
  player(20, "Vitinho", "Vitinho", "Meia", "mei", 73, [70, 46]),
  player(18, "André Luiz", "André", "Meia", "mei", 22, [50, 42]),
  player(7, "Matheus Nunes", "Matheus", "Atacante", "ata", 81, [84, 21]),
  player(11, "Pedrinho", "Pedrinho", "Atacante", "ata", 72, [16, 21]),
  player(9, "Thiago Brito", "Thiago", "Atacante", "ata", 48, [50, 14]),
  player(19, "Érick Santos", "Érick", "Atacante", "ata", 52, [50, 14]),
  player(22, "Leandro Viana", "Leandro", "Atacante", "ata", 12, [50, 14], true),
];

/** Os onze que o técnico mandou a campo contra o Treze, na ordem do 4-3-3. */
export const REAL_LINEUP = [1, 6, 3, 15, 2, 10, 5, 20, 11, 19, 7];
export const REAL_STARTERS = REAL_LINEUP;
