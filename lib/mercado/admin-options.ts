import { getSquad } from "@/lib/football";
import { BELO, NO_CLUB, otherClub, type Transfer } from "@/lib/mercado/shared";
import type { PlayerOption } from "@/components/admin/TransferForm";

/**
 * Sugestões do formulário do mercado: o elenco atual mais quem já chegou
 * (para registrar a saída de um reforço) e os clubes que já apareceram.
 */
export async function transferFormOptions(transfers: Transfer[]) {
  const squad = await getSquad();
  const players = new Map<string, PlayerOption>();
  for (const p of squad) players.set(p.name.toLowerCase(), { name: p.name, position: p.position });
  for (const t of transfers) {
    if (t.direction === "chegada") players.set(t.player_name.toLowerCase(), { name: t.player_name, position: t.position });
  }
  const usedClubs = [...new Set(transfers.map(otherClub))].filter((c) => c !== BELO && c !== NO_CLUB);
  return {
    players: [...players.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    usedClubs,
  };
}
