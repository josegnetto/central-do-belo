import { SAMPLE_FAN, SQUAD } from "@/lib/data";
import { crowdLineup } from "@/lib/rules/lineup";
import type { AppState } from "@/state/app";
import { deriveFan } from "@/state/fan";
import { streakPlan } from "@/state/streakPlan";

const lineup = crowdLineup(SQUAD, "4-3-3");
const base: Pick<AppState, "fan" | "account" | "moment" | "guess" | "lineup"> = { fan: "exemplo", account: SAMPLE_FAN, moment: "antes", guess: null, lineup };
const plan = (change: Partial<typeof base>, guessed = false) => {
  const { steps, text } = streakPlan(deriveFan({ ...base, ...change }), guessed);
  return { states: steps.map((s) => s.state).join(" "), labels: steps.map((s) => s.label).join(" "), text };
};

test("antes do jogo faltam dois para o bônus", () => {
  expect(plan({})).toEqual({
    states: "feito feito feito agora premio",
    labels: "7 jan 11 jan 17 jan Hoje 25 jan",
    text: "Palpite hoje e no dia 25 e ganhe 5 pontos extras.",
  });
});

test("com o palpite dado, hoje já conta como feito", () => {
  expect(plan({}, true)).toMatchObject({ states: "feito feito feito feito premio", text: "Palpite no dia 25 e ganhe 5 pontos extras." });
});

test("depois do jogo, hoje entra nos feitos", () => {
  expect(plan({ moment: "depois", guess: { belo: 2, rival: 1, first: 11 } })).toMatchObject({
    states: "feito feito feito feito premio",
    labels: "7 jan 11 jan 17 jan 21 jan 25 jan",
    text: "Palpite no dia 25 e ganhe 5 pontos extras.",
  });
});

test("quem esqueceu hoje vê a folga segurando a sequência", () => {
  const missed = plan({ moment: "depois", lineup: null });
  expect(missed.states).toBe("feito feito feito folga falta premio");
  expect(missed.text).toBe("Palpite nos próximos 2 jogos e ganhe 5 pontos extras.");
});

test("quem acabou de chegar começa do primeiro jogo", () => {
  expect(plan({ fan: "novo" })).toMatchObject({ states: "agora falta falta falta premio", text: "Palpite hoje e nos próximos 4 jogos e ganhe 5 pontos extras." });
});
