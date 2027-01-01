import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, shouldUseMockData } from "@/lib/supabase/env";
import { isSampleData } from "@/lib/football/mode";
import { APP_TIME_ZONE } from "@/lib/format";
import {
  BELO,
  NO_CLUB,
  seasonFor,
  type Transfer,
  type TransferDirection,
  type TransferKind,
  type TransferStatus,
} from "@/lib/mercado/shared";
import type { PlayerPosition } from "@/lib/football/lineup";

/**
 * Leitura do Mercado da Bola.
 *
 * Enquanto a redação não cadastrou nada (ou a tabela ainda não foi criada no
 * Supabase), a prévia mostra movimentações de exemplo, com aviso, do mesmo
 * jeito que a tabela e o calendário. Assim que existir uma movimentação real,
 * o exemplo some.
 */

const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });

function daysAgo(days: number): string {
  return isoDay.format(new Date(Date.now() - days * 86_400_000));
}

let sampleId = 0;
function sample(
  player_name: string,
  position: PlayerPosition,
  age: number,
  direction: TransferDirection,
  club: string,
  kind: TransferKind,
  status: TransferStatus,
  days: number,
  notes: string | null = null,
  shirt: number | null = null,
): Transfer {
  sampleId += 1;
  const date = daysAgo(days);
  return {
    id: `exemplo-${sampleId}`,
    player_name,
    position,
    age,
    direction,
    from_club: direction === "chegada" ? club : BELO,
    to_club: direction === "chegada" ? BELO : club,
    kind,
    status,
    season: seasonFor(new Date()),
    happened_on: date,
    source_url: null,
    article_url: null,
    notes,
    shirt_number: shirt,
    seq: sampleId,
    created_at: `${date}T12:00:00Z`,
    updated_at: `${date}T12:00:00Z`,
  };
}

/** Movimentações FICTÍCIAS, só para a prévia. Os nomes são inventados. */
function sampleTransfers(): Transfer[] {
  sampleId = 0;
  return [
    sample("Leandro Viana", "ATA", 27, "chegada", "Náutico", "contratacao", "confirmado", 1, "Contrato até dezembro de 2027.", 22),
    sample("Douglas Ferraz", "ZAG", 29, "chegada", "CRB", "contratacao", "confirmado", 3, null, 26),
    sample("Paulinho Sá", "MEI", 24, "chegada", "Fortaleza", "emprestimo", "confirmado", 4, "Empréstimo até o fim da Série C.", 25),
    sample("Yuri Bastos", "LAT", 25, "chegada", "Treze", "contratacao", "confirmado", 6, null, 24),
    sample("Cássio Moura", "GOL", 31, "chegada", NO_CLUB, "contratacao", "confirmado", 8, null, 23),
    sample("Rodrigo Leal", "VOL", 26, "chegada", "Sampaio Corrêa", "contratacao", "negociando", 0, "Diretoria confirma conversas."),
    sample("Neto Barbosa", "ATA", 22, "chegada", "Bahia", "emprestimo", "negociando", 2),
    sample("Kauã", "ATA", 20, "saida", "Campinense", "emprestimo", "confirmado", 2),
    sample("Marcão", "ZAG", 33, "saida", NO_CLUB, "fim_contrato", "confirmado", 5),
    sample("André Luiz", "MEI", 28, "saida", "Remo", "venda", "confirmado", 7),
    sample("Ítalo Dias", "LAT", 23, "saida", "Sousa", "emprestimo", "negociando", 1),
    sample("Fábio Caju", "MEI", 30, "chegada", "Ferroviário", "contratacao", "encerrado", 9, "Jogador renovou com o clube atual."),
  ];
}

export interface MercadoData {
  transfers: Transfer[];
  season: number;
  /** Temporadas que têm movimentação, da mais recente para a mais antiga. */
  seasons: number[];
  isSample: boolean;
}

function sortTransfers(list: Transfer[]): Transfer[] {
  return [...list].sort(
    (a, b) => b.happened_on.localeCompare(a.happened_on) || b.created_at.localeCompare(a.created_at),
  );
}

/** Códigos do Supabase para "essa tabela não existe" (a migração 0004 não rodou). */
const MISSING_TABLE = ["PGRST205", "42P01"];

/** Lê a tabela uma vez só por página: a seção do mercado e o elenco usam os mesmos dados. */
const readAll = cache(async (): Promise<{ rows: Transfer[]; error: { code?: string; message: string } | null }> => {
  if (!isSupabaseConfigured()) return { rows: [], error: null };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transfers")
    .select("*")
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false });
  return { rows: (data ?? []) as Transfer[], error };
});

/** Banco fora do ar é falha de verdade; tabela ainda não criada, não. */
function throwIfDown(error: { code?: string; message: string } | null) {
  if (error && !MISSING_TABLE.includes(error.code ?? "")) throw new Error(`Mercado: ${error.message}`);
}

/**
 * Todas as movimentações, de todas as temporadas; as de exemplo enquanto não há
 * nenhuma de verdade. Com o banco fora do ar vem vazia: o elenco segue sem elas.
 */
export async function getAllTransfers(): Promise<{ transfers: Transfer[]; isSample: boolean }> {
  const { rows } = await readAll();
  const isSample = rows.length === 0 && (isSampleData() || shouldUseMockData());
  return { transfers: isSample ? sampleTransfers() : rows, isSample };
}

export async function getMercado(season?: number): Promise<MercadoData> {
  // Aqui o vazio seria mentira ("nada nesta temporada"): melhor a página falhar e
  // o leitor receber a última versão boa (ver lib/page-cache.ts).
  throwIfDown((await readAll()).error);
  const { transfers: all, isSample } = await getAllTransfers();

  const seasons = [...new Set(all.map((t) => t.season))].sort((a, b) => b - a);
  const current = season && seasons.includes(season) ? season : (seasons[0] ?? seasonFor(new Date()));
  return {
    transfers: sortTransfers(all.filter((t) => t.season === current)),
    season: current,
    seasons,
    isSample,
  };
}

/* ------------------------------- Painel ------------------------------- */

export async function listTransfersForAdmin(): Promise<{ transfers: Transfer[]; tableMissing: boolean }> {
  if (!isSupabaseConfigured()) {
    return { transfers: shouldUseMockData() ? sortTransfers(sampleTransfers()) : [], tableMissing: false };
  }
  const { rows, error } = await readAll();
  throwIfDown(error);
  return { transfers: rows, tableMissing: error !== null };
}

export async function getTransferForAdmin(id: string): Promise<Transfer | null> {
  if (!isSupabaseConfigured()) {
    return shouldUseMockData() ? (sampleTransfers().find((t) => t.id === id) ?? null) : null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("transfers").select("*").eq("id", id).maybeSingle();
  if (error) return null;
  return (data as Transfer | null) ?? null;
}
