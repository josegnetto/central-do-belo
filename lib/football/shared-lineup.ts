import { COMPETITIONS, formatKickoffTime, formatMatchDay, getFixtureById, type Fixture } from "./index";
import { getKnownPlayers } from "./squad";
import { FORMATIONS, type SquadPlayer, type Slot } from "./lineup";
import { computeInsights, snapshotFromVotes, type LineupInsights } from "./insights";
import { decodeLineup, type SharedLineup } from "./share-code";
import { getFanVotes } from "./votes";

export interface ResolvedSharedLineup {
  lineup: SharedLineup;
  fixture: Fixture;
  matchLine: string;
  details: string;
  spots: { slot: Slot; player: SquadPlayer }[];
  captain: SquadPlayer | null;
  insights: LineupInsights;
  boldPick: SquadPlayer | null;
}

/**
 * Abre um link compartilhado (/e/<código>): confere o jogo e os jogadores e
 * calcula os mesmos números do cartão. Código adulterado ou de jogador que nunca
 * foi do elenco devolve nulo, e a página responde 404.
 */
export async function resolveSharedLineup(code: string): Promise<ResolvedSharedLineup | null> {
  const lineup = decodeLineup(code);
  if (!lineup) return null;

  // Também vale quem já saiu do elenco: o link foi feito quando ele ainda estava.
  const [fixture, players] = await Promise.all([getFixtureById(lineup.fixtureId), getKnownPlayers()]);
  if (!fixture) return null;
  const byId = new Map(players.map((player) => [player.id, player]));

  const spots = FORMATIONS[lineup.formation].slots.map((slot) => ({ slot, player: byId.get(lineup.picks[slot.id]) }));
  if (spots.some((spot) => !spot.player)) return null;

  const { votes } = await getFanVotes(fixture.id);
  const insights = computeInsights(lineup.formation, lineup.picks, votes.length ? snapshotFromVotes(votes) : null);
  const competition = COMPETITIONS[fixture.competition];

  return {
    lineup,
    fixture,
    matchLine: `${fixture.home.name} × ${fixture.away.name}`,
    details: `${competition.shortName} · ${fixture.round} · ${formatMatchDay(fixture.kickoff)}, ${formatKickoffTime(fixture.kickoff)}`,
    spots: spots as { slot: Slot; player: SquadPlayer }[],
    captain: lineup.captain !== null ? (byId.get(lineup.captain) ?? null) : null,
    insights,
    boldPick: insights.boldPick ? (byId.get(insights.boldPick.playerId) ?? null) : null,
  };
}
