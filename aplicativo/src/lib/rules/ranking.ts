/** Lugar no ranking e duelos. */

/** Os 100 primeiros ficam no Camarote. O resto é a Arquibancada. */
export const BOX_SIZE = 100;

/**
 * Lugar esperado para cada total de pontos no jogo, em ordem. Entre dois
 * valores, a conta é proporcional.
 */
export type Curve = readonly (readonly [points: number, position: number])[];

export function projectedPosition(curve: Curve, points: number): number {
  const [firstPoints, firstPosition] = curve[0];
  if (points <= firstPoints) return firstPosition;
  for (let i = 1; i < curve.length; i++) {
    const [p0, pos0] = curve[i - 1];
    const [p1, pos1] = curve[i];
    if (points <= p1) return Math.round(pos0 + ((pos1 - pos0) * (points - p0)) / (p1 - p0));
  }
  return curve[curve.length - 1][1];
}

/** Quanto do caminho até o Camarote já foi andado, de 0 a 1. */
export function boxProgress(from: number, position: number): number {
  if (position <= BOX_SIZE) return 1;
  return Math.max(0, Math.min(1, (from - position) / (from - BOX_SIZE)));
}

export interface Fan {
  name: string;
  points: number;
}

/** Quem está logo na frente: o menor total acima do meu. */
export function nextTarget<T extends Fan>(fans: readonly T[], myPoints: number): T | null {
  return fans.reduce<T | null>(
    (best, fan) =>
      fan.points > myPoints && (best === null || fan.points < best.points) ? fan : best,
    null,
  );
}

/** Rodadas vencidas por cada um. Empate não conta para ninguém. */
export function duel(mine: readonly number[], theirs: readonly number[]) {
  let me = 0;
  let them = 0;
  for (let i = 0; i < Math.min(mine.length, theirs.length); i++) {
    if (mine[i] > theirs[i]) me++;
    else if (mine[i] < theirs[i]) them++;
  }
  return { me, them };
}

/** Iniciais para a bolinha: "João Pereira" vira JP, "Renan" vira RE. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
}
