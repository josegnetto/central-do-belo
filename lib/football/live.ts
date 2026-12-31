/**
 * Jogo ao vivo: o que as telas precisam saber enquanto a bola rola.
 *
 * Os tipos valem para as duas fontes: a API-Football (lib/football/api/map.ts
 * monta o `LiveState` a partir dela) e o JOGO SIMULADO deste arquivo, um roteiro
 * de lances e um relógio para a redação e o cliente verem a barra, o cartão e a
 * página do jogo funcionando com os dados de exemplo. As telas não sabem qual é.
 *
 * Tudo aqui é puro (sem navegador, sem servidor), por isso serve aos dois lados.
 */

export type Side = "home" | "away";
export type LivePhase = "1T" | "intervalo" | "2T" | "prorrogacao" | "penaltis" | "paralisado" | "fim";
export type EventType = "gol" | "amarelo" | "vermelho" | "substituicao";

export interface MatchEvent {
  id: string;
  /** Minuto de jogo. Nos acréscimos, para no 45 (ou 90) e o resto vai em `extra`: 45+2. */
  minute: number;
  extra?: number;
  type: EventType;
  side: Side;
  /** Quem marcou, levou o cartão ou entrou. */
  player: string;
  /** Como foi o gol, quando importa dizer. */
  note?: "pênalti" | "contra";
  /** Gol: quem deu o passe. */
  assist?: string;
  /** Substituição: quem saiu. */
  playerOut?: string;
}

export interface LiveStats {
  possession: [number, number];
  shots: [number, number];
  onTarget: [number, number];
  corners: [number, number];
  fouls: [number, number];
}

export interface LiveState {
  phase: LivePhase;
  /** "67'", "45+2'", "Intervalo", "Fim de jogo". Vazio quando a fonte não informa o minuto. */
  clock: string;
  /** Minuto numérico para ordenar (0 no começo; 999 no fim). */
  order: number;
  score: [number, number];
  /** Gols da decisão por pênaltis, quando há uma. */
  shootout?: [number, number] | null;
  /** Lances já acontecidos, do mais antigo para o mais novo. */
  events: MatchEvent[];
  /** Null quando a fonte não tem estatísticas deste jogo (comum em estaduais). */
  stats: LiveStats | null;
}

export const PHASE_LABEL: Record<LivePhase, string> = {
  "1T": "1º tempo",
  intervalo: "Intervalo",
  "2T": "2º tempo",
  prorrogacao: "Prorrogação",
  penaltis: "Pênaltis",
  paralisado: "Paralisado",
  fim: "Encerrado",
};

/** A bola está rolando (ou batem os pênaltis)? Fora disso é intervalo, paralisação ou fim. */
export function isRunning(state: Pick<LiveState, "phase">): boolean {
  return ["1T", "2T", "prorrogacao", "penaltis"].includes(state.phase);
}

/** O minuto do lance como se escreve: "23'", "45+2'". */
export function eventClock(event: Pick<MatchEvent, "minute" | "extra">): string {
  return `${event.minute}${event.extra ? `+${event.extra}` : ""}'`;
}

/** Ordem do lance no jogo: 45+2 vem depois do 45 e antes do 46. */
export function eventOrder(event: Pick<MatchEvent, "minute" | "extra">): number {
  return event.minute + (event.extra ?? 0) / 100;
}

/** O jogo foi para a prorrogação? (Por aqui, quase sempre o empate vai direto para os pênaltis.) */
export function hadExtraTime(live: LiveState): boolean {
  return live.phase === "prorrogacao" || live.events.some((e) => e.minute > 90);
}

/* --------------------------------- Roteiro -------------------------------- */

interface ScriptEvent {
  at: number;
  type: EventType;
  who: "belo" | "rival";
  player: string;
  assist?: string;
  playerOut?: string;
}

/**
 * O jogo de exemplo: o Belo vence por 3 a 1 depois de levar o empate. Os nomes
 * do Belo são os do elenco de exemplo (lib/football/sample.ts) e batem com a
 * escalação do técnico de lá; os do adversário são inventados.
 */
