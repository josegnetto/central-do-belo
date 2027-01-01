import type { PitchSpot } from "@/components/lineup/Pitch";
import { competitionLine, isBotafogo } from "@/lib/football/fixture";
import type { LiveState, Side } from "@/lib/football/live";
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

/** Os dados da página do jogo (MatchHub), já formatados no servidor. */
export interface MatchHubProps {
  fixture: LiveFixtureProps;
  details: {
    venue: string;
    kickoff: string;
    timeTbd: boolean;
    /** No lugar do placar, antes do jogo: "19h30", "16/01" enquanto o horário não sai, "×" com o jogo adiado. */
    headline: string;
    /** Embaixo do placar ou da hora: "sábado, 16 de janeiro", "dom, 23/08/2026", "Nova data a definir". */
    day: string;
    isToday: boolean;
    /** "Adiado", "Cancelado"...: o jogo saiu do curso normal. */
    note: string | null;
    finished: boolean;
    score: [number, number] | null;
    shootout: [number, number] | null;
    /** Endereço que cria o evento no Google Agenda; null quando o jogo já não vai acontecer. */
    agenda: string | null;
  };
  /** O jogo no momento em que a página foi montada: o placar de agora ou o final, com os lances. */
  initial: LiveState | null;
  /** Escalação do técnico: aparece com o jogo rolando. */
  official: { formation: string; spots: PitchSpot[] } | null;
  /** Escalação da torcida, sempre que há votos. */
  crowd: { formation: string; spots: PitchSpot[]; total: number } | null;
  compare: { same: number; officialOnly: string[]; crowdOnly: string[] } | null;
  votingOpen: boolean;
}
