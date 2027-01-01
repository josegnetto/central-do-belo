import { BOTAFOGO_PB } from "@/lib/football/belo";
import { CLUBS, NEUTRAL_COLOR, clubCrest, findClub, shortFor } from "@/lib/football/clubs";
import type { Team } from "@/lib/football/types";
import { BELO, NO_CLUB, UNKNOWN_CLUB } from "@/lib/mercado/shared";

/** Clubes sugeridos no painel do Mercado da Bola. A lista só sugere: o painel aceita qualquer nome. */
export const CLUB_NAMES = CLUBS.map((club) => club.name);

/** O clube no formato que o TeamCrest desenha. */
export function clubTeam(name: string): Team {
  if (name === BELO) return BOTAFOGO_PB;
  if (name === NO_CLUB || name === UNKNOWN_CLUB) return { id: -2, name, short: "—", color: NEUTRAL_COLOR };
  const known = findClub(name);
  return {
    id: -3,
    name,
    short: known?.short ?? shortFor(name),
    color: known?.color ?? NEUTRAL_COLOR,
    crest: known && clubCrest(known),
  };
}
