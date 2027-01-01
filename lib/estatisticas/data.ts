import { cache } from "react";
import { STARTING_SHEETS } from "@/lib/estatisticas/partida";
import { countedSheets, sumLines, type PlayerTotal, type SheetRow, type StatLine } from "@/lib/estatisticas/shared";
import { APP_TIME_ZONE } from "@/lib/format";
import type { SquadPlayer } from "@/lib/football/lineup";
import { findByName, findName } from "@/lib/football/roster";
import { getKnownPlayers } from "@/lib/football/squad";
import { normalize } from "@/lib/football/text";
import type { Fixture } from "@/lib/football/types";
import { PICTURED_NAMES, builtInPhoto, closeUp } from "@/lib/mercado/fotos";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Leitura das estatísticas lançadas no painel (tabela stat_sheets). */

/** Códigos do Supabase para "essa tabela não existe" (a migração 0007 não rodou). */
const MISSING_TABLE = ["PGRST205", "42P01"];

/** As últimas folhas lidas por este servidor: são as que valem se o banco cair. */
let lastSheets: SheetRow[] | null = null;

export interface Sheets {
  sheets: SheetRow[];
  /** false = nada do que se fizer no painel é salvo (falta a tabela ou o Supabase). */
  editable: boolean;
  tableMissing: boolean;
  down: boolean;
}

export const getSheets = cache(async (): Promise<Sheets> => {
  if (!isSupabaseConfigured()) return { sheets: STARTING_SHEETS, editable: false, tableMissing: false, down: false };
  const supabase = await createClient();
  const { data, error } = await supabase.from("stat_sheets").select("*").order("happened_on");
  if (data) lastSheets = data;
  const tableMissing = MISSING_TABLE.includes(error?.code ?? "");
  if (tableMissing) return { sheets: STARTING_SHEETS, editable: false, tableMissing, down: false };
  return { sheets: data ?? lastSheets ?? [], editable: !error, tableMissing, down: Boolean(error) };
});

/** Quem é o jogador da linha no elenco do site: o nome certo e a foto. */
export function identifier(known: SquadPlayer[]) {
  const byId = new Map(known.map((p) => [p.id, p]));
  return (line: Pick<StatLine, "id" | "name">) => {
    const player = (line.id ? byId.get(line.id) : undefined) ?? findByName(known, line.name);
    const name = player?.name ?? findName(PICTURED_NAMES, line.name) ?? line.name;
    return { key: normalize(name), name, photo: player?.photo ? closeUp(player.photo) : builtInPhoto(name) };
  };
}

/** A temporada de um jogo: a da API ou o ano em que ele acontece. */
export const seasonOf = (fixture: Fixture) => fixture.season ?? new Date(fixture.kickoff).getUTCFullYear();

const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });
/** O dia do jogo em Brasília: "2026-08-29". */
export const dayOf = (fixture: Fixture) => DAY.format(new Date(fixture.kickoff));

/** Um recorte da página: a temporada toda ou uma competição dela. */
export interface Scope {
  id: string;
  label: string;
  /** O último dia que entrou na conta. */
  until: string;
  players: PlayerTotal[];
}

export async function getSeasonStats(asked?: number): Promise<{ season: number | null; seasons: number[]; scopes: Scope[] }> {
  const [{ sheets }, known] = await Promise.all([getSheets(), getKnownPlayers()]);
  const counted = countedSheets(sheets);
  const seasons = [...new Set(counted.map((s) => s.season))].sort((a, b) => b - a);
  const season = asked && seasons.includes(asked) ? asked : (seasons[0] ?? null);
  const identify = identifier(known);
  const inSeason = counted.filter((s) => s.season === season);

  const scope = (id: string, label: string, list: SheetRow[]): Scope => ({
    id,
    label,
    until: list.reduce((last, s) => (s.happened_on > last ? s.happened_on : last), ""),
    players: sumLines(list.flatMap((s) => s.lines), identify),
  });
  const competitions = [...new Map(inSeason.map((s) => [s.competition, s.competition_name]))];
  const each = competitions.map(([id, name]) => scope(id, name, inSeason.filter((s) => s.competition === id)));
  // Com uma competição só, a temporada toda seria a mesma lista.
  return { season, seasons, scopes: each.length > 1 ? [scope("todas", "Temporada", inSeason), ...each] : each };
}
