import type { Curve } from "@/lib/rules/ranking";
import type { PlayedRound, RankedFan } from "@/lib/types";

/** Torcedor de exemplo, com três rodadas jogadas. É quem aparece nas telas aprovadas. */
export const SAMPLE_FAN = { name: "João Pereira", shirtName: "João", number: 8, since: "janeiro de 2027" };
export const SAMPLE_POSITION = 128;

/** Lugar esperado do torcedor de exemplo para cada total de pontos no jogo de hoje. */
export const FAN_CURVE: Curve = [[0, 128], [5, 121], [10, 115], [20, 104], [21, 100], [26, 91]];

/** O mesmo, para quem acabou de chegar com zero. */
export const TOTAL_FANS = 412;
export const NEWCOMER_CURVE: Curve = [[0, 413], [1, 409], [5, 392], [10, 366], [15, 341], [20, 312], [26, 274]];

export const SAMPLE_ROUNDS: PlayedRound[] = [
  {
    matchId: "p1", round: 1, winner: 5, exact: 0, first: 5, starters: 9, total: 19, position: 61,
    leaders: [{ name: "Marina Sá", points: 24 }, { name: "Tiago Reis", points: 23 }, { name: "Lúcia Melo", points: 22 }],
  },
  {
    matchId: "p2", round: 2, winner: 5, exact: 0, first: 0, starters: 10, total: 15, position: 140,
    leaders: [{ name: "Lúcia Melo", points: 23 }, { name: "Marina Sá", points: 22 }, { name: "Tiago Reis", points: 21 }],
  },
  {
    matchId: "p3", round: 3, winner: 5, exact: 5, first: 5, starters: 9, total: 24, position: 12,
    leaders: [{ name: "Marina Sá", points: 26 }, { name: "Tiago Reis", points: 26 }, { name: "Paulo Neri", points: 25 }],
  },
];

/** Os primeiros da rodada de hoje, depois do jogo. */
export const TODAY_LEADERS = [
  { name: "Tiago Reis", points: 26 },
  { name: "Paulo Neri", points: 25 },
  { name: "Marina Sá", points: 22 },
];
/** Lugar na rodada de hoje para cada total. */
export const ROUND_CURVE: Curve = [[0, 402], [5, 340], [10, 236], [15, 118], [20, 31], [25, 3], [26, 1]];

/** Vizinhos de ranking do torcedor de exemplo antes do jogo. */
export const NEAR_BEFORE: RankedFan[] = [
  { name: "Nando", points: 60, ready: false },
  { name: "Renan", points: 59, ready: true },
  { name: "Bia", points: 57, ready: true },
  { name: "Igor", points: 55, ready: false },
];
/** Os mesmos e outros mais acima, com os pontos de hoje somados. */
export const NEAR_AFTER: RankedFan[] = [
  { name: "Duda", points: 88 },
  { name: "Samuel", points: 85 },
  { name: "Rita", points: 82 },
  { name: "Tainá", points: 80 },
  { name: "Renan", points: 74 },
  { name: "Bia", points: 73 },
  { name: "Nando", points: 72 },
  { name: "Igor", points: 64 },
  { name: "Otto", points: 62 },
];
/** Quem está perto de quem acabou de chegar, depois do jogo. */
export const NEAR_NEWCOMER: RankedFan[] = [
  { name: "Sofia", points: 31 },
  { name: "Heitor", points: 28 },
  { name: "Nina", points: 24 },
  { name: "Léo", points: 21 },
  { name: "Bruna", points: 18 },
  { name: "Caíque", points: 13 },
  { name: "Tati", points: 9 },
  { name: "Joca", points: 4 },
  { name: "Mila", points: 2 },
];

export const PODIUM_BEFORE: RankedFan[] = [
  { name: "Marina Sá", points: 72 },
  { name: "Tiago Reis", points: 70 },
  { name: "Lúcia Melo", points: 69 },
];
export const PODIUM_AFTER: RankedFan[] = [
  { name: "Tiago Reis", points: 96 },
  { name: "Marina Sá", points: 94 },
  { name: "Lúcia Melo", points: 92 },
];

export interface Friend extends RankedFan {
  /** Pontos em cada rodada que já passou. */
  rounds: number[];
  /** Pontos no jogo de hoje. */
  today: number;
  guess: { belo: number; rival: number } | null;
}
export const GROUP_NAME = "Turma da Sombra";
export const FRIENDS: Friend[] = [
  { name: "Renan", points: 59, rounds: [20, 17, 22], today: 15, ready: true, guess: { belo: 2, rival: 0 } },
  { name: "Bia", points: 57, rounds: [18, 20, 19], today: 16, ready: true, guess: { belo: 1, rival: 0 } },
  { name: "Davi", points: 51, rounds: [17, 14, 20], today: 9, ready: false, guess: null },
  { name: "Larissa", points: 47, rounds: [15, 16, 16], today: 11, ready: true, guess: { belo: 1, rival: 1 } },
];

/** Os placares mais escolhidos pela torcida para hoje, em porcentagem. */
export const CROWD_SCORES = [
  { belo: 2, rival: 1, share: 31 },
  { belo: 1, rival: 0, share: 22 },
  { belo: 2, rival: 0, share: 18 },
];
/** Os três nomes mais apostados para o primeiro gol. */
export const CROWD_SCORERS = [11, 19, 7];
