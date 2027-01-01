import { BOTAFOGO_PB } from "../belo";
import { NEUTRAL_COLOR, clubCrest, findClub, shortFor } from "../clubs";
import { FIXTURE_COMPETITIONS } from "../competitions";
import { normalize } from "../text";
import { saoPauloLocalToUtcIso } from "@/lib/format";
import type { PlayerPosition } from "../lineup";
import type { Fixture, Team } from "../types";

/**
 * Ajustes feitos à mão por cima do que a API-Football manda. É o único arquivo
 * a mexer quando ela erra ou atrasa algum dado; o painel em /admin/dados mostra
 * o que chegou dela e os ids para usar aqui.
 */

/* --------------------------------- Elenco --------------------------------- */

/**
 * Correções de jogadores, pelo id deles na API. O elenco do site é o do painel
 * (/admin/elenco); isto só vale para um titular que o técnico escale e ainda não
 * esteja lá. A API abrevia nomes ("R. Leal") e só separa goleiro, defensor, meio
 * e atacante.
 */
export const PLAYER_OVERRIDES: Record<number, { name?: string; number?: number; position?: PlayerPosition }> = {
  // 123456: { name: "Rodrigo Leal", number: 5, position: "VOL" },
};

/* ------------------------------ Fim de temporada -------------------------- */

/**
 * Campeão de cada edição encerrada ("competição-ano"), para a tabela não dar a
 * entender que o líder da primeira fase levou o título: a API não diz. É também
 * o que põe na tabela a etiqueta "Temporada encerrada" antes da virada do ano.
 */
export const CHAMPIONS: Record<string, string> = {
  "paraibano-2026": "Botafogo-PB",
  "serie-c-2026": "Maringá",
};

/**
 * Dia em que cada edição começa, para a tabela da que acabou dizer quando a
 * próxima vem. O Paraibano, pela federação; a Série C, pelo calendário da CBF.
 */
export const SEASON_START: Record<string, string> = {
  "paraibano-2027": "2027-01-16",
  "serie-c-2027": "2027-04-04",
};

/* ---------------------------------- Jogos --------------------------------- */

export interface ManualFixture {
  /**
   * Número do jogo no site. Não mude depois de publicado: o endereço da página
   * do jogo e os votos da torcida ficam ligados a ele.
   */
  id: number;
  /** "recopa", "paraibano", "serie-c", "copa-do-brasil" ou "copa-do-nordeste". */
  competition: string;
  season: number;
  round: string;
  /**
   * Data e hora em Brasília ("2027-01-16T16:00"), ou só a data ("2027-01-16")
   * enquanto o horário não sai. Com null, o jogo não aparece no site.
   */
  date: string | null;
  home: string;
  away: string;
  venue?: string;
  city?: string;
  /** Placar final (mandante, visitante), se o jogo acabou e a API não o trouxe. */
  score?: [number, number];
}

/**
 * Jogos para mostrar enquanto a API-Football não os publica. Basta preencher a
 * data. Quando ela publicar o mesmo jogo, vale o que vier dela (horário,
 * estádio, placar) e o número daqui continua, para não perder votos nem links.
 *
 * Recopa: mando sorteado na federação em 23/12/2026; empate vai aos pênaltis.
 * Depois do jogo, ponha o placar em `score`.
 *
 * Primeira fase do Paraibano de 2027, conforme a tabela básica da federação
 * (as datas ainda não tinham saído em 31/12/2026).
 */
export const MANUAL_FIXTURES: ManualFixture[] = [
  { id: 2700, competition: "recopa", season: 2027, round: "Jogo único", date: "2027-01-13T20:00", home: "Botafogo-PB", away: "Treze", venue: "Almeidão", city: "João Pessoa" },
  { id: 2701, competition: "paraibano", season: 2027, round: "1ª rodada", date: null, home: "Botafogo-PB", away: "Nacional de Patos" },
  { id: 2702, competition: "paraibano", season: 2027, round: "2ª rodada", date: null, home: "Serra Branca", away: "Botafogo-PB" },
  { id: 2703, competition: "paraibano", season: 2027, round: "3ª rodada", date: null, home: "Treze", away: "Botafogo-PB" },
  { id: 2704, competition: "paraibano", season: 2027, round: "4ª rodada", date: null, home: "Botafogo-PB", away: "Cruzeiro-PB" },
  { id: 2705, competition: "paraibano", season: 2027, round: "5ª rodada", date: null, home: "Sousa", away: "Botafogo-PB" },
  { id: 2706, competition: "paraibano", season: 2027, round: "6ª rodada", date: null, home: "Botafogo-PB", away: "Atlético Santa Rita" },
  { id: 2707, competition: "paraibano", season: 2027, round: "7ª rodada", date: null, home: "Botafogo-PB", away: "Campinense" },
  { id: 2708, competition: "paraibano", season: 2027, round: "8ª rodada", date: null, home: "Esporte de Patos", away: "Botafogo-PB" },
  { id: 2709, competition: "paraibano", season: 2027, round: "9ª rodada", date: null, home: "Botafogo-PB", away: "Atlético-PB" },
];

