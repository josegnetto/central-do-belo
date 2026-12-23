import { SQUAD } from "@/lib/data";
import { crowdLineup, FORMATIONS, type Lineup } from "@/lib/rules/lineup";
import { outcome, scoreMatch, type Guess, type MatchFacts, type Score } from "@/lib/rules/points";
import type { Goal } from "@/lib/types";

/** O aquecimento é um jogo de treino. O adversário não é nenhum clube de verdade. */
export const WARMUP_RIVAL = "VIS";

const player = (shirt: number) => SQUAD.find((p) => p.number === shirt)!;

export interface WarmupTeam {
  lineup: Lineup;
  /** Lugar vazio, para a pessoa completar. */
  gap: number;
  /** Quem pode entrar ali. */
  options: number[];
}

/**
 * O time da torcida com quem a pessoa escolheu para o primeiro gol e um lugar
 * vazio. O vazio nunca é o de quem faz o gol.
 */
export function warmupTeam(scorer: number): WarmupTeam {
  const slots = FORMATIONS["4-3-3"];
  const picks = crowdLineup(SQUAD, "4-3-3").picks.slice();
  const star = player(scorer);
  if (!picks.includes(scorer)) {
    const [px, py] = star.spot;
    const far = (i: number) => Math.abs(slots[i].x - px) + Math.abs(slots[i].y - py);
    const places = slots.flatMap((s, i) => (s.position === star.position ? [i] : []));
    picks[places.sort((a, b) => far(a) - far(b))[0]] = scorer;
  }
  // Centroavante quando o gol é de alguém do meio. Volante nos outros casos.
  const gap = star.position === "mei" ? 9 : 6;
  const owner = picks[gap]!;
  const position = slots[gap].position;
  const bench = SQUAD.filter((p) => p.position === position && !picks.includes(p.number)).sort((a, b) => b.crowd - a.crowd);
  picks[gap] = null;
  return { lineup: { formation: "4-3-3", picks, captain: null }, gap, options: [owner, ...bench.map((p) => p.number)].slice(0, 3) };
}

export interface Beat {
  minute: number;
  facts: MatchFacts;
  goals: Goal[];
  score: Score;
  /** O que a estrela diz nesse momento. */
  text: string;
  mood: "olha" | "feliz" | "surpresa" | "baixo";
  /** Quanto o relógio leva para correr até este lance, em milésimos. */
  run: number;
  /** Quanto tempo fica na tela, em milésimos. */
  hold: number;
}

const RIVAL_NAMES = ["Dedé", "Nino", "Zuca"];

/**
 * O jogo de treino, gol a gol. Acaba sempre com o placar que a pessoa disse, para
 * ela ver as quatro contas entrando.
 */
export function warmupMatch(guess: Guess, starters: readonly number[]): Beat[] {
  const order: Goal["team"][] = ["belo"];
  let belo = guess.belo - 1;
  let rival = guess.rival;
  while (belo + rival > 0) {
    const theirs = rival > 0 && (order[order.length - 1] === "belo" || belo === 0);
    order.push(theirs ? "rival" : "belo");
    if (theirs) rival--;
    else belo--;
  }

  const first = guess.first as number;
  const forwards = [...starters].filter((n) => n !== first && player(n).position === "ata");
  // Jogo de muitos gols passa mais depressa.
  const calm = order.length <= 4;
  const hold = calm ? 2600 : Math.max(620, 10400 / order.length);
  const run = calm ? 950 : 480;
  let facts: MatchFacts = { belo: 0, rival: 0, first: "ninguem", starters };
  let goals: Goal[] = [];
  let score = scoreMatch(guess, starters, facts);
  const beats: Beat[] = [
    {
      minute: 0,
      facts,
      goals,
      score,
      mood: "feliz",
      run: 0,
      hold: 2800,
      text: `Saiu a escalação! Seus 11 começam jogando e já valem 11.${score.winner ? " E está empatado, como você disse." : ""}`,
    },
  ];

  order.forEach((team, i) => {
    const minute = Math.round(10 + ((i + 0.5) * 74) / order.length);
    const mine = order.slice(0, i).filter((t) => t === "belo").length;
    const name = team === "rival" ? RIVAL_NAMES[i % RIVAL_NAMES.length] : player(i === 0 ? first : forwards[(mine - 1) % forwards.length]).short;
    facts = { ...facts, [team]: facts[team] + 1, first };
    goals = [...goals, { team, player: name, minute }];
    const now = scoreMatch(guess, starters, facts);
    const what = i === 0 ? `Gol! ${name} abriu o placar, como você disse.` : team === "belo" ? `Mais um do Belo, gol de ${name}!` : "Gol do Visitante. Calma, ainda tem jogo.";
    const so =
      now.exact > score.exact
        ? "É o placar que você cravou!"
        : now.winner > score.winner
          ? `${{ 1: "Belo na frente", 0: "Empatado", [-1]: "Visitante na frente" }[outcome(facts.belo, facts.rival)]}: mais 5 de quem ganha.`
          : now.winner < score.winner
            ? "Assim, os 5 de quem ganha não entram."
            : "";
    score = now;
    beats.push({ minute, facts, goals, score, mood: team === "belo" ? "feliz" : "baixo", run, hold, text: [what, so].filter(Boolean).join(" ") });
  });

  beats.push({ minute: 90, facts, goals, score, mood: "feliz", run, hold: 0, text: `Fim! ${score.total} pontos, o máximo de um jogo. No treino sempre dá certo, viu?` });
  return beats;
}

/** Gente em volta do Camarote, para a pessoa subir no ranking de treino. */
const CROWD = [
  { name: "Clara Melo", points: 74 },
  { name: "Caio Luna", points: 70 },
  { name: "Bia Reis", points: 66 },
  { name: "Davi Lira", points: 63 },
  { name: "Nanda Cruz", points: 58 },
  { name: "Téo Ramos", points: 52 },
  { name: "Lia Porto", points: 43 },
];
export const CLIMB_FROM = 45;

/** O pedaço do ranking que aparece no treino. `short` tira as pontas, para celular baixo. */
export function climbTable(mine: number, short: boolean) {
  const crowd = short ? CROWD.slice(1, -1) : CROWD;
  const start = short ? 98 : 97;
  return [...crowd.map((fan) => ({ ...fan, me: false })), { name: "Você", points: mine, me: true }]
    .sort((a, b) => b.points - a.points)
    .map((fan, i) => ({ ...fan, position: start + i }));
}
