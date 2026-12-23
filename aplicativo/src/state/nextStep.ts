import { router } from "expo-router";
import { fixtureName, nextMatch } from "./fan";
import { app, actions } from "./app";
import { useStore } from "./createStore";
import { showToast } from "./toast";
import { countPicks } from "@/lib/rules/lineup";
import { STARTERS } from "@/lib/rules/points";

export interface NextStep {
  id: "palpite" | "time" | "aovivo" | "resultado" | "aviso";
  label: string;
  go: () => void;
}

/** O que a pessoa pode fazer agora para ganhar ponto. Nulo quando já fez tudo. */
export function useNextStep(): NextStep | null {
  const moment = useStore(app, (s) => s.moment);
  const guess = useStore(app, (s) => s.guess);
  const lineup = useStore(app, (s) => s.lineup);
  const next = nextMatch(true);
  const reminded = useStore(app, (s) => s.reminders.includes(next.id));

  if (moment === "aovivo") return { id: "aovivo", label: "Acompanhar o jogo", go: () => router.push("/ao-vivo") };
  if (moment === "depois") return { id: "resultado", label: "Ver meus pontos", go: () => router.push("/depois-do-jogo") };
  if (moment === "semjogo") {
    return {
      id: "aviso",
      label: reminded ? "Aviso ligado" : "Me avise do próximo jogo",
      go: () => remind(next.id, reminded, fixtureName(next)),
    };
  }
  if (!guess) return { id: "palpite", label: "Dar palpite", go: () => router.push("/palpite") };
  if (countPicks(lineup) < STARTERS) return { id: "time", label: "Montar meu time", go: () => router.push("/escalacao") };
  return null;
}

/** Liga ou desliga o aviso de um jogo e conta o que vai acontecer. */
export function remind(id: string, on: boolean, name: string) {
  actions.toggleReminder(id);
  showToast(
    on
      ? { icon: "bell", title: "Aviso desligado", text: name }
      : { icon: "bell", title: "Aviso ligado", text: `A gente chama quando abrirem os palpites de ${name}.` },
  );
}
