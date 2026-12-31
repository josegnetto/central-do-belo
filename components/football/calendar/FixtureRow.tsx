"use client";

import Link from "@/components/ui/SiteLink";
import { ChevronRight } from "lucide-react";
import type { FixtureView } from "@/components/football/calendar/types";
import { ResultSquare } from "@/components/football/FormStrip";
import { LivePill } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import { RESULT_LABEL } from "@/components/football/result-style";
import { TeamCrest } from "@/components/football/TeamCrest";
import type { LiveState } from "@/lib/football/live";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

function Side({ team, area }: { team: Team; area: "casa" | "fora" }) {
  return (
    <span
      className={cn(
        "flex h-7 min-w-0 items-center gap-2.5",
        area === "casa" ? "[grid-area:casa] md:flex-row-reverse md:text-right" : "[grid-area:fora]",
      )}
    >
      <TeamCrest team={team} size="sm" />
      <span className="min-w-0 truncate font-display text-[0.95rem] font-bold text-ink">{team.name}</span>
    </span>
  );
}

/**
 * Um jogo da lista. A linha inteira leva à página dele. No celular cada time
 * fica numa linha, com os gols à direita, como nos apps de resultado; do tablet
 * para cima, o confronto vai numa linha só, com o placar no meio.
 */
export function FixtureRow({ view, live = null }: { view: FixtureView; live?: LiveState | null }) {
  const { fixture, result, note } = view;
  const score = live?.score ?? view.score;

  return (
    <li className="border-t border-line">
      <Link
        href={`/jogo/${fixture.id}`}
        className={cn(
          "row-link grid items-center gap-x-3.5 gap-y-1.5 px-3 py-4 md:gap-x-5 md:px-4",
          "grid-cols-[2.25rem_minmax(0,1fr)_auto_1.5rem] [grid-template-areas:'dia_casa_placar_marca'_'dia_fora_placar_marca'_'dia_info_info_info']",
          "md:grid-cols-[2.5rem_minmax(0,1fr)_4.75rem_minmax(0,1fr)_8.5rem_1.5rem] md:[grid-template-areas:'dia_casa_placar_fora_info_marca']",
        )}
      >
        <span className="flex flex-col items-center self-start pt-0.5 [grid-area:dia] md:self-center md:pt-0">
          <span className="display-title text-2xl leading-none text-ink">{view.day}</span>
          <span className="mt-1 text-xs leading-none text-muted">{view.weekday}</span>
        </span>

        <Side team={fixture.home} area="casa" />

        {score ? (
          <span className="display-title flex flex-col gap-1.5 text-xl text-ink tabular-nums [grid-area:placar] md:flex-row md:items-center md:justify-center md:gap-2 md:text-2xl">
            <span className="flex h-7 items-center justify-end">{score[0]}</span>
            <span className="text-muted max-md:sr-only">×</span>
            <span className="flex h-7 items-center justify-end">{score[1]}</span>
          </span>
        ) : (
          <span className="display-title text-lg text-ink [grid-area:placar] md:text-center">{view.time ?? "×"}</span>
        )}

        <Side team={fixture.away} area="fora" />

        <span className="flex min-w-0 flex-wrap gap-x-1.5 text-xs leading-relaxed text-muted [grid-area:info] md:flex-col md:text-right">
          {live ? <LivePill state={live} className="text-ink md:self-end" /> : null}
          <span className="text-ink-soft">{view.competition}</span>
          {view.round ? (
            <span>
              <span aria-hidden className="md:hidden">
                ·{" "}
              </span>
              {view.round}
            </span>
          ) : null}
          {note ? (
            <span>
              <span aria-hidden className="md:hidden">
                ·{" "}
              </span>
              {note}
            </span>
          ) : null}
        </span>

        <span className="flex justify-end [grid-area:marca]">
          {result && !live ? (
            <>
              <ResultSquare result={result} className="h-6 w-6 text-xs" />
              <span className="sr-only">{RESULT_LABEL[result]} do Belo</span>
            </>
          ) : (
            <ChevronRight aria-hidden className="h-4 w-4 text-muted" />
          )}
        </span>
      </Link>
    </li>
  );
}

/** A linha de um jogo que ainda vem: com a bola rolando, mostra o placar andando. */
export function UpcomingRow({ view }: { view: FixtureView }) {
  return <FixtureRow view={view} live={useLiveState(view.fixture, view.fixture.beloSide)} />;
}
