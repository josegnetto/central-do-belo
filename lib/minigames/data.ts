import { cache } from "react";
import { getSeasonStats } from "@/lib/estatisticas/data";
import type { PoolPlayer } from "@/lib/minigames/games";

/** Com menos que isto, o jogo do dia repetiria rosto demais e as perguntas seriam sempre as mesmas. */
const ENOUGH_PLAYERS = 14;
const ENOUGH_GAMES = 5;

export interface Pool {
  players: PoolPlayer[];
  /** "Série C 2026" ou "temporada 2027": de onde são os números. */
  source: string;
}

/**
 * Quem entra nos minigames: os jogadores com foto da temporada mais nova que já
 * tenha números. No começo do ano, com um ou dois jogos, ainda vale a anterior.
 */
export const getPool = cache(async (): Promise<Pool> => {
  const { seasons } = await getSeasonStats();
  let best: Pool = { players: [], source: "" };
  for (const season of seasons) {
    const { scopes } = await getSeasonStats(season);
    const scope = scopes[0];
    if (!scope) continue;
    const players = scope.players.flatMap(({ key, name, photo, games, minutes, goals, assists, yellow }) =>
      photo ? [{ key, name, photo, games, minutes, goals, assists, yellow }] : [],
    );
    const pool = { players, source: scope.id === "todas" ? `temporada ${season}` : `${scope.label} ${season}` };
    if (players.length >= ENOUGH_PLAYERS && Math.max(...players.map((p) => p.games)) >= ENOUGH_GAMES) return pool;
    if (players.length > best.players.length) best = pool;
  }
  return best;
});
