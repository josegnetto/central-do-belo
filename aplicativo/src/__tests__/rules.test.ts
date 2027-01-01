import { crowdLineup, changeFormation, countPicks, emptyLineup, FORMATION_IDS, FORMATIONS, placePlayer } from "@/lib/rules/lineup";
import { describeResult, MAX_PER_MATCH, missedChances, pointsAtStake, scoreMatch, type Guess, type MatchFacts } from "@/lib/rules/points";
import { boxProgress, duel, initials, nextTarget, projectedPosition } from "@/lib/rules/ranking";
import { streakOf, untilBonus } from "@/lib/rules/streak";
import { applyMatch, placeOf, simulate } from "@/lib/rules/table";
import { BELO_FINAL, FAN_CURVE, REAL_STARTERS, SQUAD, TABLE } from "@/lib/sample";

const guess: Guess = { belo: 2, rival: 1, first: 11 };
/** Time do torcedor: igual ao do técnico, menos um zagueiro. */
const picks = [1, 6, 3, 4, 2, 10, 5, 20, 11, 19, 7];
const facts = (belo: number, rival: number, first: MatchFacts["first"] = 11): MatchFacts => ({ belo, rival, first, starters: REAL_STARTERS });

describe("pontos do jogo", () => {
  test("o jogo perfeito soma 26", () => {
    expect(MAX_PER_MATCH).toBe(26);
    expect(scoreMatch(guess, REAL_STARTERS, facts(2, 1)).total).toBe(26);
  });
  test("67 minutos, 2 a 1: placar, primeiro gol e 10 titulares dão 25", () => {
    expect(scoreMatch(guess, picks, facts(2, 1))).toEqual({ winner: 5, exact: 5, first: 5, starters: 10, total: 25 });
  });
  test("3 a 1 com palpite de 2 a 1: acerta quem ganhou, não o placar, e faz 20", () => {
    expect(scoreMatch(guess, picks, BELO_FINAL)).toEqual({ winner: 5, exact: 0, first: 5, starters: 10, total: 20 });
  });
  test("com outro nome no primeiro gol, faz 15", () => {
    expect(scoreMatch({ ...guess, first: 9 }, picks, BELO_FINAL).total).toBe(15);
  });
  test("empate e derrota também contam como resultado", () => {
    expect(scoreMatch({ belo: 0, rival: 0, first: "ninguem" }, null, facts(1, 1)).winner).toBe(5);
    expect(scoreMatch({ belo: 0, rival: 1, first: "ninguem" }, null, facts(1, 3)).winner).toBe(5);
    expect(scoreMatch(guess, null, facts(1, 2)).total).toBe(5); // só o primeiro gol
  });
  test("0 a 0 cravado com 'ninguém' também chega a 26", () => {
    expect(scoreMatch({ belo: 0, rival: 0, first: "ninguem" }, REAL_STARTERS, facts(0, 0, "ninguem")).total).toBe(26);
  });
  test("sem palpite ainda pontua pelo time; sem nada, zero", () => {
    expect(scoreMatch(null, picks, BELO_FINAL).total).toBe(10);
    expect(scoreMatch(null, null, BELO_FINAL).total).toBe(0);
    expect(scoreMatch(null, [1, null, null], facts(1, 0)).starters).toBe(1);
  });
  test("o que ainda dá para ganhar", () => {
    expect(pointsAtStake({ guess: false, lineup: false })).toBe(26);
    expect(pointsAtStake({ guess: false, lineup: true })).toBe(15);
    expect(pointsAtStake({ guess: true, lineup: true })).toBe(0);
  });
  test("texto do resultado", () => {
    expect([describeResult(2, 1), describeResult(1, 1), describeResult(0, 2)]).toEqual(["vitória por 2 a 1", "empate em 1 a 1", "derrota por 2 a 0"]);
  });
  test("onde faltou: com 1 ponto de diferença, um titular empatava e o primeiro gol passava", () => {
    const score = scoreMatch({ ...guess, first: 9 }, picks, BELO_FINAL);
    expect(missedChances(score, 1).map((m) => [m.kind, m.verdict])).toEqual([["starter", "Empatava"], ["first", "Passava"], ["exact", "Passava"]]);
  });
});

describe("sequência", () => {
  test("quinto jogo seguido rende 5 pontos", () => {
    expect(streakOf(Array(4).fill("palpitou"))).toEqual({ count: 4, shield: true, bonus: 0 });
    expect(streakOf(Array(5).fill("palpitou"))).toEqual({ count: 5, shield: true, bonus: 5 });
    expect(streakOf(Array(10).fill("palpitou")).bonus).toBe(10);
    expect([untilBonus(0), untilBonus(3), untilBonus(5)]).toEqual([5, 2, 5]);
  });
  test("a folga segura um jogo esquecido, o segundo zera", () => {
    expect(streakOf(["palpitou", "palpitou", "faltou"])).toEqual({ count: 2, shield: false, bonus: 0 });
    expect(streakOf(["palpitou", "faltou", "faltou", "palpitou"]).count).toBe(1);
  });
  test("completar 5 devolve a folga", () => {
    const s = streakOf(["palpitou", "faltou", "palpitou", "palpitou", "palpitou", "palpitou"]);
    expect(s).toEqual({ count: 5, shield: true, bonus: 5 });
  });
});

