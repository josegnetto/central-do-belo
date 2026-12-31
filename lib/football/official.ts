import { apiLineup } from "./api";
import { getFixtures, getNextFixture, isSampleData, isVotingOpen, kickoffLine } from "./index";
import { FORMATIONS, aggregateVotes, type Line, type Slot, type SquadPlayer } from "./lineup";
import { withSiteIds } from "./roster";
import { SAMPLE_OFFICIAL_XI } from "./sample";
import { getKnownPlayers, getSquad } from "./squad";
import { getFanVotes } from "./votes";
import type { Fixture } from "./types";

export interface OfficialLineup {
  /** O esquema do técnico. Pode ser um que o montador da torcida não oferece ("4-1-4-1"). */
  formation: string;
  /** As vagas desse esquema no campo. */
  slots: Slot[];
  /** Vaga → id do jogador. */
  picks: Record<string, number>;
  /**
   * Os onze, como a fonte os descreve. Servem de reserva para o nome de quem
   * ainda não está no elenco do site (um reforço que a API já escalou).
   */
  players: SquadPlayer[];
}

/**
 * Escalação do técnico, quando já foi divulgada (o clube costuma soltar cerca de
 * uma hora antes do jogo). Com a API ligada, vem da API-Football; com os dados de
 * exemplo, só o próximo jogo tem uma (inventada). Nunca mistura as duas: com a API,
 * o time de exemplo não aparece em hipótese alguma.
 */
export async function getOfficialLineup(fixture: Fixture, fixtures: Fixture[]): Promise<OfficialLineup | null> {
  if (!isSampleData()) {
    const lineup = await apiLineup(fixture);
    return lineup && withSiteIds(lineup, await getKnownPlayers());
  }
  if (getNextFixture(fixtures)?.id !== fixture.id) return null;
  return { ...SAMPLE_OFFICIAL_XI, slots: FORMATIONS[SAMPLE_OFFICIAL_XI.formation].slots, players: [] };
}

/**
 * Jogadores pelo id: o elenco do site mais os onze da escalação oficial, que também
 * emprestam a camisa do jogo a quem ainda não tem número no painel.
 */
export function playersById(known: SquadPlayer[], official: OfficialLineup | null): Map<number, SquadPlayer> {
  const players = new Map(known.map((player) => [player.id, player]));
  for (const starter of official?.players ?? []) {
    const ours = players.get(starter.id);
    players.set(starter.id, ours ? { ...ours, number: ours.number || starter.number } : starter);
  }
  return players;
}

export interface LineupAnnouncement {
  fixtureId: number;
  matchup: string;
  when: string;
  formation: string;
  /** Os nomes por setor, do gol ao ataque, na ordem do campo. */
  lines: { line: Line; label: string; names: string[] }[];
  /** Quantos dos 11 do técnico a torcida também escolheu (null sem votos). */
  crowdHits: number | null;
}

const LINE_LABEL: Record<Line, string> = { gol: "Gol", defesa: "Def", meio: "Mei", ataque: "Ata" };
const LINE_ORDER: Line[] = ["gol", "defesa", "meio", "ataque"];

/**
 * Dados do aviso "Saiu a escalação" da home. Null enquanto ela não é divulgada
 * e depois que a bola rola: aí a barra vermelha do topo já leva à página do jogo.
 */
export async function getLineupAnnouncement(): Promise<LineupAnnouncement | null> {
  const fixtures = await getFixtures();
  const fixture = getNextFixture(fixtures);
  if (!fixture || !isVotingOpen(fixture)) return null;
  const official = await getOfficialLineup(fixture, fixtures);
  if (!official) return null;

  const [known, squad, { votes }] = await Promise.all([getKnownPlayers(), getSquad(), getFanVotes(fixture.id)]);
  const byId = playersById(known, official);

  const lines = LINE_ORDER.map((line) => ({
    line,
    label: LINE_LABEL[line],
    names: official.slots
      .filter((slot) => slot.line === line)
      .map((slot) => byId.get(official.picks[slot.id])?.name)
      .filter((name): name is string => Boolean(name)),
  })).filter((group) => group.names.length > 0);

  let crowdHits: number | null = null;
  if (votes.length > 0) {
    const crowd = aggregateVotes(votes, new Set(squad.map((p) => p.id)));
    const crowdIds = new Set(crowd.lineup.map((spot) => spot.playerId));
    crowdHits = Object.values(official.picks).filter((id) => crowdIds.has(id)).length;
  }

  return {
    fixtureId: fixture.id,
    matchup: `${fixture.home.name} × ${fixture.away.name}`,
    when: kickoffLine(fixture),
    formation: official.formation,
    lines,
    crowdHits,
  };
}
