import { cache } from "react";
import { STARTING_SQUAD } from "@/lib/elenco/partida";
import { playerPhoto, type PanelPlayer, type SquadRow } from "@/lib/elenco/shared";
import { applyTransfers, type BasePlayer } from "@/lib/football/roster";
import { normalize } from "@/lib/football/text";
import { listTransfersForAdmin } from "@/lib/mercado/data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Leitura do elenco cadastrado no painel (tabela squad_players). */

/** Códigos do Supabase para "essa tabela não existe" (a migração 0005 não rodou). */
const MISSING_TABLE = ["PGRST205", "42P01"];

/** A última lista lida por este servidor: é a que vale se o banco cair. */
let lastRows: SquadRow[] | null = null;

/** Lê a tabela uma vez só por página. */
const readRows = cache(async (): Promise<{ rows: SquadRow[]; tableMissing: boolean; down: string | null }> => {
  if (!isSupabaseConfigured()) return { rows: [], tableMissing: false, down: null };
  const supabase = await createClient();
  const { data, error } = await supabase.from("squad_players").select("*").order("created_at").order("id");
  if (data && data.length > 0) lastRows = data;
  const tableMissing = MISSING_TABLE.includes(error?.code ?? "");
  return { rows: data ?? [], tableMissing, down: error && !tableMissing ? error.message : null };
});

function toBasePlayer(row: SquadRow): BasePlayer {
  return {
    id: row.id,
    name: row.name,
    position: row.position,
    number: row.shirt_number ?? 0,
    photo: playerPhoto(row.photo_url),
    listedAt: row.listed_at,
    ...(!row.active && { departed: true }),
  };
}

export interface BaseSquad {
  players: BasePlayer[];
  /** "partida": a lista de 31/12/2026, enquanto a do painel não existe. */
  source: "painel" | "partida";
}

/** O elenco de base do site: o do painel, antes das movimentações do Mercado. */
export async function getBaseSquad(): Promise<BaseSquad> {
  const { rows, down } = await readRows();
  const list = rows.length > 0 ? rows : down ? lastRows : null;
  return list
    ? { players: list.map(toBasePlayer), source: "painel" }
    : { players: STARTING_SQUAD, source: "partida" };
}

/* ---------------------------------- Painel --------------------------------- */

export interface PanelSquad {
  players: PanelPlayer[];
  /** false = nada do que se fizer na página é salvo (falta a tabela ou o Supabase). */
  editable: boolean;
  tableMissing: boolean;
}

/** O elenco como a página do painel o mostra: quem está, quem saiu e o que veio do Mercado. */
export async function getSquadForAdmin(): Promise<PanelSquad> {
  const [{ rows, tableMissing, down }, { transfers }] = await Promise.all([readRows(), listTransfersForAdmin()]);
  if (down) throw new Error(`Elenco: ${down}`);
  const editable = isSupabaseConfigured() && !tableMissing;

  const { current, gone } = applyTransfers(editable ? rows.map(toBasePlayer) : STARTING_SQUAD, transfers);
  const rowById = new Map(rows.map((row) => [row.id, row]));
  const confirmed = transfers.filter((t) => t.status === "confirmado");
  const arrived = new Set(confirmed.filter((t) => t.direction === "chegada").map((t) => normalize(t.player_name)));
  const moved = new Set(confirmed.map((t) => normalize(t.player_name)));
  return {
    editable,
    tableMissing,
    players: [...current, ...gone].map((player) => ({
      id: player.id,
      name: player.name,
      position: player.position,
      shirtNumber: player.number || null,
      photoUrl: rowById.get(player.id)?.photo_url ?? null,
      here: !player.departed,
      viaMercado: (player.departed ? moved : arrived).has(normalize(player.name)),
    })),
  };
}
