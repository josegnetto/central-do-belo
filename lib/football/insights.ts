import { FORMATIONS, aggregateVotes, type FanVote, type Picks } from "./lineup";

/**
 * Os "números do técnico" que vão no cartão de compartilhar, no espírito do
 * resumo de treino do Strava: poucos dados, grandes, que dizem algo sobre a
 * escolha de quem montou o time.
 */

/** Retrato da votação da torcida que o cartão precisa. */
export interface CrowdSnapshot {
  total: number;
  /** Fatia dos torcedores que escalaram cada jogador (em qualquer posição). */
  pickRate: Record<number, number>;
  /** Os 11 da escalação da torcida. */
  crowdXI: number[];
  formation: string;
}

export function snapshotFromVotes(votes: FanVote[], eligible?: ReadonlySet<number>): CrowdSnapshot {
  const result = aggregateVotes(votes, eligible);
  const counts = new Map<number, number>();
  for (const vote of votes) {
    for (const { playerId } of vote.players) {
      if (eligible && !eligible.has(playerId)) continue;
      counts.set(playerId, (counts.get(playerId) ?? 0) + 1);
    }
  }
  return {
    total: votes.length,
    pickRate: Object.fromEntries(
      [...counts.entries()].map(([id, count]) => [id, votes.length ? count / votes.length : 0]),
    ),
    crowdXI: result.lineup.map((spot) => spot.playerId).filter((id): id is number => id !== null),
    formation: result.formation,
  };
}

export type Profile = "Ofensivo" | "Equilibrado" | "Retranca";

export interface LineupInsights {
  profile: Profile;
  /** Quantos da torcida bateram com o seu time, de 0 a 1. Nulo sem votos. */
  sintonia: number | null;
  /** O escalado que menos gente escolheu: a escolha ousada. */
  boldPick: { playerId: number; rate: number } | null;
  /** O mesmo esquema da maioria? */
  sameFormationAsCrowd: boolean | null;
}

/**
 * Perfil pelo desenho do time: cinco na linha de defesa é retranca; três ou
 * mais no ataque (ou dois atacantes com meia de criação) é ofensivo.
 */
export function profileOf(formation: string): Profile {
  const slots = FORMATIONS[formation].slots;
  const defenders = slots.filter((slot) => slot.line === "defesa").length;
  const attackers = slots.filter((slot) => slot.line === "ataque").length;
  const creators = slots.filter((slot) => ["MEI", "PD", "PE"].includes(slot.role)).length;
  if (defenders >= 5) return "Retranca";
  if (attackers >= 3 || (attackers === 2 && creators >= 1 && defenders <= 3)) return "Ofensivo";
  return "Equilibrado";
}

export function computeInsights(formation: string, picks: Picks, crowd: CrowdSnapshot | null): LineupInsights {
  const ids = Object.values(picks);
  const profile = profileOf(formation);
  if (!crowd || crowd.total === 0) {
    return { profile, sintonia: null, boldPick: null, sameFormationAsCrowd: null };
  }

  const crowdSet = new Set(crowd.crowdXI);
  const sintonia = ids.filter((id) => crowdSet.has(id)).length / 11;

  const bold = ids
    .map((playerId) => ({ playerId, rate: crowd.pickRate[playerId] ?? 0 }))
    .sort((a, b) => a.rate - b.rate)[0];
  // Só é "ousada" se pouca gente acompanhou; se todo mundo escalou os mesmos,
  // não há o que destacar.
  const boldPick = bold && bold.rate < 0.5 ? bold : null;

  return { profile, sintonia, boldPick, sameFormationAsCrowd: crowd.formation === formation };
}
