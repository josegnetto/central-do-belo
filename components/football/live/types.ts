import { competitionLine, isBotafogo } from "@/lib/football/fixture";
import type { Side } from "@/lib/football/live";
import type { Fixture, Team } from "@/lib/football/types";

/** O mínimo para saber se um jogo está rolando. */
export interface LiveTarget {
  id: number;
  /** Início do jogo (ISO): o placar ao vivo só é consultado perto dele. */
  kickoff: string;
  /**
   * De onde vem o placar: da API, da simulação (dados de exemplo) ou de lugar
   * nenhum (jogo cadastrado à mão, que a API não tem).
   */
  source: "api" | "simulacao" | null;
}

/** O que os componentes ao vivo precisam saber do jogo (tudo serializável, vem do servidor). */
export interface LiveFixtureProps extends LiveTarget {
  home: Team;
  away: Team;
  /** De que lado do placar o Botafogo-PB joga. */
  beloSide: Side;
  /** "Paraibano · 4ª rodada". */
  competition: string;
}

/** `sample`: o site está com dados de exemplo (ver lib/football/mode.ts)? */
export function toLiveFixture(fixture: Fixture, sample: boolean): LiveFixtureProps {
  return {
    id: fixture.id,
    kickoff: fixture.kickoff,
    source: sample ? "simulacao" : fixture.apiId ? "api" : null,
    home: fixture.home,
    away: fixture.away,
    beloSide: isBotafogo(fixture.home) ? "home" : "away",
    competition: competitionLine(fixture),
  };
}
