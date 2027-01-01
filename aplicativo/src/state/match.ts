import { factsAt, periodAt } from "@/lib/live";
import { BELO_FINAL } from "@/lib/data";
import { scoreMatch, type MatchFacts, type Score } from "@/lib/rules/points";
import { app } from "./app";
import { live } from "./live";
import { useStore } from "@/state/createStore";

export interface LiveView {
  minute: number;
  period: string;
  ended: boolean;
  facts: MatchFacts;
  /** Quanto a pessoa faria se o jogo acabasse agora. */
  score: Score;
}

/** O jogo de hoje neste momento, já com os pontos do torcedor. */
export function useLiveMatch(): LiveView {
  const minute = useStore(live, (s) => s.minute);
  const half = useStore(live, (s) => s.half);
  const moment = useStore(app, (s) => s.moment);
  const guess = useStore(app, (s) => s.guess);
  const picks = useStore(app, (s) => s.lineup?.picks ?? null);
  const finished = moment === "depois" || moment === "semjogo";
  const facts = finished ? BELO_FINAL : factsAt(minute);
  return {
    minute: finished ? 90 : minute,
    period: finished ? "Fim de jogo" : periodAt(minute, half),
    ended: finished || minute >= 90,
    facts,
    score: scoreMatch(guess, picks, facts),
  };
}
