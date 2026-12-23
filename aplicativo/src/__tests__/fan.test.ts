import { explainChange, factsAt, statsAt } from "@/lib/live";
import { crowdLineup } from "@/lib/rules/lineup";
import { scoreMatch, type Guess } from "@/lib/rules/points";
import { countdown, monthGrid, weekday, hour, dayShort } from "@/lib/dates";
import { SAMPLE_FAN, SQUAD, MATCHES } from "@/lib/data";
import { deriveFan, neighbors, nextMatch, tableAt, target } from "@/state/fan";
import { resultOf } from "@/state/result";
import type { AppState } from "@/state/app";

const guess: Guess = { belo: 2, rival: 1, first: 11 };
const lineup = crowdLineup(SQUAD, "4-3-3");
const base: Pick<AppState, "fan" | "account" | "moment" | "guess" | "lineup"> = { fan: "exemplo", account: SAMPLE_FAN, moment: "antes", guess: null, lineup };
const list = (s: typeof base) => neighbors(deriveFan(s)).map((n) => [n.position, n.name, n.points]);

test("antes do jogo, o ranking é o das telas aprovadas", () => {
  expect(list(base)).toEqual([[126, "Nando", 60], [127, "Renan", 59], [128, "João Pereira", 58], [129, "Bia", 57], [130, "Igor", 55]]);
  expect(target(deriveFan(base))?.name).toBe("Renan");
});

test("com 20 pontos passa Renan, vai a 104º e o próximo alvo é Tainá", () => {
  const fan = deriveFan({ ...base, moment: "depois", guess });
  expect([fan.today?.total, fan.points, fan.position, fan.streak.count]).toEqual([20, 78, 104, 4]);
  expect(target(fan)).toMatchObject({ name: "Tainá", points: 80 });
  expect(neighbors(fan).map((n) => n.name)).toEqual(["Rita", "Tainá", "João Pereira", "Renan", "Bia"]);
});

test("com 15 pontos falta 1 para empatar com Renan", () => {
  const fan = deriveFan({ ...base, moment: "depois", guess: { ...guess, first: 9 } });
  expect([fan.points, fan.position]).toEqual([73, 110]);
  expect(target(fan)).toMatchObject({ name: "Renan", points: 74 });
});

test("quem acabou de chegar entra no ranking com o primeiro ponto", () => {
  const fresh = { ...base, fan: "novo" as const, account: { name: "Ana", shirtName: "Ana", number: 12 } };
  const before = deriveFan(fresh);
  expect([before.points, before.position, before.rounds.length, before.streak.count]).toEqual([0, null, 0, 0]);
  expect(neighbors(before)).toEqual([]);
  const after = deriveFan({ ...fresh, moment: "semjogo", guess });
  expect([after.points, after.position, after.rounds.length]).toEqual([20, 312, 1]);
  const missed = deriveFan({ ...fresh, moment: "depois", lineup: null });
  expect([missed.points, missed.position, missed.streak.shield]).toEqual([0, null, true]);
});

test("o resultado compara com quem estava logo na frente", () => {
  const at = (g: Guess | null, extra: Partial<typeof base> = {}) => resultOf({ ...base, guess: g, ...extra });
  expect(at(guess)).toMatchObject({ kind: "passou", rival: { name: "Renan", points: 74 }, gap: 4 });
  expect(at({ ...guess, first: 9 })).toMatchObject({ kind: "faltou", rival: { name: "Renan" }, gap: 1 });
  expect(at({ belo: 3, rival: 1, first: 9 })).toMatchObject({ kind: "passou", gap: 4 });
  const nineRight = { ...lineup, picks: lineup.picks.map((n) => (n === 1 ? 12 : n)) };
  expect(at({ belo: 1, rival: 1, first: 11 }, { lineup: nineRight })).toMatchObject({ kind: "faltou", gap: 2 });
  expect(at(null, { lineup: null })).toEqual({ kind: "fora" });
  const fresh = { fan: "novo" as const };
  expect(at(guess, fresh)).toEqual({ kind: "estreia", position: 312 });
  expect(at({ belo: 0, rival: 2, first: "ninguem" }, { ...fresh, lineup: null })).toEqual({ kind: "branco" });
});

test("qualquer total mantém o ranking em ordem", () => {
  for (const fan of ["exemplo", "novo"] as const)
    for (const first of [11, 9, 7, "ninguem"] as const)
      for (let belo = 0; belo < 5; belo++)
        for (let rival = 0; rival < 5; rival++) {
          const rows = neighbors(deriveFan({ ...base, fan, moment: "depois", guess: { belo, rival, first } }));
          for (let i = 1; i < rows.length; i++) {
            expect(rows[i].points).toBeLessThanOrEqual(rows[i - 1].points);
            expect(rows[i].position).toBe(rows[i - 1].position + 1);
          }
        }
});

test("ao vivo: aos 67 minutos são 25 pontos e as estatísticas das telas", () => {
  expect(scoreMatch(guess, lineup.picks, factsAt(67)).total).toBe(25);
  expect(statsAt(67).map((s) => [s.belo, s.rival])).toEqual([[58, 42], [12, 7], [5, 2], [6, 3], [9, 12]]);
  for (let m = 1; m <= 90; m++) {
    const onTarget = statsAt(m)[2];
    expect(onTarget.belo).toBeGreaterThanOrEqual(factsAt(m).belo);
    expect(onTarget.rival).toBeGreaterThanOrEqual(factsAt(m).rival);
  }
});

test("a frase do lance diz o que mudou", () => {
  const at = (m: number) => scoreMatch(guess, lineup.picks, factsAt(m));
  expect(explainChange(at(22), at(23))).toBe("+10: quem ganha e primeiro gol. Se acabar agora, você faz 20.");
  expect(explainChange(at(51), at(52))).toBe("Saiu do seu palpite: quem ganha. Se acabar agora, você faz 15.");
  expect(explainChange(at(66), at(67))).toBe("+10: quem ganha e placar exato. Se acabar agora, você faz 25.");
  expect(explainChange(at(83), at(84))).toBe("Saiu do seu palpite: placar exato. Se acabar agora, você faz 20.");
});

test("no dia seguinte o Belo é líder e o próximo jogo é dia 25", () => {
  expect(tableAt(true)[0]).toMatchObject({ code: "BOT", points: 10, balance: 6, played: 4 });
  expect(nextMatch(true).id).toBe("p5");
  expect(nextMatch(false).id).toBe("p4");
});

test("datas no fuso da Paraíba", () => {
  const today = MATCHES.find((m) => m.id === "p4")!;
  expect([weekday(today.date), hour(today.date), dayShort(today.date)]).toEqual(["Quinta", "19h30", "21 jan"]);
  expect(monthGrid(2027, 0)[0]).toEqual([0, 0, 0, 0, 0, 1, 2]);
  expect([countdown(134 * 60_000), countdown(60 * 60_000), countdown(59_000)]).toEqual(["2h 14min", "1h", "menos de 1min"]);
});
