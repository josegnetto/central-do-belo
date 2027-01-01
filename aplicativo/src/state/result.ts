import { NEAR_AFTER } from "@/lib/data";
import type { RankedFan } from "@/lib/types";
import type { AppState } from "./app";
import { deriveFan, target } from "./fan";

export type Result =
  /** Não palpitou nem montou time. */
  | { kind: "fora" }
  /** Primeiro jogo da pessoa, com pontos. */
  | { kind: "estreia"; position: number }
  /** Primeiro jogo da pessoa, sem nenhum acerto. */
  | { kind: "branco" }
  /** Comparado com quem estava logo na frente antes do jogo. `gap` é a distância. */
  | { kind: "passou" | "empatou" | "faltou"; rival: RankedFan; gap: number };

/** O que contar para a pessoa quando o jogo acaba. */
export function resultOf(state: Pick<AppState, "fan" | "account" | "guess" | "lineup">): Result {
  const after = deriveFan({ ...state, moment: "depois" });
  if (!after.played) return { kind: "fora" };
  const chased = target(deriveFan({ ...state, moment: "antes" }));
  if (!chased) return after.position === null ? { kind: "branco" } : { kind: "estreia", position: after.position };
  const rival = NEAR_AFTER.find((n) => n.name === chased.name) ?? chased;
  const gap = after.points - rival.points;
  return { kind: gap > 0 ? "passou" : gap === 0 ? "empatou" : "faltou", rival, gap: Math.abs(gap) };
}
