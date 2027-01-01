"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { requireAdminUser } from "@/lib/auth";
import { toTransferRow, transferSchema, type TransferInput, type TransferStatus } from "@/lib/mercado/shared";

export type TransferActionResult = { ok: true; id: string } | { ok: false; error: string };

const NOT_CONFIGURED = "Configure o Supabase para cadastrar movimentações reais (veja o README).";
const TABLE_HINT =
  "Não deu para salvar. Se for o primeiro cadastro, rode a migração supabase/migrations/0004_transfers.sql no Supabase.";

function refresh() {
  revalidatePath("/mercado");
  revalidatePath("/");
  revalidatePath("/admin/mercado");
  // O elenco do "Monte sua escalação" segue o mercado.
  revalidatePath("/escalacao");
  revalidatePath("/admin/escalacao");
}

export async function createTransfer(input: TransferInput): Promise<TransferActionResult> {
  await requireAdminUser();
  const parsed = transferSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  if (!isSupabaseConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const supabase = await createClient();
  const { data, error } = await supabase.from("transfers").insert(toTransferRow(parsed.data)).select("id").single();
  if (error || !data) return { ok: false, error: TABLE_HINT };
  refresh();
  return { ok: true, id: data.id };
}

export async function updateTransfer(id: string, input: TransferInput): Promise<TransferActionResult> {
  await requireAdminUser();
  const parsed = transferSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  if (!isSupabaseConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const supabase = await createClient();
  const { error } = await supabase.from("transfers").update(toTransferRow(parsed.data)).eq("id", id);
  if (error) return { ok: false, error: TABLE_HINT };
  refresh();
  return { ok: true, id };
}

/** Troca rápida de status direto na lista (ex.: "Em negociação" → "Confirmado"). */
export async function setTransferStatus(id: string, status: TransferStatus): Promise<TransferActionResult> {
  await requireAdminUser();
  if (!["negociando", "confirmado", "encerrado"].includes(status)) return { ok: false, error: "Status inválido." };
  if (!isSupabaseConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const supabase = await createClient();
  const { error } = await supabase.from("transfers").update({ status }).eq("id", id);
  if (error) return { ok: false, error: TABLE_HINT };
  refresh();
  return { ok: true, id };
}

export async function deleteTransfer(id: string): Promise<TransferActionResult> {
  await requireAdminUser();
  if (!isSupabaseConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const supabase = await createClient();
  const { error } = await supabase.from("transfers").delete().eq("id", id);
  if (error) return { ok: false, error: TABLE_HINT };
  refresh();
  return { ok: true, id };
}
