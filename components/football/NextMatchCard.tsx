"use client";

import Link from "@/components/ui/SiteLink";
import { ArrowRight, Shirt } from "lucide-react";
import type { FixtureView } from "@/components/football/calendar/types";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { useLiveState } from "@/components/football/live/demo";
import { LivePill, ScoreInline } from "@/components/football/live/parts";
import { TeamCrest } from "@/components/football/TeamCrest";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

function Side({ team }: { team: Team }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 text-center">
      <TeamCrest team={team} size="lg" />
      <span className="text-balance font-display text-sm font-bold leading-tight text-ink transition-colors group-hover:text-accent">
        {team.name}
      </span>
    </span>
  );
}

/**
 * O próximo jogo em cartão estreito, para a coluna lateral (página do jogo,
 * matéria). Com a bola rolando, a hora vira o placar e o botão leva ao jogo.
 * `children` troca o botão por outra coisa (na própria página da escalação).
 */
export function NextMatchCard({
  view,
  className,
  children,
}: {
  view: FixtureView;
  className?: string;
  children?: React.ReactNode;
}) {
  const { fixture } = view;
  const live = useLiveState(fixture, fixture.beloSide);
  const page = `/jogo/${fixture.id}`;

  return (
    <section aria-label="Próximo jogo" className={cn("stripes border border-line p-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-ink">
          {live ? <LivePill state={live} /> : view.isToday ? "Hoje tem Belo" : "Próximo jogo"}
        </h2>
        {live ? null : (
          <KickoffStatus kickoff={fixture.kickoff} timeTbd={!view.time} className="text-sm font-semibold text-accent" />
        )}
      </div>

      <Link href={page} className="group mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3">
        <Side team={fixture.home} />
        <span className="pt-4 text-center">
          <span className="display-title block whitespace-nowrap text-3xl text-ink">
            {live ? <ScoreInline score={live.score} /> : (view.time ?? "×")}
          </span>
          <span className="mt-1.5 block text-xs text-ink-soft">{view.shortDate}</span>
        </span>
        <Side team={fixture.away} />
        <span className="sr-only">Abrir a página do jogo</span>
      </Link>

      {children ?? (
        <Link href={live ? page : "/escalacao"} className="btn btn-solid mt-5 w-full">
          {live ? (
            "Acompanhar o jogo"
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
