import { z } from "zod";
import type { PlayerPosition } from "@/lib/football/lineup";
import { proxiedCoverPath } from "@/lib/image-proxy";
import { getSupabaseUrl } from "@/lib/supabase/env";

/**
 * Elenco cadastrado no painel (/admin/elenco): tipos, validação e fotos. Não
 * fala com o banco, então serve ao formulário, no navegador, e ao servidor.
 */

/** Uma linha da tabela squad_players. */
export interface SquadRow {
  id: number;
  name: string;
  position: PlayerPosition;
  shirt_number: number | null;
  photo_url: string | null;
  /** false = saiu do elenco. A linha fica, para os votos e links antigos. */
  active: boolean;
  /** Quando o painel pôs o jogador na lista, ou o tirou, pela última vez. */
  listed_at: string;
  created_at: string;
  updated_at: string;
}

/** Um jogador na página "Elenco" do painel. */
export interface PanelPlayer {
  id: number;
  name: string;
  position: PlayerPosition;
  shirtNumber: number | null;
  photoUrl: string | null;
  /** Está no elenco agora. */
  here: boolean;
  /** Está aqui, ou saiu, por uma movimentação confirmada no Mercado da Bola. */
  viaMercado: boolean;
}

export const NAME_MAX = 40;

const SHIRT = "A camisa vai de 1 a 99.";

export const squadPlayerSchema = z.object({
  name: z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(2, "Escreva o nome do jogador.")
        .max(NAME_MAX, "Nome comprido demais: use o nome pelo qual a torcida o conhece."),
    ),
  position: z.enum(["GOL", "ZAG", "LAT", "VOL", "MEI", "ATA"], { message: "Escolha a posição." }),
  shirtNumber: z.number({ message: SHIRT }).int(SHIRT).min(1, SHIRT).max(99, SHIRT).nullable(),
  photoUrl: z.string().refine(isPlayerPhoto, "Essa foto não veio do painel. Escolha de novo.").nullable(),
});

export type SquadPlayerInput = z.input<typeof squadPlayerSchema>;

/* ---------------------------------- Fotos --------------------------------- */

/** Onde ficam as fotos do elenco no Storage: bucket das capas, pasta própria. */
export const PHOTO_BUCKET = "covers";
export const PHOTO_FOLDER = "elenco";

/** Só entra no site a foto que o painel mandou para o nosso Storage. */
export function isPlayerPhoto(url: string): boolean {
  const folder = `${getSupabaseUrl().replace(/\/$/, "")}/storage/v1/object/public/${PHOTO_BUCKET}/${PHOTO_FOLDER}/`;
  return url.startsWith(folder) && /^[\w-]+\.jpg$/.test(url.slice(folder.length));
}

/**
 * O endereço da foto no próprio site. Uma largura só para todas as telas: o
 * círculo maior tem 88 px, e cada largura a mais gasta a cota de imagens.
 */
export function playerPhoto(url: string | null): string | undefined {
  return url && isPlayerPhoto(url) ? `${proxiedCoverPath(url)}?w=256` : undefined;
}
