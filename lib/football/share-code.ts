import { FORMATIONS, FORMATION_IDS, type Picks } from "./lineup";

/**
 * Código curto que guarda uma escalação inteira no próprio link, como
 * "5-433-2t.2v.2z.30.2x.33.36.37.39.3b.3a-9". Assim o link compartilhado
 * mostra o time sem precisar gravar nada no banco.
 *
 * Partes: jogo - formação sem hífens - ids dos 11 em base 36 na ordem das vagas
 * - posição do capitão na lista (ou "x" sem capitão).
 */
export interface SharedLineup {
  fixtureId: number;
  formation: string;
  picks: Picks;
  captain: number | null;
}

export function encodeLineup(lineup: SharedLineup): string {
  const slots = FORMATIONS[lineup.formation].slots;
  const ids = slots.map((slot) => lineup.picks[slot.id]);
  const captainIndex = lineup.captain === null ? -1 : ids.indexOf(lineup.captain);
  return [
    lineup.fixtureId,
    lineup.formation.replaceAll("-", ""),
    ids.map((id) => id.toString(36)).join("."),
    captainIndex >= 0 ? captainIndex.toString(36) : "x",
  ].join("-");
}

export function decodeLineup(code: string): SharedLineup | null {
  const parts = decodeURIComponent(code).split("-");
  if (parts.length !== 4) return null;
  const [fixturePart, formationPart, idsPart, captainPart] = parts;

  const fixtureId = Number(fixturePart);
  const formation = FORMATION_IDS.find((id) => id.replaceAll("-", "") === formationPart);
  if (!Number.isInteger(fixtureId) || fixtureId <= 0 || !formation) return null;

  const ids = idsPart.split(".").map((part) => parseInt(part, 36));
  const slots = FORMATIONS[formation].slots;
  if (ids.length !== slots.length || ids.some((id) => !Number.isInteger(id) || id <= 0)) return null;
  if (new Set(ids).size !== ids.length) return null;

  const picks: Picks = Object.fromEntries(slots.map((slot, index) => [slot.id, ids[index]]));
  const captainIndex = captainPart === "x" ? -1 : parseInt(captainPart, 36);
  const captain = captainIndex >= 0 && captainIndex < ids.length ? ids[captainIndex] : null;

  return { fixtureId, formation, picks, captain };
}
