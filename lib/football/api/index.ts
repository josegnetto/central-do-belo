import "server-only";

import { APP_TIME_ZONE } from "@/lib/format";
import { COMPETITIONS } from "../competitions";
import type { SquadPlayer } from "../lineup";
import type { LiveState } from "../live";
import type { CompetitionId, Fixture, FormResult, Standings } from "../types";
import { CHAMPIONS, SEASON_START, withManualFixtures } from "./ajustes";
import { apiGet } from "./client";
import {
  BELO_API_ID,
  isSettled,
  mapFixtures,
  mapLineup,
  mapLive,
  mapSquad,
  mapStandings,
  type ApiFixtureItem,
  type ApiSquadItem,
  type ApiStandingsItem,
  type MappedLineup,
} from "./map";

/**
 * Consultas à API-Football usadas pelo site, cada uma com a validade da cópia
 * guardada pensada para o limite diário do plano (ver client.ts):
 *
 * | consulta                 | perto de um jogo do Belo          | longe  |
 * |--------------------------|-----------------------------------|--------|
 * | jogos da temporada       | 5 min durante o jogo; 15 min      | 2 h    |
 * | tabela                   | 30 min (é o ritmo da API)         | 2 h    |
 * | um jogo, com os lances   | 3 min antes; 30 s ao vivo; 10 min | 1 dia  |
 * | elenco                   | 12 h                              | 12 h   |
 * | temporada passada        | 1 dia                             | 1 dia  |
 */

const MIN = 60;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/**
 * Sem resposta da API e sem cópia guardada, a tela fica vazia em vez de
 * quebrar. O motivo já foi para o log do Worker (ver client.ts).
 */
const empty = () => [];

const yearMonth = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, year: "numeric", month: "2-digit" });

/** Ano e mês de hoje em Brasília: a temporada do futebol brasileiro é o ano. */
export function today(now: number): { year: number; month: number } {
  const [year, month] = yearMonth.format(now).split("-").map(Number);
  return { year, month };
}

/** Segundos desde o apito inicial (negativo antes dele). */
const sinceKickoff = (kickoff: string, now: number) => (now - Date.parse(kickoff)) / 1000;

/** Há jogo do Belo por perto (um dia e meio para lá ou para cá)? */
function isNearMatch(kickoffs: string[], now: number): boolean {
  return kickoffs.some((k) => Math.abs(sinceKickoff(k, now)) < 1.5 * DAY);
}

/* ---------------------------------- Jogos --------------------------------- */

/** Os jogos de uma temporada como a API os manda. Lança o erro dela (o painel em /admin/dados quer saber). */
export async function loadSeason(season: number, now = Date.now()): Promise<ApiFixtureItem[]> {
  const { year } = today(now);
  const validity = (saved: ApiFixtureItem[]) => {
    if (season < year) return DAY;
    const kickoffs = saved.map((item) => item.fixture.date);
    if (kickoffs.some((k) => sinceKickoff(k, now) > 0 && sinceKickoff(k, now) < 3 * HOUR)) return 5 * MIN;
    return isNearMatch(kickoffs, now) ? 15 * MIN : 2 * HOUR;
  };
  return apiGet<ApiFixtureItem>("/fixtures", { team: BELO_API_ID, season, timezone: "UTC" }, validity);
}

const seasonItems = (season: number, now: number) => loadSeason(season, now).catch(empty);

/**
 * Jogos oficiais do Belo, em ordem de data. Na virada do ano são três
 * temporadas: em novembro e dezembro entra a seguinte, para o Paraibano novo
 * aparecer assim que a API publicar; e, até o primeiro jogo do ano terminar,
 * continua a anterior, para os últimos resultados não sumirem.
 */
export async function apiFixtures(now = Date.now()): Promise<Fixture[]> {
  const { year, month } = today(now);
  const [current, next] = await Promise.all([
    seasonItems(year, now),
    month >= 11 ? seasonItems(year + 1, now) : [],
  ]);
  const started = mapFixtures(current).some((f) => f.status === "finished");
  const previous = started ? [] : await seasonItems(year - 1, now);
  return withManualFixtures(mapFixtures([...previous, ...current, ...next]));
}

