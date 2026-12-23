import "server-only";

import { APP_TIME_ZONE } from "@/lib/format";
import { COMPETITIONS } from "../sample";
import type { SquadPlayer } from "../lineup";
import type { LiveState } from "../live";
import type { CompetitionId, Fixture, FormResult, Standings } from "../types";
import { apiGet } from "./client";
import {
  BELO_API_ID,
  mapFixtures,
  mapLineup,
  mapLive,
  mapSquad,
  mapStandings,
  type ApiFixtureItem,
  type ApiLineup,
  type ApiSquadItem,
  type ApiStandingsItem,
  type MappedLineup,
} from "./map";

/**
 * Consultas à API-Football usadas pelo site, cada uma com a validade da cópia
 * guardada pensada para o limite diário do plano (ver client.ts):
 *
 * | consulta                 | validade                                   |
 * |--------------------------|--------------------------------------------|
 * | jogos da temporada       | 15 min                                     |
 * | tabela                   | 30 min                                     |
 * | elenco                   | 12 h                                       |
 * | escalação do técnico     | 3 min perto do jogo; 1 dia depois dele     |
 * | jogo ao vivo             | 30 s                                       |
 */

const MIN = 60;

/**
 * Sem resposta da API e sem cópia guardada: a tela fica vazia em vez de quebrar,
 * e o motivo vai para o log do Worker (Cloudflare → Workers → Logs).
 */
function emptyOnFailure<T>(what: string) {
  return (error: unknown): T[] => {
    console.error(`[api-football] ${what}: ${(error as Error).message}`);
    return [];
  };
}
const HOUR = 60 * MIN;

/** Ano de hoje em Brasília: a temporada do futebol brasileiro é o ano. */
function currentYear(now = Date.now()): number {
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, year: "numeric" }).format(now));
}

/**
 * Jogos do Belo nas competições do site. Em novembro e dezembro também busca a
 * temporada seguinte, para o Paraibano do ano novo aparecer assim que a
 * tabela de jogos for publicada.
 */
export async function apiFixtures(now = Date.now()): Promise<Fixture[]> {
  const year = currentYear(now);
  const month = Number(new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, month: "numeric" }).format(now));
  const seasons = month >= 11 ? [year, year + 1] : [year];
  const pages = await Promise.all(
    seasons.map((season) =>
      apiGet<ApiFixtureItem>("/fixtures", { team: BELO_API_ID, season, timezone: "UTC" }, 15 * MIN).catch(
        emptyOnFailure<ApiFixtureItem>(`jogos de ${season}`),
      ),
    ),
  );
  return mapFixtures(pages.flat());
}

/** Resultados do Belo numa competição, do mais antigo para o mais recente. */
function beloResults(fixtures: Fixture[], id: CompetitionId, season: number): FormResult[] {
  return fixtures
    .filter((f) => f.competition === id && f.season === season && f.status === "finished")
    .map((f) => {
      const [ours, theirs] = f.home.id === BELO_API_ID ? [f.homeGoals!, f.awayGoals!] : [f.awayGoals!, f.homeGoals!];
      return ours > theirs ? "V" : ours === theirs ? "E" : "D";
    });
}

/**
 * Tabela de uma competição. A temporada é a do próximo jogo do Belo nela; sem
 * jogo marcado, a do último jogo; sem nenhum, o ano atual.
 */
export async function apiStandings(id: CompetitionId, fixtures: Fixture[], now = Date.now()): Promise<Standings> {
  const own = fixtures.filter((f) => f.competition === id);
  const upcoming = own.find((f) => f.status !== "finished" && Date.parse(f.kickoff) > now - 3 * HOUR);
  const season = upcoming?.season ?? own.at(-1)?.season ?? currentYear(now);
  const items = await apiGet<ApiStandingsItem>(
    "/standings",
    { league: COMPETITIONS[id].apiId, season },
    30 * MIN,
  ).catch(emptyOnFailure<ApiStandingsItem>(`tabela ${id} ${season}`));
  return mapStandings(items[0], id, beloResults(fixtures, id, season));
}

/** Elenco do Belo segundo a API (vazio se a API estiver fora e não houver cópia). */
export async function apiSquad(): Promise<SquadPlayer[]> {
  const items = await apiGet<ApiSquadItem>("/players/squads", { team: BELO_API_ID }, 12 * HOUR).catch(
    emptyOnFailure<ApiSquadItem>("elenco"),
  );
  return mapSquad(items.find((item) => item.team.id === BELO_API_ID));
}

/**
 * Escalação do técnico. A API só a tem perto do jogo (os clubes divulgam cerca
 * de uma hora antes), então antes disso nem consulta.
 */
export async function apiLineup(fixture: Fixture, now = Date.now()): Promise<MappedLineup | null> {
  const kickoff = Date.parse(fixture.kickoff);
  const finished = fixture.status === "finished";
  if (!finished && now < kickoff - 90 * MIN) return null;
  const items = await apiGet<ApiLineup>(
    "/fixtures/lineups",
    { fixture: fixture.id },
    finished ? 24 * HOUR : 3 * MIN,
  ).catch(emptyOnFailure<ApiLineup>(`escalação do jogo ${fixture.id}`));
  return mapLineup(items.find((lineup) => lineup.team.id === BELO_API_ID));
}

/**
 * Estado ao vivo de um jogo (placar, minuto, lances, estatísticas), numa
 * consulta só: a de um jogo pelo id já traz lances, escalações e estatísticas.
 */
export async function apiLive(fixtureId: number): Promise<LiveState | null> {
  const items = await apiGet<ApiFixtureItem>("/fixtures", { id: fixtureId }, 30);
  return mapLive(items[0]);
}
