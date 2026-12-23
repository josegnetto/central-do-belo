import { FINAL_STATS, LIVE_EVENTS, REAL_STARTERS } from "@/lib/data";
import type { FirstGoal, MatchFacts, Score } from "@/lib/rules/points";
import type { MatchEvent, Stat } from "@/lib/types";
import { join } from "@/lib/words";

/** Lances até aquele minuto, do mais antigo ao mais novo. */
export const eventsUntil = (minute: number): MatchEvent[] => LIVE_EVENTS.filter((e) => e.minute <= minute);

/** Placar, primeiro gol e titulares naquele minuto. */
export function factsAt(minute: number): MatchFacts {
  const goals = eventsUntil(minute).filter((e) => e.kind === "gol");
  const belo = goals.filter((g) => g.team === "belo");
  const first: FirstGoal = belo[0]?.shirt ?? "ninguem";
  return { belo: belo.length, rival: goals.length - belo.length, first, starters: REAL_STARTERS };
}

/** Estatísticas naquele minuto. A posse fica igual, o resto cresce com o jogo. */
export function statsAt(minute: number): Stat[] {
  const share = Math.min(1, minute / 90);
  return FINAL_STATS.map((stat) =>
    stat.percent
      ? stat
      : { ...stat, belo: Math.round(stat.belo * share), rival: Math.round(stat.rival * share) },
  );
}

export function periodAt(minute: number, half: boolean): string {
  if (half) return "Intervalo";
  return minute >= 90 ? "Fim de jogo" : minute > 45 ? "2º tempo" : "1º tempo";
}

/** O que o lance mudou nos pontos do torcedor, em uma frase. */
export function explainChange(before: Score, after: Score): string {
  const parts = [
    [before.winner, after.winner, "quem ganha"],
    [before.exact, after.exact, "placar exato"],
    [before.first, after.first, "primeiro gol"],
  ] as const;
  const gained = parts.filter(([a, b]) => b > a).map(([, , label]) => label);
  const lost = parts.filter(([a, b]) => b < a).map(([, , label]) => label);
  const total = `Se acabar agora, você faz ${after.total}.`;
  if (gained.length) return `+${after.total - before.total}: ${join(gained)}. ${total}`;
  if (lost.length) return `Saiu do seu palpite: ${join(lost)}. ${total}`;
  return total;
}
