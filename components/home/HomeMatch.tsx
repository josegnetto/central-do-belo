"use client";

import type { FixtureView } from "@/components/football/calendar/types";
import { Countdown } from "@/components/football/Countdown";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { useLiveState } from "@/components/football/live/demo";
import { EventMark, LivePill, ScoreInline, eventText } from "@/components/football/live/parts";
import { TeamCrest } from "@/components/football/TeamCrest";
import Link from "@/components/ui/SiteLink";
import { WholeWords } from "@/components/ui/WholeWords";
import { PHASE_LABEL, eventClock } from "@/lib/football/live";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

function Side({ team }: { team: Team }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-1.5 text-center lg:gap-2">
      <TeamCrest team={team} size="lg" className="max-lg:h-10 max-lg:w-10" />
      <span className="text-balance font-display text-[0.8125rem] font-bold leading-tight">
        <WholeWords text={team.name} />
      </span>
    </span>
  );
}

/**
 * O jogo da abertura da página inicial: o próximo, com a contagem para o apito;
 * vermelho no dia dele; com placar e último lance quando a bola rola.
 */
export function HomeMatch({ view }: { view: FixtureView }) {
  const { fixture, score, isToday, time } = view;
  const live = useLiveState(fixture, fixture.beloSide);
  const waiting = !live && score === null;
  const red = isToday || Boolean(live);
  const last = live?.events.at(-1);
  const quiet = red ? "text-white/85" : "text-ink-soft";

  return (
    <Link
      href={`/jogo/${fixture.id}`}
      className={cn(
        "group block border px-4 py-3 text-ink transition-colors duration-300",
        red ? "border-accent-deep bg-accent-deep text-white" : "stripes border-line hover:border-accent",
      )}
    >
      <span className="flex min-h-6 items-center justify-between gap-3">
        <span className="font-display text-sm font-bold">
          {live ? <LivePill state={live} tone="onRed" /> : isToday ? "Hoje tem Belo" : "Próximo jogo"}
        </span>
        {waiting ? (
          <KickoffStatus
            kickoff={fixture.kickoff}
            timeTbd={!time}
            className={cn("text-sm font-semibold", red ? "text-white" : "text-accent", time && "lg:hidden")}
          />
        ) : null}
        <span className={cn("text-xs max-lg:hidden", quiet)}>{fixture.competition}</span>
      </span>

      <span className="mt-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 lg:mt-3">
        <Side team={fixture.home} />
        <span className="pt-1 text-center lg:pt-2.5">
          <span className="display-title block whitespace-nowrap text-3xl">
            {live ? (
              <ScoreInline score={live.score} />
            ) : score ? (
              <>
                {score[0]} <span className="font-normal opacity-70">×</span> {score[1]}
              </>
            ) : (
              (time ?? "×")
            )}
          </span>
          <span className={cn("mt-1 block text-xs", quiet)}>{isToday ? "hoje" : view.shortDate}</span>
        </span>
        <Side team={fixture.away} />
      </span>

      <span
        className={cn(
          "mt-3 flex min-h-4 items-center justify-center gap-2 text-center text-xs",
          quiet,
          waiting && "max-lg:hidden",
        )}
      >
        {last ? (
          <>
            <EventMark type={last.type} />
            <span className="font-display font-bold tabular-nums">{eventClock(last)}</span>
            <span className="truncate">{eventText(last)}</span>
          </>
        ) : live ? (
          // Há campeonato em que a API só manda o placar, sem os lances.
          live.order < 12 ? "A bola acabou de rolar" : PHASE_LABEL[live.phase]
        ) : waiting && time ? (
          <Countdown kickoff={fixture.kickoff} className="text-ink" />
        ) : (
          view.note
        )}
      </span>
      <span className="sr-only">Abrir a página do jogo</span>
    </Link>
  );
}
