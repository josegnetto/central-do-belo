import type { Team } from "@/lib/football/types";
import type { Side } from "@/lib/football/live";

/** O que os componentes ao vivo precisam saber do jogo (tudo serializável, vem do servidor). */
export interface LiveFixtureProps {
  id: number;
  home: Team;
  away: Team;
  /** De que lado do placar o Botafogo-PB joga. */
  beloSide: Side;
  /** "Paraibano · 4ª rodada". */
  competition: string;
  /** Início do jogo (ISO): o placar ao vivo só é consultado perto dele. */
  kickoff: string;
}
