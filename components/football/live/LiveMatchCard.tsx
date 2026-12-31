"use client";

import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { CardTeam } from "@/components/football/CardTeam";
import { EventMark, LivePill, ScoreInline, eventText } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import type { LiveFixtureProps } from "@/components/football/live/types";
import { PHASE_LABEL, eventClock } from "@/lib/football/live";

/** O cartão "Próximo jogo" da home vira "Ao vivo": placar grande, último lance e atalho para a página do jogo. */
export function LiveMatchCard({ fixture }: { fixture: LiveFixtureProps }) {
  const live = useLiveState(fixture, fixture.beloSide);
  if (!live) return null;

  const last = live.events.at(-1);
  const href = `/jogo/${fixture.id}`;

  return (
    <article className="flex h-full flex-col border border-line border-t-2 border-t-accent bg-paper-muted/50 p-5">
      <div className="flex items-start justify-between gap-3">
        <LivePill state={live} />
        <p className="text-right text-xs text-muted">{fixture.competition}</p>
      </div>

      <div className="@container flex flex-1 flex-col justify-center py-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 @min-[215px]:gap-3">
          <CardTeam team={fixture.home} />
          <p className="display-title whitespace-nowrap text-3xl text-ink sm:text-4xl">
            <ScoreInline score={live.score} />
          </p>
          <CardTeam team={fixture.away} />
        </div>

        <p className="mt-4 flex min-h-5 items-center justify-center gap-2 text-center text-xs text-muted">
          {last ? (
            <>
              <EventMark type={last.type} />
              <span className="font-display font-bold tabular-nums text-ink-soft">{eventClock(last)}</span>
              <span className="truncate">{eventText(last)}</span>
            </>
          ) : (
            // Há campeonato em que a API só manda o placar, sem os lances.
            live.order < 12 ? "A bola acabou de rolar" : PHASE_LABEL[live.phase]
          )}
        </p>
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <Link
          href={href}
          className="kicker group inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap bg-accent-deep px-4 py-3 text-white transition-colors hover:bg-accent"
        >
          Acompanhar o jogo
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href={`${href}#escalacoes`}
          className="kicker inline-flex flex-auto items-center justify-center whitespace-nowrap border border-line px-4 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
        >
          Escalações
        </Link>
      </div>
    </article>
  );
}
