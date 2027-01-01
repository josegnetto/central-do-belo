"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth";
import { dayOf, seasonOf } from "@/lib/estatisticas/data";
import { SHEET_COMPETITIONS, linesSchema, sheetId, type SheetRow, type StatLine } from "@/lib/estatisticas/shared";
import { getFixtureById } from "@/lib/football";
import { createClient } from "@/lib/supabase/server";

export type StatsActionResult = { ok: true } | { ok: false; error: string };

const FAILED = "Não deu para salvar. Confira a internet e tente de novo.";
const fail = (error: string): StatsActionResult => ({ ok: false, error });

function done(): StatsActionResult {
  revalidatePath("/estatisticas");
  revalidatePath("/admin/estatisticas");
  return { ok: true };
}

/** Grava a folha: corrige a que já existe ou cria. Só há uma por jogo e por planilha. */
async function saveSheet({ id, ...values }: Omit<SheetRow, "created_at" | "updated_at">): Promise<StatsActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("stat_sheets").update(values).eq("id", id).select("id");
  if (error) return fail(FAILED);
  if (data.length > 0) return done();
  const { error: failed } = await supabase.from("stat_sheets").insert({ id, ...values });
  return failed ? fail(FAILED) : done();
}

/** Os números de um jogo. O adversário, a data e a competição vêm do calendário do site. */
export async function saveGame(fixtureId: number, lines: StatLine[]): Promise<StatsActionResult> {
  await requireAdminUser();
  const parsed = linesSchema.safeParse(lines);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const fixture = await getFixtureById(fixtureId);
  if (!fixture || fixture.status !== "finished") return fail("Esse jogo ainda não terminou no calendário do site.");
  const { home, away, homeGoals, awayGoals, competition } = fixture;
  return saveSheet({
    id: sheetId(seasonOf(fixture), competition.id, fixture.id),
    season: seasonOf(fixture),
    competition: competition.id,
    competition_name: competition.shortName,
    fixture_id: fixture.id,
    title: `${home.name} ${homeGoals ?? ""} × ${awayGoals ?? ""} ${away.name}`,
    happened_on: dayOf(fixture),
    lines: parsed.data,
  });
}

const totalSchema = z.object({
  season: z.number({ message: "Confira o ano." }).int().min(2000, "Confira o ano.").max(2100, "Confira o ano."),
  competition: z.enum(SHEET_COMPETITIONS.map((c) => c.id), { message: "Escolha a competição." }),
  until: z.iso.date("Escolha até que dia a planilha conta."),
});

/** A planilha com o total de uma competição. Troca a que houver. */
export async function saveTotal(input: z.input<typeof totalSchema>, lines: StatLine[]): Promise<StatsActionResult> {
  await requireAdminUser();
  const about = totalSchema.safeParse(input);
  if (!about.success) return fail(about.error.issues[0].message);
  const parsed = linesSchema.safeParse(lines);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { season, competition, until } = about.data;
  const name = SHEET_COMPETITIONS.find((c) => c.id === competition)!.name;
  return saveSheet({
    id: sheetId(season, competition, null),
    season,
    competition,
    competition_name: name,
    fixture_id: null,
    title: `${name} ${season}`,
    happened_on: until,
    lines: parsed.data,
  });
}

/** Tira da soma um jogo ou uma planilha. */
export async function deleteSheet(id: string): Promise<StatsActionResult> {
  await requireAdminUser();
  const supabase = await createClient();
  const { error } = await supabase.from("stat_sheets").delete().eq("id", id);
  return error ? fail(FAILED) : done();
}