const SCRIPT: ScriptEvent[] = [
  { at: 12, type: "amarelo", who: "rival", player: "Jairo Neves" },
  { at: 23, type: "gol", who: "belo", player: "Pedrinho", assist: "Gabriel Sousa" },
  { at: 31, type: "amarelo", who: "belo", player: "Bruno Sales" },
  { at: 52, type: "gol", who: "rival", player: "Rafael Torres", assist: "Dudu Lima" },
  { at: 58, type: "substituicao", who: "rival", player: "Caio Brandão", playerOut: "Dudu Lima" },
  { at: 61, type: "substituicao", who: "belo", player: "Thiago Brito", playerOut: "Érick Santos" },
  { at: 67, type: "gol", who: "belo", player: "Thiago Brito", assist: "Vitinho" },
  { at: 74, type: "vermelho", who: "rival", player: "Diego Cruz" },
  { at: 79, type: "substituicao", who: "belo", player: "Juninho", playerOut: "Felipe Duarte" },
  { at: 85, type: "gol", who: "belo", player: "Matheus Nunes", assist: "Caio Mendes" },
];

/* ---------------------------------- Relógio -------------------------------- */

/** Duração de cada fase, em "minutos de jogo" do relógio da simulação. */
export const FIRST_HALF = 47; // 45 + 2 de acréscimo
export const HALF_TIME = 6;
export const SECOND_HALF = 48; // 45 + 3 de acréscimo
export const TOTAL = FIRST_HALF + HALF_TIME + SECOND_HALF;

function clockAt(elapsed: number): { phase: LivePhase; clock: string; order: number } {
  const e = Math.max(0, elapsed);
  if (e < FIRST_HALF) {
    const m = Math.floor(e) + 1;
    return { phase: "1T", clock: m > 45 ? `45+${m - 45}'` : `${m}'`, order: m };
  }
  if (e < FIRST_HALF + HALF_TIME) return { phase: "intervalo", clock: "Intervalo", order: 45.5 };
  if (e < TOTAL) {
    const m = 45 + Math.floor(e - FIRST_HALF - HALF_TIME) + 1;
    return { phase: "2T", clock: m > 90 ? `90+${m - 90}'` : `${m}'`, order: m };
  }
  return { phase: "fim", clock: "Fim de jogo", order: 999 };
}

/** Minuto de jogo (mesma escala da simulação) em que cada ponto de salto cai. */
export const JUMP_POINTS = [
  { label: "10'", elapsed: 9 },
  { label: "Gol do Belo (23')", elapsed: 22.5 },
  { label: "Intervalo", elapsed: FIRST_HALF },
  { label: "Empate (52')", elapsed: FIRST_HALF + HALF_TIME + 6 },
  { label: "80'", elapsed: FIRST_HALF + HALF_TIME + 34 },
  { label: "Fim", elapsed: TOTAL },
] as const;

/* ------------------------------- Simulação -------------------------------- */

const pair = (belo: number, rival: number, beloSide: Side): [number, number] =>
  beloSide === "home" ? [belo, rival] : [rival, belo];

/**
 * O estado do jogo simulado `elapsed` minutos depois do apito inicial.
 * `beloSide` diz de que lado do placar o Botafogo-PB joga.
 */
export function simulateLive(beloSide: Side, elapsed: number): LiveState {
  const { phase, clock, order } = clockAt(elapsed);
  const rivalSide: Side = beloSide === "home" ? "away" : "home";

  const events: MatchEvent[] = SCRIPT.filter((e) => e.at <= order).map((e, index) => ({
    id: `sim-${index}`,
    minute: e.at,
    type: e.type,
    side: e.who === "belo" ? beloSide : rivalSide,
    player: e.player,
    assist: e.assist,
    playerOut: e.playerOut,
  }));

  const goals = (side: Side) => events.filter((e) => e.type === "gol" && e.side === side).length;
  const score: [number, number] = [goals("home"), goals("away")];

  // Estatísticas: crescem com o tempo de jogo, com uma pequena oscilação na posse.
  const p = Math.min(1, order / 93);
  const beloGoals = goals(beloSide);
  const rivalGoals = goals(rivalSide);
  const possessionBelo = Math.round(57 + 4 * Math.sin(order / 9));
  const shotsBelo = Math.max(Math.round(17 * p), beloGoals + 1 * Number(order > 20));
  const shotsRival = Math.max(Math.round(9 * p), rivalGoals + 1 * Number(order > 40));

  const stats: LiveStats = {
    possession: pair(possessionBelo, 100 - possessionBelo, beloSide),
    shots: pair(order > 0 ? shotsBelo : 0, order > 0 ? shotsRival : 0, beloSide),
    onTarget: pair(Math.max(Math.round(7 * p), beloGoals), Math.max(Math.round(3 * p), rivalGoals), beloSide),
    corners: pair(Math.round(7 * p), Math.round(3 * p), beloSide),
    fouls: pair(Math.round(11 * p), Math.round(14 * p), beloSide),
  };

  return { phase, clock, order, score, events, stats };
}
