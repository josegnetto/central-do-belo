import { useEffect } from "react";
import { LIVE_EVENTS } from "@/lib/data";
import { haptics } from "@/lib/haptics";
import { explainChange, factsAt } from "@/lib/live";
import { scoreMatch } from "@/lib/rules/points";
import { app } from "./app";
import { createStore, useStore } from "./createStore";
import { showToast } from "./toast";

/** Jogo de demonstração: 90 minutos em cerca de um minuto. */
interface LiveState {
  minute: number;
  half: boolean;
  /** Parado para comemorar um gol ou no intervalo. */
  hold: number;
}
const START: LiveState = { minute: 0, half: false, hold: 2 };
export const live = createStore<LiveState>(START);

const TICK = 560;
export const FULL_TIME = 90;

function announce(minute: number) {
  const event = LIVE_EVENTS.find((e) => e.minute === minute && e.kind === "gol");
  if (!event) return;
  const { guess, lineup } = app.get();
  const before = scoreMatch(guess, lineup?.picks ?? null, factsAt(minute - 1));
  const after = scoreMatch(guess, lineup?.picks ?? null, factsAt(minute));
  if (event.team === "belo") haptics.win();
  else haptics.tap();
  const played = guess || lineup;
  showToast({
    icon: "ball",
    title: event.team === "belo" ? `Gol do Belo! ${event.title}, ${minute}'` : `${event.detail}. ${event.title}, ${minute}'`,
    text: played ? explainChange(before, after) : "Você não palpitou neste jogo, mas dá para acompanhar.",
    red: event.team === "belo",
  });
}

export const liveActions = {
  start: () => live.set(START),
  tick() {
    const { minute, half, hold } = live.get();
    if (minute >= FULL_TIME) return;
    if (hold > 0) return live.set({ hold: hold - 1 });
    if (half) return live.set({ half: false, minute: minute + 1 });
    const next = minute + 1;
    const goal = LIVE_EVENTS.some((e) => e.minute === next && e.kind === "gol");
    live.set({ minute: next, half: next === 45, hold: next === 45 ? 5 : goal ? 5 : 0 });
    announce(next);
  },
  /** Pula para o apito final. */
  finish: () => live.set({ minute: FULL_TIME, half: false, hold: 0 }),
};

/** Faz o relógio do jogo andar enquanto o momento for "ao vivo". Fica na raiz do app. */
export function useLiveEngine() {
  const running = useStore(app, (s) => s.moment === "aovivo");
  useEffect(() => {
    if (!running) return;
    liveActions.start();
    const timer = setInterval(liveActions.tick, TICK);
    return () => clearInterval(timer);
  }, [running]);
}
