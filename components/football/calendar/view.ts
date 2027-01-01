import type { FixtureView } from "@/components/football/calendar/types";
import { toLiveFixture } from "@/components/football/live/types";
import {
  dateParts,
  formatFullDay,
  formatKickoffTime,
  formatMatchDay,
  isSampleData,
  isTodayInBrasilia,
  resultForBelo,
  shootoutLine,
  statusNote,
  venueLine,
  type Fixture,
} from "@/lib/football";

/** Um jogo pronto para a tela (linha da lista, painel do próximo jogo). Roda no servidor. */
export function toView(fixture: Fixture): FixtureView {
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
