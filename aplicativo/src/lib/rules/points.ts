/**
 * Regras de pontos de um jogo. São quatro jeitos de pontuar e a soma é sempre a
 * mesma: 5 + 5 + 5 + 11 = 26.
 *
 *  - quem ganha (vitória do Belo, empate ou derrota): 5
 *  - placar exato: mais 5, por isso cravar o placar dá 10 no total
 *  - quem faz o primeiro gol do Belo: 5
 *  - cada titular certo: 1, até 11
 */

export const POINTS = { winner: 5, exact: 5, first: 5, starter: 1 } as const;
export const STARTERS = 11;
export const MAX_PER_MATCH =
  POINTS.winner + POINTS.exact + POINTS.first + STARTERS * POINTS.starter;
/** O que o placar vale sozinho, quando é cravado. */
export const EXACT_SCORE_TOTAL = POINTS.winner + POINTS.exact;
/** Cada palpite do Mercado. */
export const MARKET_POINTS = 5;

/** Camisa de quem faz o primeiro gol do Belo, ou "ninguem" se o Belo não marcar. */
export type FirstGoal = number | "ninguem";

export interface Guess {
  belo: number;
  rival: number;
  first: FirstGoal;
}

/** O que aconteceu (ou está acontecendo) no jogo. */
export interface MatchFacts {
  belo: number;
  rival: number;
  first: FirstGoal;
  /** Camisas dos onze que o técnico escalou. Vazio enquanto não sai a escalação. */
  starters: readonly number[];
}

export interface Score {
  winner: number;
  exact: number;
  first: number;
  starters: number;
  total: number;
}

export const NO_SCORE: Score = { winner: 0, exact: 0, first: 0, starters: 0, total: 0 };

/** 1 vitória do Belo, 0 empate, -1 derrota. */
export function outcome(belo: number, rival: number): -1 | 0 | 1 {
  return belo > rival ? 1 : belo < rival ? -1 : 0;
}

/** Pontos de um palpite. Vale para o fim do jogo e para o "se acabar agora". */
export function scoreMatch(
  guess: Guess | null,
  picks: readonly (number | null)[] | null,
  facts: MatchFacts,
): Score {
  const winner =
    guess && outcome(guess.belo, guess.rival) === outcome(facts.belo, facts.rival)
      ? POINTS.winner
      : 0;
  const exact =
    guess && guess.belo === facts.belo && guess.rival === facts.rival ? POINTS.exact : 0;
  const first = guess && guess.first === facts.first ? POINTS.first : 0;
  const starters =
    (picks ?? []).filter((shirt) => shirt !== null && facts.starters.includes(shirt)).length *
    POINTS.starter;
  return { winner, exact, first, starters, total: winner + exact + first + starters };
}

/** Quanto ainda dá para ganhar no jogo com o que falta preencher. */
export function pointsAtStake(done: { guess: boolean; lineup: boolean }): number {
  return (
    (done.guess ? 0 : EXACT_SCORE_TOTAL + POINTS.first) +
    (done.lineup ? 0 : STARTERS * POINTS.starter)
  );
}

export const scoreline = (belo: number, rival: number) => `${belo} a ${rival}`;

/** "vitória por 2 a 1", "empate em 1 a 1", "derrota por 2 a 1". */
export function describeResult(belo: number, rival: number): string {
  const result = outcome(belo, rival);
  if (result === 0) return `empate em ${scoreline(belo, rival)}`;
  return result > 0
    ? `vitória por ${scoreline(belo, rival)}`
    : `derrota por ${scoreline(rival, belo)}`;
}

export interface MissedChance {
  kind: "winner" | "exact" | "first" | "starter";
  points: number;
  /** O que teria mudado no duelo com quem estava na frente. */
  verdict: "Passava" | "Empatava" | "Não bastava";
}

/**
 * Onde dava para ter feito mais, para a tela de quando faltou pouco. `deficit` é
 * quantos pontos o rival ficou na frente.
 */
export function missedChances(score: Score, deficit: number): MissedChance[] {
  const missed: Omit<MissedChance, "verdict">[] = [];
  if (score.starters < STARTERS) missed.push({ kind: "starter", points: POINTS.starter });
  if (!score.first) missed.push({ kind: "first", points: POINTS.first });
  if (!score.winner) missed.push({ kind: "winner", points: POINTS.winner });
  else if (!score.exact) missed.push({ kind: "exact", points: POINTS.exact });
  return missed.map((chance) => ({
    ...chance,
    verdict:
      chance.points > deficit ? "Passava" : chance.points === deficit ? "Empatava" : "Não bastava",
  }));
}
