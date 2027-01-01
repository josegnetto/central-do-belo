import { getKnownPlayers } from "@/lib/football/squad";
import { BELO, NO_CLUB, UNKNOWN_CLUB, otherClub, type Transfer } from "@/lib/mercado/shared";
import type { PlayerOption } from "@/components/admin/TransferForm";

/**
 * Sugestões do formulário do mercado: o elenco atual mais quem já chegou
 * (para registrar a saída de um reforço) e os clubes que já apareceram.
 */
export async function transferFormOptions(transfers: Transfer[]) {
  // O elenco atual e quem já saiu (para registrar uma volta), sem repetir nomes.
  const players = new Map<string, PlayerOption>();
  for (const p of await getKnownPlayers()) players.set(p.name.toLowerCase(), { name: p.name, position: p.position });
  for (const t of transfers) {
    if (t.direction === "chegada") players.set(t.player_name.toLowerCase(), { name: t.player_name, position: t.position });
  }
  const usedClubs = [...new Set(transfers.map(otherClub))].filter((c) => c !== BELO && c !== NO_CLUB && c !== UNKNOWN_CLUB);
  return {
    players: [...players.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    usedClubs,
  };
}
