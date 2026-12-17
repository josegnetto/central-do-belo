import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { NewPill } from "@/components/ui/NewPill";
import { SampleDataNotice } from "@/components/football/Notices";
import { TeamCrest } from "@/components/football/TeamCrest";
import { LineupBuilderLoader } from "@/components/lineup/LineupBuilderLoader";
import {
  COMPETITIONS,
  formatKickoffTime,
  formatRelativeMatchDay,
  getFixtures,
  getVotingFixture,
} from "@/lib/football";
import { getSquad } from "@/lib/football/squad";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Monte sua escalação",
  description:
    "Escolha a formação e os 11 do Botafogo-PB para o próximo jogo, compartilhe nas redes e participe da escalação da torcida.",
  alternates: { canonical: "/escalacao" },
};

export default async function EscalacaoPage() {
  const [fixtures, squad] = await Promise.all([getFixtures(), getSquad()]);
  const fixture = getVotingFixture(fixtures);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Monte sua escalação" }]} />
      <SectionTitle
        as="h1"
        period
        label="Monte sua escalação"
        description="Escolha a formação e os 11 que você colocaria em campo. Compartilhe nas redes e envie para o CDB: a mais votada vira a escalação da torcida."
        className="mt-6"
      />

      <SampleDataNotice className="mt-8" />

      {fixture ? (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-4">
            <NewPill />
            <span className="flex items-center gap-2 font-display font-bold text-ink">
              <TeamCrest team={fixture.home} size="sm" />
              {fixture.home.name}
              <span className="font-normal text-muted">×</span>
              {fixture.away.name}
              <TeamCrest team={fixture.away} size="sm" />
            </span>
            <span className="text-sm text-muted">
              {COMPETITIONS[fixture.competition].shortName} · {fixture.round} ·{" "}
              {formatRelativeMatchDay(fixture.kickoff)}, {formatKickoffTime(fixture.kickoff)} · {fixture.venue}
            </span>
            <span className="text-sm text-ink-soft md:ml-auto">Envios até o apito inicial</span>
          </div>

          <div className="mt-8">
            <LineupBuilderLoader
              match={{
                fixtureId: fixture.id,
                matchLine: `${fixture.home.name} × ${fixture.away.name}`,
                details: `${COMPETITIONS[fixture.competition].shortName} · ${fixture.round} · ${formatRelativeMatchDay(
                  fixture.kickoff,
                )}, ${formatKickoffTime(fixture.kickoff)}`,
              }}
              squad={squad}
            />
          </div>
        </>
      ) : (
        <p className="mt-10 text-muted">
          Nenhum jogo marcado por enquanto. Assim que a próxima partida for confirmada, a escalação abre aqui.{" "}
          <Link href="/calendario" className="text-accent hover:underline">
            Ver o calendário
          </Link>
          .
        </p>
      )}
    </div>
  );
}
