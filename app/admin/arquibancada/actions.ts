"use server";

import { revalidatePath } from "next/cache";
import { pollSchema } from "@/lib/arquibancada/shared";
import { requireAdminUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type PollActionResult = { ok: true } | { ok: false; error: string };

const FAILED = { ok: false, error: "Não deu para salvar. Confira a internet e tente de novo." } as const;

function done(): PollActionResult {
  revalidatePath("/admin/arquibancada");
  revalidatePath("/arquibancada");
  return { ok: true };
}

/** Abre uma pergunta nova; a anterior fecha sozinha. */
export async function openPoll(input: { question: string; options: string[] }): Promise<PollActionResult> {
  await requireAdminUser();
  const parsed = pollSchema.safeParse({ ...input, options: input.options.filter((option) => option.trim()) });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { error } = await (await createClient()).from("polls").insert(parsed.data);
  return error ? FAILED : done();
}

/** Apaga a pergunta e os votos dela. */
export async function deletePoll(id: number): Promise<PollActionResult> {
  await requireAdminUser();
  const { error } = await (await createClient()).from("polls").delete().eq("id", id);
  return error ? FAILED : done();
}
