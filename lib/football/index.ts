import "server-only";

import { cache } from "react";
import { apiFixtures, apiLive, apiPastFixture, apiStandings } from "./api";
import { undatedMatches, type UndatedMatch } from "./api/ajustes";
import { getNextFixture, isTodayInBrasilia } from "./fixture";
import type { LiveState } from "./live";
import { isSampleData } from "./mode";
import { sampleFixtures, sampleStandings } from "./sample";
import type { CompetitionId, Fixture, Standings } from "./types";

/**
 * Porta de entrada dos dados de futebol, só no servidor. Com a chave da API
 * configurada (ver mode.ts), tudo vem da API-Football; sem ela, dos dados de
 * exemplo. Componente que roda no navegador importa de `./fixture` e `./types`.
 */

export type * from "./types";
export * from "./fixture";
export { COMPETITIONS, COMPETITION_LIST } from "./competitions";
export { isSampleData };
export type { UndatedMatch };

/** Jogos oficiais do Belo, em ordem cronológica. Uma leitura só por página. */
export const getFixtures = cache(async (): Promise<Fixture[]> => {
  if (!isSampleData()) return apiFixtures();
  return sampleFixtures().sort((a, b) => a.kickoff.localeCompare(b.kickoff));
});

/** As rodadas que ainda não têm dia marcado, na ordem. */
export async function getUndatedMatches(): Promise<UndatedMatch[]> {
  return isSampleData() ? [] : undatedMatches(await getFixtures());
}

export const getStandings = cache(async (id: CompetitionId): Promise<Standings> => {
  if (!isSampleData()) return apiStandings(id, await getFixtures());
  return sampleStandings(id);
});

/** O jogo pelo número do endereço (/jogo/123), inclusive os da temporada passada. */
export const getFixtureById = cache(async (id: number): Promise<Fixture | undefined> => {
  // O número da API também vale para um jogo que foi cadastrado à mão antes (ver api/ajustes.ts).
  const found = (await getFixtures()).find((f) => f.id === id || f.apiId === id);
  return found ?? (isSampleData() ? undefined : apiPastFixture(id));
});

/**
 * Placar, lances e estatísticas do jogo, com a bola rolando ou depois do apito
 * final. Null antes dele e com os dados de exemplo (lá quem manda é a simulação).
 */
export const getMatchState = cache(
  async (fixture: Fixture): Promise<LiveState | null> => (isSampleData() ? null : apiLive(fixture)),
);

/** O jogo da barra do topo e se hoje é dia de jogo. */
export async function getSpotlight(): Promise<{ fixture: Fixture; isMatchday: boolean } | null> {
  const fixture = getNextFixture(await getFixtures());
  return fixture ? { fixture, isMatchday: isTodayInBrasilia(fixture.kickoff) } : null;
}
