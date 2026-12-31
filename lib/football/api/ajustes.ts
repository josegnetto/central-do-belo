import { BOTAFOGO_PB } from "../belo";
import { NEUTRAL_COLOR, findClub, shortFor } from "../clubs";
import { FIXTURE_COMPETITIONS } from "../competitions";
import { normalize } from "../text";
import { saoPauloLocalToUtcIso } from "@/lib/format";
import type { PlayerPosition, SquadPlayer } from "../lineup";
import type { Fixture, Team } from "../types";

/**
 * Ajustes feitos à mão por cima do que a API-Football manda. É o único arquivo
 * a mexer quando ela erra ou atrasa algum dado; o painel em /admin/dados mostra
 * o que chegou dela e os ids para usar aqui.
 */

/* --------------------------------- Elenco --------------------------------- */

/**
 * Elenco de 2027, passado pela redação em 31/12/2026. Enquanto houver nomes
 * aqui, vale esta lista e não a da API, que ainda traz o elenco de 2026. O
 * Mercado da Bola continua valendo por cima. Para voltar à API, esvazie a lista.
 *
 * O id não muda depois de publicado (os votos da torcida ficam ligados a ele):
 * quem já estava na API usa o dela; os novos, de 800000001 em diante.
 * Camisa 0 é "ainda sem número": o campo mostra as iniciais.
 */
export const MANUAL_SQUAD: SquadPlayer[] = [
  { id: 418845, name: "Leandro", position: "GOL", number: 0 },
  { id: 800000001, name: "Rokenedy", position: "GOL", number: 0 },
  { id: 658145, name: "Edilson", position: "GOL", number: 0 },
  { id: 800000002, name: "Mateus Sales", position: "GOL", number: 0 },
  { id: 800000003, name: "Nino Paraíba", position: "LAT", number: 0 },
  { id: 353410, name: "Erick", position: "LAT", number: 0 },
  { id: 195440, name: "Léo Pereira", position: "LAT", number: 0 },
  { id: 800000004, name: "PK", position: "LAT", number: 0 },
  { id: 800000005, name: "França", position: "LAT", number: 0 },
  { id: 800000006, name: "Júnior Sergipano", position: "ZAG", number: 0 },
  { id: 654287, name: "Ítalo", position: "ZAG", number: 0 },
  { id: 800000007, name: "Breno Roma", position: "ZAG", number: 0 },
  { id: 800000008, name: "André Pereira", position: "ZAG", number: 0 },
  { id: 9574, name: "Thallyson", position: "MEI", number: 0 },
  { id: 9716, name: "Igor Maduro", position: "MEI", number: 0 },
  { id: 576756, name: "Caio Garcia", position: "MEI", number: 0 },
  { id: 635313, name: "Lucas Couto", position: "MEI", number: 0 },
  { id: 800000009, name: "Lucas Matheus", position: "MEI", number: 0 },
  { id: 800000010, name: "André Coutinho", position: "MEI", number: 0 },
  { id: 800000011, name: "Gilberto", position: "ATA", number: 0 },
  { id: 291916, name: "Dudu Hatamoto", position: "ATA", number: 0 },
];

/**
 * Correções de jogadores, pelo id deles na API. Ela abrevia nomes ("R. Leal") e
 * só separa goleiro, defensor, meio e atacante: lateral (LAT) e volante (VOL),
 * que o montador de escalação usa para sugerir quem vai em cada vaga, saem daqui.
 */
export const PLAYER_OVERRIDES: Record<number, { name?: string; number?: number; position?: PlayerPosition }> = {
  // 123456: { name: "Rodrigo Leal", number: 5, position: "VOL" },
};

/* --------------------------------- Campeões ------------------------------- */

/**
 * Campeão de cada edição encerrada ("competição-ano"), para a tabela não dar a
 * entender que o líder da primeira fase levou o título: a API não diz.
 */
export const CHAMPIONS: Record<string, string> = {
  "paraibano-2026": "Botafogo-PB",
  "serie-c-2026": "Maringá",
};

/* ---------------------------------- Jogos --------------------------------- */

export interface ManualFixture {
  /**
   * Número do jogo no site. Não mude depois de publicado: o endereço da página
   * do jogo e os votos da torcida ficam ligados a ele.
   */
  id: number;
  /** "paraibano", "serie-c", "copa-do-brasil" ou "copa-do-nordeste". */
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
 * Primeira fase do Paraibano de 2027, conforme a tabela básica da federação
 * (as datas ainda não tinham saído em 31/12/2026).
 */
export const MANUAL_FIXTURES: ManualFixture[] = [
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
  return { id, name: club?.name ?? name, short: club?.short ?? shortFor(name), color: club?.color ?? NEUTRAL_COLOR };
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
const sameMatchKey = (f: Fixture) =>
  [f.competition.id, f.season, normalize(f.home.name), normalize(f.away.name)].join("|");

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
