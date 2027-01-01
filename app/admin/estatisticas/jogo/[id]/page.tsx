import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/ui/SiteLink";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { GameSheet, type Candidate } from "@/components/admin/estatisticas/GameSheet";
import { requireAdminUser } from "@/lib/auth";
import { dayOf, getSheets, identifier, seasonOf } from "@/lib/estatisticas/data";
import { isCovered, sheetId } from "@/lib/estatisticas/shared";
import { getFixtureById, isBotafogo } from "@/lib/football";
import type { PlayerPosition } from "@/lib/football/lineup";
import { getKnownPlayers, getSquad } from "@/lib/football/squad";

export const metadata: Metadata = { title: "Lançar jogo" };

const ORDER: PlayerPosition[] = ["GOL", "LAT", "ZAG", "VOL", "MEI", "ATA"];

export default async function LancarJogoPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdminUser();
  const fixture = await getFixtureById(Number((await params).id));
  if (!fixture || fixture.status !== "finished") notFound();

  const season = seasonOf(fixture);
  const [{ sheets, editable }, squad, known] = await Promise.all([getSheets(), getSquad(), getKnownPlayers()]);
  const sheet = sheets.find((s) => s.id === sheetId(season, fixture.competition.id, fixture.id));
  const identify = identifier(known);

  // Quem pode ter jogado: quem já aparece nos números do ano e o elenco de hoje.
  const candidates = new Map<string, Candidate>();
  const today = [...squad].sort((a, b) => ORDER.indexOf(a.position) - ORDER.indexOf(b.position));
  const thisYear = sheets.filter((s) => s.season === season).flatMap((s) => s.lines);
  const isCurrent = season >= new Date().getUTCFullYear();
  for (const line of isCurrent ? [...today, ...thisYear] : [...thisYear, ...today]) {
    const { key, name, photo } = identify(line);
    if (!candidates.has(key)) candidates.set(key, { key, id: known.find((p) => p.name === name)?.id, name, photo });
  }

  const { home, away, homeGoals, awayGoals } = fixture;
  return (
    <AdminShell email={user.email}>
      <Link
        href="/admin/estatisticas"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-accent"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" />
        Estatísticas
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">
        {home.name} {homeGoals} × {awayGoals} {away.name}
      </h1>
      <p className="mt-1 text-ink-soft">
        {fixture.competition.shortName}, {dayOf(fixture).split("-").reverse().join("/")}
      </p>
      {isCovered({ season, competition: fixture.competition.id, happened_on: dayOf(fixture) }, sheets) ? (
        <p role="note" className="mt-4 border border-line px-4 py-3 text-sm text-ink-soft">
          Este jogo já está dentro da planilha da {fixture.competition.shortName} {season}. Se lançar, ele fica guardado,
          mas não soma de novo.
        </p>
      ) : null}
      <GameSheet
        fixtureId={fixture.id}
        goals={(isBotafogo(home) ? homeGoals : awayGoals) ?? 0}
        candidates={[...candidates.values()]}
        saved={sheet?.lines.map((line) => ({ ...line, ...identify(line) })) ?? null}
        editable={editable}
      />
    </AdminShell>
  );
}