/** Um jogo do ano passado, que já não está na lista: para os links antigos continuarem abrindo. */
export async function apiPastFixture(id: number, now = Date.now()): Promise<Fixture | undefined> {
  return mapFixtures(await seasonItems(today(now).year - 1, now)).find((f) => f.id === id);
}

/* --------------------------------- Tabelas -------------------------------- */

/** Resultados do Belo numa competição, do mais antigo para o mais recente. */
function beloResults(fixtures: Fixture[], id: CompetitionId, season: number): FormResult[] {
  return fixtures
    .filter((f) => f.competition.id === id && f.season === season && f.status === "finished")
    .map((f) => {
      const [ours, theirs] = f.home.id === BELO_API_ID ? [f.homeGoals!, f.awayGoals!] : [f.awayGoals!, f.homeGoals!];
      return ours > theirs ? "V" : ours === theirs ? "E" : "D";
    });
}

/**
 * Classificação de uma competição no ano. A edição que acabou continua no ar,
 * marcada como encerrada, até a nova ter a primeira rodada jogada: a tabela que
 * a API publica antes disso vem toda zerada.
 */
export async function apiStandings(id: CompetitionId, fixtures: Fixture[], now = Date.now()): Promise<Standings> {
  const { year } = today(now);
  const near = isNearMatch(fixtures.map((f) => f.kickoff), now);
  const load = async (season: number, validity: number) => {
    const params = { league: COMPETITIONS[id].apiId, season };
    const items = await apiGet<ApiStandingsItem>("/standings", params, validity).catch(empty);
    const standings = mapStandings(items[0], id, season, beloResults(fixtures, id, season));
    return { ...standings, champion: CHAMPIONS[`${id}-${season}`] };
  };
  const close = (standings: Standings): Standings => {
    const season = standings.competition.season + 1;
    const startsOn = SEASON_START[`${id}-${season}`];
    return { ...standings, closed: true, next: startsOn ? { season, startsOn } : undefined };
  };
  const current = await load(year, near ? 30 * MIN : 2 * HOUR);
  if (current.champion && current.rows.length > 0) return close(current);
  if (current.round > 0) return current;
  const previous = await load(year - 1, DAY);
  return previous.rows.length > 0 ? close(previous) : current;
}

/* --------------------------------- Elenco --------------------------------- */

/** Elenco do Belo segundo a API: só para a conferência em /admin/dados (o do site é o do painel). */
export async function apiSquad(): Promise<SquadPlayer[]> {
  const items = await apiGet<ApiSquadItem>("/players/squads", { team: BELO_API_ID }, 12 * HOUR).catch(empty);
  return mapSquad(items.find((item) => item.team.id === BELO_API_ID));
}

/* ------------------------------ Um jogo de perto -------------------------- */

/**
 * Tudo sobre um jogo numa consulta só: a de um jogo pelo id já traz placar,
 * lances, escalações e estatísticas. Antes de uma hora e meia do início não há
 * o que buscar (os clubes divulgam o time cerca de uma hora antes).
 */
async function matchItem(fixture: Fixture, now: number): Promise<ApiFixtureItem | undefined> {
  const elapsed = sinceKickoff(fixture.kickoff, now);
  if (!fixture.apiId || elapsed < -90 * MIN) return undefined;
  if (fixture.status === "postponed" || fixture.status === "cancelled") return undefined;

  const validity = ([saved]: ApiFixtureItem[]) => {
    if (elapsed < -3 * MIN) return 3 * MIN;
    const over = elapsed > 5 * HOUR || (saved !== undefined && isSettled(saved));
    if (!over) return 30;
    // No primeiro dia a API ainda corrige lances e estatísticas.
    return elapsed < DAY ? 10 * MIN : DAY;
  };
  return (await apiGet<ApiFixtureItem>("/fixtures", { id: fixture.apiId }, validity).catch(empty))[0];
}

/** Escalação do técnico; null enquanto ele não a divulga ou se a API não a tiver. */
export async function apiLineup(fixture: Fixture, now = Date.now()): Promise<MappedLineup | null> {
  const item = await matchItem(fixture, now);
  return mapLineup(item?.lineups?.find((lineup) => lineup.team.id === BELO_API_ID));
}

/** Placar, tempo de jogo, lances e estatísticas; null antes de o jogo começar. */
export async function apiLive(fixture: Fixture, now = Date.now()): Promise<LiveState | null> {
  return mapLive(await matchItem(fixture, now));
}
