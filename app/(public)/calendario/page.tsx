import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { FixtureList, type CompetitionOption, type FixtureView } from "@/components/football/FixtureList";
import { toLiveFixture } from "@/components/football/live/types";
import { SampleDataNotice } from "@/components/football/Notices";
import {
  dateParts,
  getFixtures,
  getNextFixture,
  getPast,
  getUpcoming,
  isSampleData,
  isTodayInBrasilia,
  kickoffTime,
  resultForBelo,
  shootoutLine,
  statusNote,
  venueLine,
  type Fixture,
} from "@/lib/football";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Calendário de jogos",
  description:
    "Calendário completo do Botafogo-PB: próximos jogos com data, horário e estádio, e todos os resultados da temporada.",
  alternates: { canonical: "/calendario" },
};

/** A ordem dos filtros é a do ano: estadual, copas, brasileiro; outra competição vai para o fim. */
const FILTER_ORDER = ["paraibano", "copa-do-nordeste", "copa-do-brasil", "serie-c"];

function competitionOptions(fixtures: Fixture[]): CompetitionOption[] {
  const place = ({ id }: CompetitionOption) => (FILTER_ORDER.indexOf(id) + 1 || FILTER_ORDER.length + 1);
  return [...new Map(fixtures.map(({ competition: c }) => [c.id, { id: c.id, label: c.shortName }])).values()].sort(
    (a, b) => place(a) - place(b),
  );
}

export default async function CalendarioPage() {
  const fixtures = await getFixtures();
  const upcoming = getUpcoming(fixtures);
  const past = getPast(fixtures);
  const next = getNextFixture(fixtures);
  const sample = isSampleData();
  // Na virada do ano a lista mistura duas temporadas: os jogos da passada dizem de que ano são.
  const season = Math.max(...fixtures.map((f) => f.season ?? 0), new Date().getUTCFullYear());

  const toView = (fixture: Fixture): FixtureView => {
    const { day, weekday, month } = dateParts(fixture.kickoff);
    const postponed = fixture.status === "postponed";
    const { competition, homeGoals, awayGoals } = fixture;
    const old = fixture.season !== undefined && fixture.season < season;
    return {
      fixture: toLiveFixture(fixture, sample),
      competitionId: competition.id,
      competition: old ? `${competition.shortName} ${fixture.season}` : competition.shortName,
      round: fixture.round,
      where: [!postponed && kickoffTime(fixture), venueLine(fixture)].filter(Boolean).join(" · "),
      day,
      weekday,
      month,
      timeTbd: Boolean(fixture.timeTbd),
      isToday: isTodayInBrasilia(fixture.kickoff) && !postponed,
      isNext: fixture === next,
      score: homeGoals !== null && awayGoals !== null ? [homeGoals, awayGoals] : null,
      finished: fixture.status === "finished",
      result: resultForBelo(fixture),
      note: statusNote(fixture) ?? shootoutLine(fixture),
    };
  };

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
        <FixtureList
          upcoming={upcoming.map(toView)}
          results={past.map(toView)}
          competitions={competitionOptions([...upcoming, ...past])}
        />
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
