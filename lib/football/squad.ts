import { IS_SAMPLE_DATA } from "./mode";
import { SAMPLE_SQUAD } from "./sample";
import type { SquadPlayer } from "./lineup";
import { applyTransfers, type Roster } from "./roster";
import { getMercado } from "@/lib/mercado/data";

/**
 * Elenco do Belo para o "Monte sua escalação": a base (a da API-Football, ou a
 * de exemplo sem ela) mais o que o Mercado da Bola confirmou. Quem
 * chega entra no montador e quem sai deixa de aparecer nele.
 *
 * Só vale o que está "Confirmado". Negociação em andamento não mexe no elenco.
 *
 * Fica fora de `index.ts` de propósito: o mercado importa o `index`, e o
 * `index` importando o mercado fecharia um ciclo.
 */

export { TRANSFER_PLAYER_ID_BASE } from "./roster";

async function loadRoster(): Promise<Roster> {
  const [{ transfers }, base] = await Promise.all([
    getMercado(),
    IS_SAMPLE_DATA ? SAMPLE_SQUAD : import("./api").then((api) => api.apiSquad()),
  ]);
  return applyTransfers(base, transfers);
}

/** Elenco atual do Belo para o "Monte sua escalação". */
export async function getSquad(): Promise<SquadPlayer[]> {
  return (await loadRoster()).current;
}

/** Elenco atual e quem já saiu: para ler votos e links compartilhados antigos. */
export async function getKnownPlayers(): Promise<SquadPlayer[]> {
  return (await loadRoster()).known;
}
