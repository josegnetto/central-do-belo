"use client";

import Link from "@/components/ui/SiteLink";
import { ArrowRight, Shirt } from "lucide-react";
import type { FixtureView } from "@/components/football/calendar/types";
import { ResultSquare } from "@/components/football/FormStrip";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { useLiveState } from "@/components/football/live/demo";
import { LivePill, ScoreInline } from "@/components/football/live/parts";
import { TeamCrest } from "@/components/football/TeamCrest";
import type { Team } from "@/lib/football/types";
import { WholeWords } from "@/components/ui/WholeWords";
import { cn } from "@/lib/cn";

function Side({ team }: { team: Team }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 text-center">
      <TeamCrest team={team} size="lg" />
      <span className="text-balance font-display text-[0.8125rem] font-bold leading-tight text-ink transition-colors group-hover:text-accent">
        <WholeWords text={team.name} />
      </span>
    </span>
  );
}

/**
 * Um jogo em cartão estreito, para a coluna lateral (página do jogo, matéria).
 * Mostra a hora antes do apito, o placar ao vivo com a bola rolando e o
 * resultado depois; o botão leva ao que faz sentido em cada momento.
 * `children` troca o botão por outra coisa (na própria página da escalação).
 */
export function MatchTile({
  view,
  title,
  className,
  children,
}: {
  view: FixtureView;
  /** Sem ele: "Próximo jogo", "Hoje tem Belo" ou "Fim de jogo". */
  title?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { fixture, score } = view;
  const live = useLiveState(fixture, fixture.beloSide);
  const finished = !live && score !== null;
  const heading = title ?? (finished ? "Fim de jogo" : view.isToday ? "Hoje tem Belo" : "Próximo jogo");
  const page = `/jogo/${fixture.id}`;

  return (
    <section aria-label={heading} className={cn("stripes border border-line px-4 py-5", className)}>
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-ink">{live ? <LivePill state={live} /> : heading}</h2>
        {finished && view.result ? <ResultSquare result={view.result} /> : null}
        {live || finished ? null : (
          <KickoffStatus kickoff={fixture.kickoff} timeTbd={!view.time} className="text-sm font-semibold text-accent" />
        )}
      </div>

      <Link href={page} className="group mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2">
        <Side team={fixture.home} />
        <span className="pt-4 text-center">
          <span className="display-title block whitespace-nowrap text-3xl text-ink">
            {live ? (
              <ScoreInline score={live.score} />
            ) : score ? (
              <>
                {score[0]} <span className="font-normal opacity-70">×</span> {score[1]}
              </>
            ) : (
              (view.time ?? "×")
            )}
          </span>
          <span className="mt-1.5 block text-xs text-ink-soft">{view.shortDate}</span>
        </span>
        <Side team={fixture.away} />
        <span className="sr-only">Abrir a página do jogo</span>
      </Link>

      {finished && view.note ? <p className="mt-3 text-center text-xs text-ink-soft">{view.note}</p> : null}

      {children ?? (
        <Link href={live || finished ? page : "/escalacao"} className="btn btn-solid mt-5 w-full">
          {live ? (
            "Acompanhar o jogo"
          ) : finished ? (
            "Lances e estatísticas"
          ) : (
            <>
              <Shirt aria-hidden className="h-4 w-4" />
              Monte sua escalação
            </>
          )}
          <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
        </Link>
      )}
    </section>
  );
}
