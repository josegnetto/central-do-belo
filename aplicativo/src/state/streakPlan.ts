import type { StreakStep } from "@/components/guide/StreakRow";
import { TODAY_ID } from "@/lib/data";
import { dayShort, local } from "@/lib/dates";
import { STREAK_BONUS, STREAK_GOAL } from "@/lib/rules/streak";
import { matchesAt, type FanView } from "./fan";

/** As cinco bolinhas da sequência: jogos já feitos, o de agora e os que faltam. */
export function streakPlan(fan: FanView, guessed: boolean): { steps: StreakStep[]; text: string } {
  const official = matchesAt(fan.finished).filter((m) => m.round !== undefined);
  const joined = fan.isNew ? official.findIndex((m) => m.id === TODAY_ID) : 0;
  const past = official.slice(joined).filter((m) => m.score);
  const inCycle = fan.streak.count % STREAK_GOAL;

  // De trás para a frente, até juntar os jogos deste ciclo. Folga usada no meio aparece.
  const done: StreakStep[] = [];
  let found = 0;
  for (let i = past.length - 1; i >= 0 && found < inCycle; i--) {
    const played = fan.record[i] === "palpitou";
    if (played) found++;
    done.unshift({ state: played ? "feito" : "folga", label: dayShort(past[i].date) });
  }

  const next = official.filter((m) => !m.score);
  const missing = STREAK_GOAL - inCycle;
  const ahead: StreakStep[] = next.slice(0, missing).map((m, i) => {
    const today = i === 0 && !fan.finished;
    return {
      state: today && guessed ? "feito" : i === missing - 1 ? "premio" : today ? "agora" : "falta",
      label: today ? "Hoje" : dayShort(m.date),
    };
  });

  const left = next.slice(0, missing).filter((_, i) => !(i === 0 && !fan.finished && guessed));
  const last = left[left.length - 1];
  const todayLeft = !fan.finished && !guessed;
  const text =
    left.length === 1
      ? `Palpite ${todayLeft ? "hoje" : `no dia ${local(last.date).day}`} e ganhe ${STREAK_BONUS} pontos extras.`
      : left.length === 2 && todayLeft
        ? `Palpite hoje e no dia ${local(last.date).day} e ganhe ${STREAK_BONUS} pontos extras.`
        : `Palpite ${todayLeft ? `hoje e nos próximos ${left.length - 1}` : `nos próximos ${left.length}`} jogos e ganhe ${STREAK_BONUS} pontos extras.`;
  return { steps: [...done, ...ahead], text };
}

/** Rodada que a pessoa jogou naquele jogo, se jogou. */
export const roundOf = (fan: FanView, matchId: string) => fan.rounds.find((r) => r.matchId === matchId);
