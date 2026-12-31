import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { UpcomingRow } from "@/components/football/calendar/FixtureRow";
import { NextMatchPanel, NoNextMatch } from "@/components/football/calendar/NextMatchPanel";
import { SeasonResults } from "@/components/football/calendar/SeasonResults";
import type { CompetitionOption, FixtureView } from "@/components/football/calendar/types";
import { UndatedRounds } from "@/components/football/calendar/UndatedRounds";
import { toLiveFixture } from "@/components/football/live/types";
import { SampleDataNotice } from "@/components/football/Notices";
import { SectionTitle } from "@/components/ui/SectionTitle";
import {
  dateParts,
  formatFullDay,
  formatKickoffTime,
  formatMatchDay,
  getFixtures,
  getNextFixture,
  getPast,
  getUndatedMatches,
  getUpcoming,
  isSampleData,
  isTodayInBrasilia,
  resultForBelo,
  shootoutLine,
  statusNote,
  venueLine,
  type Fixture,
} from "@/lib/football";
import { googleCalendarUrl } from "@/lib/football/agenda";
import { getSiteUrl } from "@/lib/seo";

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
  const place = ({ id }: CompetitionOption) => FILTER_ORDER.indexOf(id) + 1 || FILTER_ORDER.length + 1;
  return [...new Map(fixtures.map(({ competition: c }) => [c.id, { id: c.id, label: c.shortName }])).values()].sort(
    (a, b) => place(a) - place(b),
  );
}

function toView(fixture: Fixture): FixtureView {
  const { day, weekday, monthLong } = dateParts(fixture.kickoff);
  const [month, year = ""] = monthLong.split(" de ");
  const postponed = fixture.status === "postponed";
  const { competition, homeGoals, awayGoals } = fixture;
  return {
    fixture: toLiveFixture(fixture, isSampleData()),
    competitionId: competition.id,
    competition: competition.shortName,
    round: fixture.round,
    venue: venueLine(fixture),
    day,
    weekday,
    month,
    year,
    date: formatFullDay(fixture.kickoff),
    shortDate: formatMatchDay(fixture.kickoff),
    time: fixture.timeTbd || postponed ? null : formatKickoffTime(fixture.kickoff),
    isToday: isTodayInBrasilia(fixture.kickoff) && !postponed,
    score: homeGoals !== null && awayGoals !== null ? [homeGoals, awayGoals] : null,
    result: resultForBelo(fixture),
    note: statusNote(fixture) ?? shootoutLine(fixture) ?? (fixture.timeTbd ? "horário a definir" : null),
  };
}

export default async function CalendarioPage() {
  const fixtures = await getFixtures();
  const undated = await getUndatedMatches();
  const next = getNextFixture(fixtures);
  const later = getUpcoming(fixtures).filter((fixture) => fixture !== next);
  const past = getPast(fixtures);
  const season = past[0]?.season ?? new Date().getUTCFullYear();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Calendário" }]}
        label="Calendário"
        description="Todos os jogos do Belo na temporada: data, horário, estádio e resultado."
      />

      <SampleDataNotice className="mt-8" />

      <div className="mt-8 md:mt-10">
        {next ? <NextMatchPanel view={toView(next)} google={googleCalendarUrl(next, getSiteUrl())} /> : <NoNextMatch />}
      </div>

      {later.length > 0 ? (
        <section aria-label="Depois do próximo jogo" className="mt-14">
          <SectionTitle label="Na sequência" period />
          <ol className="mt-6 border-b border-line">
            {later.map((fixture) => (
              <UpcomingRow key={fixture.id} view={toView(fixture)} />
            ))}
          </ol>
        </section>
      ) : null}

      {undated.length > 0 ? (
        <section aria-label="Próximas rodadas" className="mt-14">
          <SectionTitle
            label="Próximas rodadas"
            period
            description={`${undated[0].competition} ${undated[0].season}: adversários e mandos já definidos. As datas entram aqui assim que a federação marcar.`}
          />
          <div className="mt-6">
            <UndatedRounds matches={undated} />
          </div>
        </section>
      ) : null}

      <section id="resultados" aria-label="Resultados" className="mt-16 scroll-mt-28">
        <SectionTitle label="Resultados" />
        {past.length > 0 ? (
          <div className="mt-7">
            <SeasonResults
              results={past.map(toView)}
              competitions={competitionOptions(past)}
              title={`Temporada ${season}`}
            />
          </div>
        ) : (
          <p className="mt-5 text-sm text-muted">Ainda não há resultados nesta temporada.</p>
        )}
      </section>

      <Link href="/tabela" className="btn btn-line mt-8 w-full lg:hidden">
        Ver a tabela
        <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
      </Link>
    </div>
  );
}
