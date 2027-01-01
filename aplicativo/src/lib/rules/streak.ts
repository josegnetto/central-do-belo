/**
 * Sequência: cada jogo com palpite conta 1. A cada 5 seguidos, 5 pontos extras.
 * Quem esquece um jogo gasta a folga guardada e não perde a sequência. A folga
 * volta quando a pessoa completa os próximos 5. Sem sequência começada não há o
 * que proteger, então a folga não é gasta à toa.
 */

export const STREAK_GOAL = 5;
export const STREAK_BONUS = 5;

export type RoundPlayed = "palpitou" | "faltou";

export interface Streak {
  count: number;
  /** Ainda tem a folga guardada. */
  shield: boolean;
  /** Pontos extras que a sequência já rendeu. */
  bonus: number;
}

export function streakOf(rounds: readonly RoundPlayed[]): Streak {
  let count = 0;
  let shield = true;
  let bonus = 0;
  for (const round of rounds) {
    if (round === "faltou") {
      if (count > 0 && shield) shield = false;
      else count = 0;
      continue;
    }
    count += 1;
    if (count % STREAK_GOAL === 0) {
      bonus += STREAK_BONUS;
      shield = true;
    }
  }
  return { count, shield, bonus };
}

/** Quantos jogos faltam para o próximo bônus. */
export function untilBonus(count: number): number {
  return STREAK_GOAL - (count % STREAK_GOAL);
}
