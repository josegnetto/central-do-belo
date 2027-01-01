import { SQUAD } from "@/lib/data";
import { EXACT_SCORE_TOTAL, outcome, POINTS, scoreline, STARTERS, type FirstGoal, type Guess, type MatchFacts, type Score } from "@/lib/rules/points";

export interface ScorePart {
  id: "winner" | "exact" | "first" | "starters";
  title: string;
  /** O que você disse e o que aconteceu, em uma linha. */
  detail: string;
  got: number;
  max: number;
}

export const scorerName = (first: FirstGoal | null | undefined) =>
  first === null || first === undefined ? "" : first === "ninguem" ? "ninguém" : (SQUAD.find((p) => p.number === first)?.short ?? "");

const RESULT = { 1: "vitória do Belo", 0: "empate", [-1]: "derrota do Belo" } as const;

/** As quatro contas de um jogo, na mesma ordem em todas as telas. */
export function scoreParts(score: Score, guess: Guess | null, facts: MatchFacts, live = false): ScorePart[] {
  const said = guess ? scoreline(guess.belo, guess.rival) : "";
  const none = "Você não palpitou o placar";
  const actual = facts.first === "ninguem" ? (live ? "O Belo ainda não marcou" : "O Belo não marcou") : `Foi de ${scorerName(facts.first)}`;
  return [
    {
      id: "winner",
      title: "Quem ganha",
      detail: guess ? `Você disse ${RESULT[outcome(guess.belo, guess.rival)]}` : none,
      got: score.winner,
      max: POINTS.winner,
    },
    {
      id: "exact",
      title: "Placar exato",
      detail: guess ? `Você disse ${said}` : none,
      got: score.exact,
      max: EXACT_SCORE_TOTAL - POINTS.winner,
    },
    {
      id: "first",
      title: "Primeiro gol",
      detail: !guess ? none : score.first ? (guess.first === "ninguem" ? "Ninguém, como você disse" : scorerName(guess.first)) : `${actual}, você disse ${scorerName(guess.first)}`,
      got: score.first,
      max: POINTS.first,
    },
    {
      id: "starters",
      title: "Os 11 do time",
      detail: score.starters > 0 ? `${score.starters} dos 11 titulares` : "Você não montou o time",
      got: score.starters,
      max: STARTERS * POINTS.starter,
    },
  ];
}