describe("ranking", () => {
  test("as posições das telas aprovadas", () => {
    expect([0, 5, 10, 15, 20, 21, 26].map((p) => projectedPosition(FAN_CURVE, p))).toEqual([128, 121, 115, 110, 104, 100, 91]);
    expect(projectedPosition(FAN_CURVE, 40)).toBe(91);
  });
  test("mais ponto nunca dá lugar pior", () => {
    for (let p = 1; p <= 26; p++) expect(projectedPosition(FAN_CURVE, p)).toBeLessThanOrEqual(projectedPosition(FAN_CURVE, p - 1));
  });
  test("caminho até o Camarote", () => {
    expect(boxProgress(128, 128)).toBe(0);
    expect(boxProgress(128, 104)).toBeCloseTo(24 / 28);
    expect(boxProgress(128, 96)).toBe(1);
  });
  test("próximo alvo é o primeiro acima, e não quem empata", () => {
    const fans = [{ name: "Renan", points: 74 }, { name: "Tainá", points: 80 }, { name: "Bia", points: 73 }];
    expect(nextTarget(fans, 73)?.name).toBe("Renan");
    expect(nextTarget(fans, 74)?.name).toBe("Tainá");
    expect(nextTarget(fans, 90)).toBeNull();
  });
  test("duelo por rodada e iniciais", () => {
    expect(duel([19, 15, 24], [20, 17, 22])).toEqual({ me: 1, them: 2 });
    expect([initials("João Pereira"), initials("Renan"), initials("  ")]).toEqual(["JP", "RE", "?"]);
  });
});

describe("tabela", () => {
  const names = (rows: { code: string }[]) => rows.slice(0, 3).map((r) => r.code);
  test("vencer hoje deixa o Belo líder com 10, empatar mantém em segundo com 8", () => {
    const win = simulate(TABLE, "BOT", "TRE", "vencer");
    expect(names(win)).toEqual(["BOT", "TRE", "CAM"]);
    expect(win[0].points).toBe(10);
    const draw = simulate(TABLE, "BOT", "TRE", "empatar");
    expect([draw[0].code, draw[0].points, draw[1].points, placeOf(draw, "BOT")]).toEqual(["TRE", 10, 8, 2]);
    expect(simulate(TABLE, "BOT", "TRE", "perder")[0].points).toBe(12);
  });
  test("saldo da tabela sempre fecha em zero", () => {
    const sum = (rows: { balance: number }[]) => rows.reduce((s, r) => s + r.balance, 0);
    expect(sum(TABLE)).toBe(0);
    expect(sum(applyMatch(TABLE, "BOT", "TRE", 2))).toBe(0);
  });
});

describe("escalação", () => {
  test("todo esquema tem 11 lugares e um goleiro", () => {
    for (const id of FORMATION_IDS) {
      expect(FORMATIONS[id]).toHaveLength(11);
      expect(FORMATIONS[id].filter((s) => s.position === "gol")).toHaveLength(1);
    }
  });
  test("o time da torcida é o das telas, sem repetir ninguém em esquema nenhum", () => {
    expect(crowdLineup(SQUAD, "4-3-3").picks).toEqual(picks);
    for (const id of FORMATION_IDS) {
      const { picks: crowd } = crowdLineup(SQUAD, id);
      expect(crowd).not.toContain(null);
      expect(new Set(crowd).size).toBe(11);
    }
  });
  test("trocar de lugar quem já está em campo não duplica", () => {
    const full = { formation: "4-3-3" as const, picks, captain: 10 };
    const swapped = placePlayer(full, 8, 7);
    expect([swapped.picks[8], swapped.picks[10]]).toEqual([7, 11]);
    expect(new Set(swapped.picks).size).toBe(11);
    expect(placePlayer(full, 5, 8).captain).toBeNull(); // saiu o capitão
  });
  test("mudar o esquema aproveita quem cabe", () => {
    const next = changeFormation({ formation: "4-3-3", picks, captain: 10 }, "4-4-2");
    expect(countPicks(next)).toBe(10); // sobra um atacante, falta um meia
    expect(next.captain).toBe(10);
    expect(countPicks(changeFormation(emptyLineup(), "3-5-2"))).toBe(0);
  });
});
