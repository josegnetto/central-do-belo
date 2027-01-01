import type { SquadPlayer } from "@/lib/rules/lineup";
import type { FirstGoal } from "@/lib/rules/points";

export interface Team {
  code: string;
  name: string;
  /** Nome curto, para letreiro e lista. */
  short: string;
}

export interface Player extends SquadPlayer {
  name: string;
  /** Como aparece no campinho. */
  short: string;
  role: string;
  isNew?: boolean;
}

export interface Goal {
  team: "belo" | "rival";
  player: string;
  /** Camisa, quando o gol é do Belo. */
  shirt?: number;
  minute: number;
  assist?: string;
}

export interface Match {
  id: string;
  /** Data e hora com fuso, por exemplo 2027-01-21T19:30:00-03:00. */
  date: string;
  competition: "Paraibano" | "Amistoso";
  round?: number;
  rival: string;
  /** O Belo joga em casa. */
  home: boolean;
  venue: string;
  score?: { belo: number; rival: number };
  goals?: Goal[];
}

export interface MatchEvent {
  minute: number;
  kind: "gol" | "troca" | "amarelo";
  team: "belo" | "rival";
  title: string;
  detail: string;
  /** Camisa de quem fez o gol do Belo ou de quem entrou. */
  shirt?: number;
}

export interface Stat {
  label: string;
  belo: number;
  rival: number;
  percent?: boolean;
}

/** Um jogo que o torcedor já jogou. */
export interface PlayedRound {
  matchId: string;
  round: number;
  winner: number;
  exact: number;
  first: number;
  starters: number;
  total: number;
  /** Lugar na rodada. */
  position: number;
  leaders: { name: string; points: number }[];
}

export interface RankedFan {
  name: string;
  points: number;
  /** Já mandou o palpite do próximo jogo. */
  ready?: boolean;
}

export interface MarketVote {
  id: string;
  /** Chegada ou saída. */
  way: "chega" | "sai";
  first: string;
  last: string;
  shirt: number;
  detail: string;
  question: string;
  yes: string;
  no: string;
  /** Quantos por cento da torcida respondem sim. */
  crowdYes: number;
  skin: string;
  hair: string;
}

export interface Movement {
  id: string;
  way: "chega" | "sai";
  name: string;
  detail: string;
  status: "Oficial" | "Negociando";
}

export interface MatchResult {
  belo: number;
  rival: number;
  first: FirstGoal;
  starters: readonly number[];
}
