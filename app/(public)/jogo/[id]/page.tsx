import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SampleDataNotice } from "@/components/football/Notices";
import { MatchCoverage } from "@/components/football/live/MatchCoverage";
import { MatchAside, MatchMeetings } from "@/components/football/live/MatchAside";
import { MatchHub } from "@/components/football/live/MatchHub";
import { toLiveFixture, type MatchHubProps } from "@/components/football/live/types";
import type { PitchSpot } from "@/components/lineup/Pitch";
import {
  dateParts,
  formatFullDay,
  formatKickoffTime,
  formatMatchDay,
  getFixtureById,
  getFixtures,
  getMatchState,
  getVotingFixture,
  isSampleData,
  isTodayInBrasilia,
  statusNote,
  venueLine,
  type Fixture,
} from "@/lib/football";
import { googleCalendarUrl } from "@/lib/football/agenda";
import { FORMATIONS, aggregateVotes, type Slot, type SquadPlayer } from "@/lib/football/lineup";
import { getOfficialLineup, playersById } from "@/lib/football/official";
import { getKnownPlayers, getSquad } from "@/lib/football/squad";
import { getFanVotes } from "@/lib/football/votes";
import { getSiteUrl } from "@/lib/seo";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const fixture = await getFixtureById(Number(id));
  if (!fixture) return {};
  const title = `${fixture.home.name} × ${fixture.away.name}`;
  // Só vai para o Google a página que tem o que contar: com dados de exemplo, ou
  // enquanto não há lance nenhum, ela seria mais uma página vazia no índice.
  const hasStory = !isSampleData() && Boolean((await getMatchState(fixture))?.events.length);
  return {
    title,
    description: `${title}: placar, lance a lance, escalações e a escalação da torcida do Botafogo-PB.`,
    alternates: { canonical: `/jogo/${fixture.id}` },
    robots: hasStory ? undefined : { index: false, follow: true },
  };
}

const pct = (share: number) => `${Math.round(share * 100)}%`;

function spotsFrom(
  slots: Slot[],
  playerFor: (slotId: string) => SquadPlayer | undefined,
  note?: (slotId: string) => string | undefined,
): PitchSpot[] {
  return slots.map((slot) => {
    const player = playerFor(slot.id);
    return {
      slot,
      player: player ? { name: player.name, number: player.number, photo: player.photo } : null,
      note: player ? note?.(slot.id) : undefined,
    };
  });
}

/** O que vai embaixo do placar, ou da hora: sempre a parte da data que ainda não foi dita. */
function dayLine(fixture: Fixture): string {
  const { kickoff, status, timeTbd } = fixture;
  if (status === "postponed") return "Nova data a definir";
  if (status === "finished") return `${formatMatchDay(kickoff)}/${dateParts(kickoff).monthLong.split(" ").at(-1)}`;
  return timeTbd ? "Horário a definir" : formatFullDay(kickoff);
}

export default async function JogoPage({ params }: PageProps) {
  const { id } = await params;
  const fixture = await getFixtureById(Number(id));
  if (!fixture) notFound();

  const fixtures = await getFixtures();
  const [known, squad, { votes }, officialXI, state] = await Promise.all([
    getKnownPlayers(),
    getSquad(),
    getFanVotes(fixture.id),
    // Escalação do técnico, quando já divulgada.
    getOfficialLineup(fixture, fixtures),
    getMatchState(fixture),
  ]);
  const byId = playersById(known, officialXI);
  const { competition, homeGoals, awayGoals } = fixture;
  const finished = fixture.status === "finished";

  // Escalação da torcida: a mais votada, ignorando quem já saiu do elenco.
  const crowdResult = aggregateVotes(votes, new Set(squad.map((p) => p.id)));
  const crowdIds = crowdResult.lineup.map((spot) => spot.playerId).filter((v): v is number => v !== null);
  const crowd =
    votes.length > 0
      ? {
          formation: crowdResult.formation,
          total: crowdResult.total,
          spots: spotsFrom(
            FORMATIONS[crowdResult.formation].slots,
            (slotId) => {
              const pick = crowdResult.lineup.find((spot) => spot.slot.id === slotId);
              return pick?.playerId != null ? byId.get(pick.playerId) : undefined;
            },
            (slotId) => {
              const pick = crowdResult.lineup.find((spot) => spot.slot.id === slotId);
              return pick?.playerId != null ? pct(pick.share) : undefined;
            },
          ),
        }
      : null;

  const official = officialXI
    ? {
        formation: officialXI.formation,
        spots: spotsFrom(officialXI.slots, (slotId) => byId.get(officialXI.picks[slotId])),
      }
    : null;

  let compare: MatchHubProps["compare"] = null;
  if (officialXI && crowd) {
    const officialIds = Object.values(officialXI.picks);
    const nameOf = (playerId: number) => byId.get(playerId)?.name ?? "?";
    compare = {
      same: officialIds.filter((playerId) => crowdIds.includes(playerId)).length,
      officialOnly: officialIds.filter((playerId) => !crowdIds.includes(playerId)).map(nameOf),
      crowdOnly: crowdIds.filter((playerId) => !officialIds.includes(playerId)).map(nameOf),
    };
  }

  const note = statusNote(fixture);
  const props: MatchHubProps = {
    fixture: toLiveFixture(fixture, isSampleData()),
    details: {
      venue: venueLine(fixture),
      kickoff: fixture.kickoff,
      timeTbd: Boolean(fixture.timeTbd),
      // Jogo adiado ou sem resultado: a hora marcada já não quer dizer nada.
      headline: note
        ? "×"
        : fixture.timeTbd
          ? formatMatchDay(fixture.kickoff).replace(/^.*, /, "")
          : formatKickoffTime(fixture.kickoff),
      day: dayLine(fixture),
      isToday: isTodayInBrasilia(fixture.kickoff),
      note,
      finished,
      score: homeGoals !== null && awayGoals !== null ? [homeGoals, awayGoals] : null,
      shootout: fixture.shootout ?? null,
      agenda: fixture.status === "scheduled" && !note ? googleCalendarUrl(fixture, getSiteUrl()) : null,
    },
    // Encerrado sem lances nem estatísticas (a API não cobre todo jogo): basta o placar final.
    initial: state && (state.phase !== "fim" || state.events.length > 0 || state.stats) ? state : null,
    official,
    crowd,
    compare,
    votingOpen: getVotingFixture(fixtures)?.id === fixture.id,
  };

  return (
    <MatchHub
      {...props}
      title={[`${fixture.home.name} × ${fixture.away.name}`, competition.name, fixture.round].filter(Boolean).join(", ")}
      breadcrumbs={
        <Breadcrumbs
          items={[
            { label: "Início", href: "/" },
            { label: "Calendário", href: "/calendario" },
            { label: `${fixture.home.name} × ${fixture.away.name}` },
          ]}
        />
      }
      notice={<SampleDataNotice className="mb-10" />}
      below={
        <>
          <Suspense fallback={null}>
            <MatchCoverage fixture={fixture} fixtures={fixtures} />
          </Suspense>
          <MatchMeetings fixture={fixture} fixtures={fixtures} />
        </>
      }
      aside={<MatchAside fixture={fixture} fixtures={fixtures} />}
    />
  );
}
