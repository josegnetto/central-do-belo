import { cache } from "react";
import { getBaseSquad } from "@/lib/elenco/data";
import { getAllTransfers } from "@/lib/mercado/data";
import type { SquadPlayer } from "./lineup";
import { isSampleData } from "./mode";
import { applyTransfers, findByName, type Roster } from "./roster";
import { builtInPhoto } from "@/lib/mercado/fotos";
import type { Transfer } from "@/lib/mercado/shared";
import { SAMPLE_SQUAD } from "./sample";

/**
 * Elenco do Belo para o "Monte sua escalação": a lista da página "Elenco" do
 * painel (a de exemplo, sem a chave da API) mais o que o Mercado da Bola
 * confirmou. Quem chega entra no montador e quem sai deixa de aparecer nele.
 *
 * Só vale o que está "Confirmado". Negociação em andamento não mexe no elenco.
 *
 * Fica fora de `index.ts` de propósito: quem só quer o calendário não precisa
 * ler o elenco e o mercado no banco.
 */

const loadRoster = cache(async (): Promise<Roster> => {
  const [{ transfers }, base] = await Promise.all([
    getAllTransfers(),
    isSampleData() ? SAMPLE_SQUAD : getBaseSquad().then(({ players }) => players),
  ]);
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

/** As movimentações com a foto de cada jogador, para o Mercado da Bola. */
export async function withPlayerPhotos(transfers: Transfer[]): Promise<Transfer[]> {
  const { known } = await loadRoster();
  const pictured = known.filter((p) => p.photo);
  return transfers.map((t) => ({ ...t, photo: findByName(pictured, t.player_name)?.photo ?? builtInPhoto(t.player_name) }));
}
