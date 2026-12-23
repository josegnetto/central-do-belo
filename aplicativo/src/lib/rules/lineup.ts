/** Escalação: esquemas, troca de jogador e o time mais votado pela torcida. */

export type Position = "gol" | "lat" | "zag" | "mei" | "ata";
export type FormationId = "4-3-3" | "4-4-2" | "4-2-3-1" | "3-5-2";

export interface Slot {
  position: Position;
  /** Lugar no campo, em porcentagem. O nosso gol fica embaixo. */
  x: number;
  y: number;
}

export interface Lineup {
  formation: FormationId;
  /** Camisa em cada lugar do esquema, na mesma ordem de FORMATIONS. */
  picks: (number | null)[];
  captain: number | null;
}

const slot = (position: Position, x: number, y: number): Slot => ({ position, x, y });
const back4 = [slot("lat", 12, 70), slot("zag", 37, 73), slot("zag", 63, 73), slot("lat", 88, 70)];

export const FORMATIONS: Record<FormationId, readonly Slot[]> = {
  "4-3-3": [
    slot("gol", 50, 90),
    ...back4,
    ...[slot("mei", 22, 46), slot("mei", 50, 52), slot("mei", 78, 46)],
    ...[slot("ata", 16, 21), slot("ata", 50, 14), slot("ata", 84, 21)],
  ],
  "4-4-2": [
    slot("gol", 50, 90),
    ...back4,
    ...[slot("mei", 12, 44), slot("mei", 37, 49), slot("mei", 63, 49), slot("mei", 88, 44)],
    ...[slot("ata", 33, 18), slot("ata", 67, 18)],
  ],
  "4-2-3-1": [
    slot("gol", 50, 90),
    ...back4,
    ...[slot("mei", 35, 55), slot("mei", 65, 55)],
    ...[slot("ata", 16, 34), slot("mei", 50, 34), slot("ata", 84, 34)],
    slot("ata", 50, 12),
  ],
  "3-5-2": [
    slot("gol", 50, 90),
    ...[slot("zag", 24, 72), slot("zag", 50, 74), slot("zag", 76, 72)],
    ...[slot("lat", 10, 45), slot("mei", 30, 52), slot("mei", 50, 37), slot("mei", 70, 52), slot("lat", 90, 45)],
    ...[slot("ata", 33, 17), slot("ata", 67, 17)],
  ],
};
export const FORMATION_IDS = Object.keys(FORMATIONS) as FormationId[];

export interface SquadPlayer {
  number: number;
  position: Position;
  /** Quantos por cento da torcida escalam. */
  crowd: number;
  /** Lugar de costume no campo, para o time da torcida sair com cada um no seu lado. */
  spot: readonly [x: number, y: number];
}

export function emptyLineup(formation: FormationId = "4-3-3"): Lineup {
  return { formation, picks: FORMATIONS[formation].map(() => null), captain: null };
}

export function countPicks(lineup: Lineup | null): number {
  return lineup ? lineup.picks.filter((shirt) => shirt !== null).length : 0;
}

export const isComplete = (lineup: Lineup | null) => countPicks(lineup) === 11;

/** Põe a camisa no lugar. Se ela já estava em campo, os dois trocam de lugar. */
export function placePlayer(lineup: Lineup, index: number, shirt: number): Lineup {
  const picks = lineup.picks.slice();
  const from = picks.indexOf(shirt);
  if (from >= 0) picks[from] = picks[index];
  picks[index] = shirt;
  const captain = lineup.captain !== null && picks.includes(lineup.captain) ? lineup.captain : null;
  return { ...lineup, picks, captain };
}

/** Muda o esquema e aproveita quem já estava em campo, posição por posição. */
export function changeFormation(lineup: Lineup, next: FormationId): Lineup {
  const waiting = new Map<Position, number[]>();
  FORMATIONS[lineup.formation].forEach(({ position }, i) => {
    const shirt = lineup.picks[i];
    if (shirt !== null) waiting.set(position, [...(waiting.get(position) ?? []), shirt]);
  });
  const picks = FORMATIONS[next].map(({ position }) => waiting.get(position)?.shift() ?? null);
  const captain = lineup.captain !== null && picks.includes(lineup.captain) ? lineup.captain : null;
  return { formation: next, picks, captain };
}

function* permutations(n: number): Generator<number[]> {
  if (n === 0) {
    yield [];
    return;
  }
  for (const rest of permutations(n - 1))
    for (let i = 0; i <= rest.length; i++) yield [...rest.slice(0, i), n - 1, ...rest.slice(i)];
}

/** Os mais votados de cada posição, cada um no lugar mais perto do seu costume. */
export function crowdLineup(squad: readonly SquadPlayer[], formation: FormationId): Lineup {
  const slots = FORMATIONS[formation];
  const picks: (number | null)[] = slots.map(() => null);
  for (const position of ["gol", "lat", "zag", "mei", "ata"] as const) {
    const places = slots.flatMap((s, i) => (s.position === position ? [i] : []));
    const best = squad
      .filter((p) => p.position === position)
      .sort((a, b) => b.crowd - a.crowd)
      .slice(0, places.length);
    let bestCost = Infinity;
    let chosen: number[] = [];
    for (const order of permutations(best.length)) {
      const cost = order.reduce((sum, playerIndex, i) => {
        const { x, y } = slots[places[i]];
        const [px, py] = best[playerIndex].spot;
        return sum + Math.abs(x - px) + Math.abs(y - py) * 1.5;
      }, 0);
      if (cost < bestCost) [bestCost, chosen] = [cost, order];
    }
    chosen.forEach((playerIndex, i) => (picks[places[i]] = best[playerIndex].number));
  }
  return { formation, picks, captain: null };
}
