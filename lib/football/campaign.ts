import { getOpponent, isBotafogo, resultForBelo } from "./fixture";
import type { Fixture, FormResult, StandingRow } from "./types";

/** Os números do Belo num conjunto de jogos: uma competição, uma temporada, o que for. */
export interface Campaign {
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
}

/** Soma os jogos encerrados. Decisão por pênaltis conta como empate, como na tabela. */
export function campaignOf(fixtures: Fixture[]): Campaign {
  const total: Campaign = { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 };
  for (const fixture of fixtures) {
    const result = resultForBelo(fixture);
    if (!result) continue;
    const home = isBotafogo(fixture.home);
    total.played += 1;
    total.won += Number(result === "V");
    total.drawn += Number(result === "E");
    total.lost += Number(result === "D");
    total.goalsFor += (home ? fixture.homeGoals : fixture.awayGoals) ?? 0;
    total.goalsAgainst += (home ? fixture.awayGoals : fixture.homeGoals) ?? 0;
  }
  return total;
}

/** A linha de uma tabela como campanha, para quando os jogos dela já saíram da lista. */
export function campaignOfRow({ played, won, drawn, lost, goalsFor, goalsAgainst }: StandingRow): Campaign {
  return { played, won, drawn, lost, goalsFor, goalsAgainst };
}

/** "+6", "0", "-3". */
export function goalDiff({ goalsFor, goalsAgainst }: Pick<Campaign, "goalsFor" | "goalsAgainst">): string {
  const diff = goalsFor - goalsAgainst;
  return diff > 0 ? `+${diff}` : String(diff);
}

/** Um jogo contra o Belo, no mínimo que a tabela precisa para contá-lo. */
export interface VersusMatch {
  id: number;
  /** "7ª rodada", "Final"... */
  round: string;
  home: string;
  away: string;
  score: [number, number];
  /** Do ponto de vista do Belo. */
  result: FormResult;
}

/** Os jogos encerrados do Belo separados por adversário, do mais antigo para o mais recente. */
export function versusByOpponent(fixtures: Fixture[]): Record<string, VersusMatch[]> {
  const groups: Record<string, VersusMatch[]> = {};
  for (const fixture of fixtures) {
    const result = resultForBelo(fixture);
    if (!result) continue;
    (groups[getOpponent(fixture).name] ??= []).push({
      id: fixture.id,
      round: fixture.round,
      home: fixture.home.name,
      away: fixture.away.name,
      score: [fixture.homeGoals ?? 0, fixture.awayGoals ?? 0],
      result,
    });
  }
  return groups;
}
