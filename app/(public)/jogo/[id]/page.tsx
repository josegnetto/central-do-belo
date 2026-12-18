import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SampleDataNotice } from "@/components/football/Notices";
import { MatchHub, type MatchHubProps } from "@/components/football/live/MatchHub";
import type { PitchSpot } from "@/components/lineup/Pitch";
import {
  COMPETITIONS,
  IS_SAMPLE_DATA,
  formatKickoffTime,
  formatMatchDay,
  getFixtureById,
  getFixtures,
  getNextFixture,
  getVotingFixture,
  isBotafogo,
  isVotingOpen,
} from "@/lib/football";
import { FORMATIONS, aggregateVotes, type SquadPlayer } from "@/lib/football/lineup";
import { SAMPLE_OFFICIAL_XI } from "@/lib/football/sample";
import { getKnownPlayers, getSquad } from "@/lib/football/squad";
import { getFanVotes } from "@/lib/football/votes";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const fixture = await getFixtureById(Number(id));
  if (!fixture) return {};
  const title = `${fixture.home.name} × ${fixture.away.name}`;
  return {
    title,
    description: `${title}: placar, lance a lance, escalações e a escalação da torcida do Botafogo-PB.`,
    alternates: { canonical: `/jogo/${fixture.id}` },
    // Com dados de exemplo, a página não deve ir para o Google.
    robots: IS_SAMPLE_DATA ? { index: false, follow: true } : undefined,
  };
}

const pct = (share: number) => `${Math.round(share * 100)}%`;

function spotsFrom(
  slots: (typeof FORMATIONS)[string]["slots"],
  playerFor: (slotId: string) => SquadPlayer | undefined,
  note?: (slotId: string) => string | undefined,
): PitchSpot[] {
  return slots.map((slot) => {
    const player = playerFor(slot.id);
    return {
      slot,
      player: player ? { name: player.name, number: player.number } : null,
      note: player ? note?.(slot.id) : undefined,
    };
  });
}

export default async function JogoPage({ params }: PageProps) {
  const { id } = await params;
  const fixture = await getFixtureById(Number(id));
  if (!fixture) notFound();

  const fixtures = await getFixtures();
  const [known, squad, { votes }] = await Promise.all([getKnownPlayers(), getSquad(), getFanVotes(fixture.id)]);
  const byId = new Map(known.map((player) => [player.id, player]));
  const competition = COMPETITIONS[fixture.competition];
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

  // Escalação do técnico: só existe (por enquanto, de exemplo) para o próximo jogo.
  const isNext = !finished && getNextFixture(fixtures)?.id === fixture.id;
  const officialXI = isNext ? SAMPLE_OFFICIAL_XI : null;
  const official = officialXI
    ? {
        formation: officialXI.formation,
        spots: spotsFrom(FORMATIONS[officialXI.formation].slots, (slotId) => byId.get(officialXI.picks[slotId])),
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

  const voting = getVotingFixture(fixtures);
  const props: MatchHubProps = {
    fixture: {
      id: fixture.id,
      home: fixture.home,
      away: fixture.away,
      beloSide: isBotafogo(fixture.home) ? "home" : "away",
      competition: `${competition.shortName} · ${fixture.round}`,
    },
    details: {
      venue: `${fixture.venue}, ${fixture.city}`,
      kickoff: fixture.kickoff,
      when: `${formatMatchDay(fixture.kickoff)} · ${formatKickoffTime(fixture.kickoff)}`,
      time: formatKickoffTime(fixture.kickoff),
      status: fixture.status === "finished" ? "finished" : "scheduled",
      homeGoals: fixture.homeGoals,
      awayGoals: fixture.awayGoals,
    },
    official,
    crowd,
    compare,
    votingOpen: voting?.id === fixture.id && isVotingOpen(fixture),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      <Breadcrumbs
        items={[
          { label: "Início", href: "/" },
          { label: "Calendário", href: "/calendario" },
          { label: `${fixture.home.name} × ${fixture.away.name}` },
        ]}
      />
      <SectionTitle
        as="h1"
        period
        label={`${fixture.home.name} × ${fixture.away.name}`}
        description={`${competition.name}, ${fixture.round}`}
        className="mt-6"
      />

      <SampleDataNotice className="mt-8" />

      <div className="mt-8">
        <MatchHub {...props} />
      </div>
    </div>
  );
}
