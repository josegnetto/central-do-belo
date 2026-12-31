import { cache } from "react";
import { getAllTransfers } from "@/lib/mercado/data";
import { apiSquad } from "./api";
import { MANUAL_SQUAD } from "./api/ajustes";
import type { SquadPlayer } from "./lineup";
import { isSampleData } from "./mode";
import { applyTransfers, type Roster } from "./roster";
import { SAMPLE_SQUAD } from "./sample";

/**
 * Elenco do Belo para o "Monte sua escalação": a base (a lista feita à mão ou a
 * da API-Football; a de exemplo sem a chave) mais o que o Mercado da Bola confirmou. Quem
 * chega entra no montador e quem sai deixa de aparecer nele.
 *
 * Só vale o que está "Confirmado". Negociação em andamento não mexe no elenco.
 *
 * Fica fora de `index.ts` de propósito: quem só quer o calendário não precisa
 * ler o mercado no banco.
 */

export { TRANSFER_PLAYER_ID_BASE } from "./roster";

const loadRoster = cache(async (): Promise<Roster> => {
  const squad = () => (MANUAL_SQUAD.length > 0 ? MANUAL_SQUAD : apiSquad());
  const [{ transfers }, base] = await Promise.all([getAllTransfers(), isSampleData() ? SAMPLE_SQUAD : squad()]);
  return applyTransfers(base, transfers);
});

/** Elenco atual do Belo para o "Monte sua escalação". */
export async function getSquad(): Promise<SquadPlayer[]> {
  return (await loadRoster()).current;
}

/** Elenco atual e quem já saiu: para ler votos e links compartilhados antigos. */
export async function getKnownPlayers(): Promise<SquadPlayer[]> {
  return (await loadRoster()).known;
}
