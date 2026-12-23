import { SQUAD } from "@/lib/data";
import { FORMATIONS } from "@/lib/rules/lineup";
import { MAX_PER_MATCH, type Guess } from "@/lib/rules/points";
import { climbTable, CLIMB_FROM, warmupMatch, warmupTeam } from "@/lib/warmup";

const starters = (scorer: number) => {
  const { lineup, gap, options } = warmupTeam(scorer);
  return lineup.picks.map((n, i) => (i === gap ? options[0] : n)) as number[];
};

test.each(SQUAD.map((p) => [p.short, p.number]))("com %s fazendo o gol, falta um lugar e há três para escolher", (_, scorer) => {
  const { lineup, gap, options } = warmupTeam(scorer as number);
  const inside = lineup.picks.filter((n) => n !== null);
  expect(inside).toHaveLength(10);
  expect(new Set(inside).size).toBe(10);
  expect(inside).toContain(scorer);
  expect(lineup.picks[gap]).toBeNull();
  expect(options).toHaveLength(3);
  const wanted = FORMATIONS["4-3-3"][gap].position;
  for (const shirt of options) {
    expect(inside).not.toContain(shirt);
    expect(SQUAD.find((p) => p.number === shirt)?.position).toBe(wanted);
  }
});

test("o jogo de treino acaba sempre no placar palpitado e rende os 26 pontos", () => {
  for (let belo = 1; belo <= 9; belo++) {
    for (let rival = 0; rival <= 9; rival++) {
      const guess: Guess = { belo, rival, first: 11 };
      const beats = warmupMatch(guess, starters(11));
      const end = beats[beats.length - 1];
      expect([end.facts.belo, end.facts.rival, end.minute, end.score.total]).toEqual([belo, rival, 90, MAX_PER_MATCH]);
      expect(end.goals.filter((g) => g.team === "belo")).toHaveLength(belo);
      expect(end.goals[0]).toMatchObject({ team: "belo", player: "Pedrinho" });
      const minutes = beats.map((b) => b.minute);
      expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
      expect(new Set(minutes).size).toBe(minutes.length);
      // Com o relógio correndo entre os lances, ninguém espera mais de meio minuto.
      expect(beats.reduce((sum, b) => sum + b.run + b.hold, 0)).toBeLessThan(30_000);
    }
  }
});

test("a fala acompanha o que mudou na conta", () => {
  const texts = (guess: Guess) => warmupMatch(guess, starters(11)).map((b) => b.text);
  expect(texts({ belo: 2, rival: 1, first: 11 })).toEqual([
    "Saiu a escalação! Seus 11 começam jogando e já valem 11.",
    "Gol! Pedrinho abriu o placar, como você disse. Belo na frente: mais 5 de quem ganha.",
    "Gol do Visitante. Calma, ainda tem jogo. Assim, os 5 de quem ganha não entram.",
    "Mais um do Belo, gol de Érick! É o placar que você cravou!",
    "Fim! 26 pontos, o máximo de um jogo. No treino sempre dá certo, viu?",
  ]);
  const draw = texts({ belo: 1, rival: 1, first: 11 });
  expect(draw[0]).toContain("E está empatado, como você disse.");
  expect(draw[1]).toContain("Assim, os 5 de quem ganha não entram.");
  expect(texts({ belo: 1, rival: 2, first: 11 })[3]).toBe("Gol do Visitante. Calma, ainda tem jogo. É o placar que você cravou!");
});

test.each([true, false])("os 26 pontos levam de 103º a 98º, passando cinco pessoas", (short) => {
  const place = (points: number) => climbTable(points, short).find((r) => r.me)!.position;
  expect([place(CLIMB_FROM), place(CLIMB_FROM + MAX_PER_MATCH)]).toEqual([103, 98]);
});
