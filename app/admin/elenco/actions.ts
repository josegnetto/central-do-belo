"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { getSquadForAdmin } from "@/lib/elenco/data";
import { squadPlayerSchema, type SquadPlayerInput } from "@/lib/elenco/shared";
import { normalize } from "@/lib/football/text";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type SquadActionResult = { ok: true } | { ok: false; error: string };

type SquadUpdate = Database["public"]["Tables"]["squad_players"]["Update"];

const FAILED = "Não deu para salvar. Confira a internet e tente de novo.";
const fail = (error: string): SquadActionResult => ({ ok: false, error });

/** Mostra a mudança no painel e nas páginas que usam o elenco. */
function done(): SquadActionResult {
  for (const path of ["/admin/elenco", "/admin/escalacao", "/escalacao", "/mercado"]) revalidatePath(path);
  revalidatePath("/jogo/[id]", "page");
  return { ok: true };
}

function toColumns({ name, position, shirtNumber, photoUrl }: Partial<SquadPlayerInput>): SquadUpdate {
  return {
    ...(name !== undefined && { name }),
    ...(position !== undefined && { position }),
    ...(shirtNumber !== undefined && { shirt_number: shirtNumber }),
    ...(photoUrl !== undefined && { photo_url: photoUrl }),
  };
}

/** Grava num jogador que já aparece na página. */
async function save(id: number, values: SquadUpdate): Promise<SquadActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("squad_players").update(values).eq("id", id).select("id");
  if (error) return fail(FAILED);
  if (data.length > 0) return done();

  // Quem chegou pelo Mercado ainda não tem linha na tabela: ganha a sua, com o mesmo número.
  const player = (await getSquadForAdmin()).players.find((p) => p.id === id);
  if (!player) return fail("Esse jogador não está mais na lista. Recarregue a página.");
  const { error: failed } = await supabase.from("squad_players").insert({
    id,
    name: player.name,
    position: player.position,
    shirt_number: player.shirtNumber,
    active: player.here,
    ...values,
  });
  return failed ? fail(FAILED) : done();
}

/** Põe um jogador no elenco. Se ele já esteve aqui, é o mesmo que volta. */
export async function addPlayer(input: SquadPlayerInput): Promise<SquadActionResult> {
  await requireAdminUser();
  const parsed = squadPlayerSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { name, position, photoUrl } = parsed.data;

  const { players } = await getSquadForAdmin();
  const same = players.find((p) => normalize(p.name) === normalize(name));
  if (same?.here) {
    return fail(`${same.name} já está no elenco. Se for outro jogador, use o nome completo ou o apelido.`);
  }
  const listing = { active: true, listed_at: new Date().toISOString() };
  if (same) {
    return save(same.id, { ...toColumns(parsed.data), photo_url: photoUrl ?? same.photoUrl, ...listing });
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("squad_players")
    .insert({ name, position, shirt_number: parsed.data.shirtNumber, photo_url: photoUrl, ...listing });
  return error ? fail(FAILED) : done();
}

/** Foto de quem saiu pelo Mercado e não está na lista: entra já como "Fora do elenco". */
export async function addDepartedPhoto(input: SquadPlayerInput): Promise<SquadActionResult> {
  await requireAdminUser();
  const parsed = squadPlayerSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { name, position, photoUrl } = parsed.data;

  const { players } = await getSquadForAdmin();
  const same = players.find((p) => normalize(p.name) === normalize(name));
  if (same) return save(same.id, { photo_url: photoUrl });
  const supabase = await createClient();
  const { error } = await supabase
    .from("squad_players")
    .insert({ name, position, photo_url: photoUrl, active: false, listed_at: new Date().toISOString() });
  return error ? fail(FAILED) : done();
}

/** Muda o que veio preenchido: nome, posição, camisa ou foto. */
export async function updatePlayer(id: number, changes: Partial<SquadPlayerInput>): Promise<SquadActionResult> {
  await requireAdminUser();
  const parsed = squadPlayerSchema.partial().safeParse(changes);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { name } = parsed.data;
  if (name !== undefined) {
    const { players } = await getSquadForAdmin();
    const same = players.find((p) => p.id !== id && normalize(p.name) === normalize(name));
    if (same) {
      return fail(`Já existe ${same.name} ${same.here ? "no elenco" : "em “Fora do elenco”"}. Use outro nome.`);
    }
  }
  return save(id, toColumns(parsed.data));
}

/** Tira do elenco ou coloca de volta. */
export async function setPlayerHere(id: number, here: boolean): Promise<SquadActionResult> {
  await requireAdminUser();
  return save(id, { active: here, listed_at: new Date().toISOString() });
}

/** Apaga de vez um nome que entrou por engano. Só de quem já está fora do elenco. */
export async function deletePlayer(id: number): Promise<SquadActionResult> {
  await requireAdminUser();
  const supabase = await createClient();
  const { error } = await supabase.from("squad_players").delete().eq("id", id).eq("active", false);
  return error ? fail(FAILED) : done();
}
