import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { FixtureList, type FixtureView } from "@/components/football/FixtureList";
import { SampleDataNotice } from "@/components/football/Notices";
import {
  COMPETITION_LIST,
  dateParts,
  formatKickoffTime,
  getFixtures,
  isBotafogo,
  isTodayInBrasilia,
  resultForBelo,
  type Fixture,
} from "@/lib/football";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Calendário de jogos",
  description:
    "Calendário completo do Botafogo-PB: próximos jogos com data, horário e estádio, e todos os resultados da temporada.",
  alternates: { canonical: "/calendario" },
};

function toView(fixture: Fixture): FixtureView {
  const parts = dateParts(fixture.kickoff);
  return {
    fixture,
    day: parts.day,
    weekday: parts.weekday,
    month: parts.month,
    time: formatKickoffTime(fixture.kickoff),
    isToday: isTodayInBrasilia(fixture.kickoff),
    result: resultForBelo(fixture),
    beloSide: isBotafogo(fixture.home) ? "home" : "away",
  };
}

export default async function CalendarioPage() {
  const fixtures = await getFixtures();
  const upcoming = fixtures.filter((f) => f.status !== "finished").map((f) => toView(f));
  const results = fixtures
    .filter((f) => f.status === "finished")
    .reverse()
    .map((f) => toView(f));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Calendário" }]} />
      <SectionTitle
        as="h1"
        label="Calendário"
        description="Todos os jogos do Belo na temporada: data, horário, estádio e resultado."
        className="mt-6"
      />

      <SampleDataNotice className="mt-8" />

      <div className="mt-8">
        <FixtureList upcoming={upcoming} results={results} competitions={COMPETITION_LIST} />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <p className="text-sm text-muted">Quer ver como o Belo está na classificação?</p>
        <Link
          href="/tabela"
          className="kicker group inline-flex items-center gap-2 border border-line px-5 py-3 text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Ver a tabela
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
