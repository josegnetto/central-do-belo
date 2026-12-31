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
        area === "casa" ? "[grid-area:casa] @2xl:flex-row-reverse @2xl:text-right" : "[grid-area:fora]",
      )}
    >
      <TeamCrest team={team} size="sm" />
      <span className="min-w-0 truncate font-display text-[0.95rem] font-bold text-ink">{team.name}</span>
    </span>
  );
}

/**
 * Um jogo da lista. A linha inteira leva à página dele. Em lista estreita
 * (celular, coluna lateral) cada time fica numa linha, com os gols à direita,
 * como nos apps de resultado; em lista larga, o confronto vai numa linha só, com
 * o placar no meio. Quem decide é a largura da própria lista, não a da tela.
 */
export function FixtureRow({
  view,
  live = null,
  month = false,
}: {
  view: FixtureView;
  live?: LiveState | null;
  /** Embaixo do dia, o mês no lugar do dia da semana: para lista que mistura meses. */
  month?: boolean;
}) {
  const { fixture, result, note } = view;
  const score = live?.score ?? view.score;

  return (
    <li className="@container border-t border-line">
      <Link
        href={`/jogo/${fixture.id}`}
        className={cn(
          "row-link grid items-center gap-x-3.5 gap-y-1.5 px-3 py-4 @2xl:gap-x-4 @2xl:px-4",
          "grid-cols-[2.25rem_minmax(0,1fr)_auto_1.5rem] [grid-template-areas:'dia_casa_placar_marca'_'dia_fora_placar_marca'_'dia_info_info_info']",
          "@2xl:grid-cols-[2.5rem_minmax(0,1fr)_4.75rem_minmax(0,1fr)_7rem_1.5rem] @4xl:grid-cols-[2.5rem_minmax(0,1fr)_4.75rem_minmax(0,1fr)_9rem_1.5rem] @2xl:[grid-template-areas:'dia_casa_placar_fora_info_marca']",
        )}
      >
        <span className="flex flex-col items-center self-start pt-0.5 [grid-area:dia] @2xl:self-center @2xl:pt-0">
          <span className="display-title text-2xl leading-none text-ink">{view.day}</span>
          <span className="mt-1 text-xs leading-none text-muted">{month ? view.month.slice(0, 3) : view.weekday}</span>
        </span>

        <Side team={fixture.home} area="casa" />

        {score ? (
          <span className="display-title flex flex-col gap-1.5 text-xl text-ink tabular-nums [grid-area:placar] @2xl:flex-row @2xl:items-center @2xl:justify-center @2xl:gap-2 @2xl:text-2xl">
            <span className="flex h-7 items-center justify-end">{score[0]}</span>
            <span className="text-muted @max-2xl:sr-only">×</span>
            <span className="flex h-7 items-center justify-end">{score[1]}</span>
          </span>
        ) : (
          <span className="display-title text-lg text-ink [grid-area:placar] @2xl:text-center">{view.time ?? "×"}</span>
        )}

        <Side team={fixture.away} area="fora" />

        <span className="flex min-w-0 flex-wrap gap-x-1.5 text-xs leading-relaxed text-muted [grid-area:info] @2xl:flex-col @2xl:text-right">
          {live ? <LivePill state={live} className="text-ink @2xl:self-end" /> : null}
          <span className="text-ink-soft">{view.competition}</span>
          {view.round ? (
            <span>
              <span aria-hidden className="@2xl:hidden">
                ·{" "}
              </span>
              {view.round}
            </span>
          ) : null}
          {note ? (
            <span>
              <span aria-hidden className="@2xl:hidden">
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
export function UpcomingRow({ view, month }: { view: FixtureView; month?: boolean }) {
  return <FixtureRow view={view} month={month} live={useLiveState(view.fixture, view.fixture.beloSide)} />;
}