function teamNamed(name: string, id: number): Team {
  if (normalize(name) === normalize(BOTAFOGO_PB.name)) return BOTAFOGO_PB;
  const club = findClub(name);
  return {
    id,
    name: club?.name ?? name,
    short: club?.short ?? shortFor(name),
    color: club?.color ?? NEUTRAL_COLOR,
    crest: club && clubCrest(club),
  };
}

function toFixture(entry: ManualFixture): Fixture | null {
  const competition = FIXTURE_COMPETITIONS[entry.competition];
  if (!entry.date || !competition) return null;
  const timeTbd = !entry.date.includes("T");
  const kickoff = saoPauloLocalToUtcIso(timeTbd ? `${entry.date}T23:59` : entry.date);
  if (!kickoff) return null;
  return {
    id: entry.id,
    competition,
    season: entry.season,
    round: entry.round,
    kickoff,
    timeTbd,
    venue: entry.venue ?? "",
    city: entry.city ?? "",
    // Ids negativos: só precisam ser diferentes entre si e dos da API.
    home: teamNamed(entry.home, -entry.id * 2),
    away: teamNamed(entry.away, -entry.id * 2 - 1),
    status: entry.score ? "finished" : "scheduled",
    homeGoals: entry.score?.[0] ?? null,
    awayGoals: entry.score?.[1] ?? null,
  };
}

/** Mesmo confronto, mesmo mando, mesma competição e mesmo ano: é o mesmo jogo. */
const matchKey = (competition: string, season: number | undefined, home: string, away: string) =>
  [competition, season, normalize(home), normalize(away)].join("|");
const sameMatchKey = (f: Fixture) => matchKey(f.competition.id, f.season, f.home.name, f.away.name);

/** Um jogo da tabela básica que ainda não tem dia marcado. */
export interface UndatedMatch {
  id: number;
  /** "2ª rodada" */
  round: string;
  /** "Paraibano" */
  competition: string;
  season: number;
  opponent: Team;
  /** O Belo joga em casa? */
  home: boolean;
}

/**
 * As rodadas que já têm adversário e mando, mas não têm data: os jogos acima com
 * `date: null`. Cada uma sai da lista quando a API publica o jogo, ou quando uma
 * rodada mais à frente da mesma competição já foi jogada.
 */
export function undatedMatches(published: Fixture[], manual: ManualFixture[] = MANUAL_FIXTURES): UndatedMatch[] {
  const known = new Set(published.map(sameMatchKey));
  const lastPlayed = (entry: ManualFixture) =>
    Math.max(
      0,
      ...published
        .filter((f) => f.status === "finished" && f.competition.id === entry.competition && f.season === entry.season)
        .map((f) => parseInt(f.round, 10) || 0),
    );
  return manual
    .filter((entry) => !entry.date && FIXTURE_COMPETITIONS[entry.competition])
    .filter((entry) => !known.has(matchKey(entry.competition, entry.season, entry.home, entry.away)))
    .filter((entry) => parseInt(entry.round, 10) > lastPlayed(entry))
    .map((entry) => {
      const home = normalize(entry.home) === normalize(BOTAFOGO_PB.name);
      return {
        id: entry.id,
        round: entry.round,
        competition: FIXTURE_COMPETITIONS[entry.competition].shortName,
        season: entry.season,
        opponent: teamNamed(home ? entry.away : entry.home, -entry.id * 2),
        home,
      };
    });
}

/** Junta os jogos cadastrados à mão aos da API, em ordem de data. */
export function withManualFixtures(fromApi: Fixture[], manual: ManualFixture[] = MANUAL_FIXTURES): Fixture[] {
  const byMatch = new Map(manual.map(toFixture).filter((f) => f !== null).map((f) => [sameMatchKey(f), f]));
  if (byMatch.size === 0) return fromApi;
  const merged = fromApi.map((fixture) => {
    const own = byMatch.get(sameMatchKey(fixture));
    if (!own) return fixture;
    byMatch.delete(sameMatchKey(fixture));
    return { ...fixture, id: own.id };
  });
  return [...merged, ...byMatch.values()].sort((a, b) => a.kickoff.localeCompare(b.kickoff));
}
