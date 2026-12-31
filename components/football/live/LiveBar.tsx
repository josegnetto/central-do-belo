"use client";

import Link from "@/components/ui/SiteLink";
import { CalendarDays, ChevronRight, ListOrdered } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { EventMark, LivePill, ScoreInline, eventText } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import type { LiveFixtureProps } from "@/components/football/live/types";
import { PHASE_LABEL, eventClock } from "@/lib/football/live";

/**
 * A faixa do topo durante o jogo: vermelha, com "AO VIVO", o minuto e o placar
 * andando. No celular o confronto inteiro é um toque que abre a página do jogo;
 * do tablet para cima aparece o botão "Acompanhar".
 */
export function LiveBar({ fixture }: { fixture: LiveFixtureProps }) {
  const live = useLiveState(fixture, fixture.beloSide);
  if (!live) return null;

  const last = live.events.at(-1);
  const href = `/jogo/${fixture.id}`;
  const name = (team: LiveFixtureProps["home"]) => (
    <>
      <span className="sm:hidden md:inline lg:hidden">{team.short}</span>
      <span className="hidden sm:inline md:hidden lg:inline">{team.name}</span>
    </>
  );

  return (
    <section aria-label="Jogo ao vivo" className="relative border-b border-accent-deep bg-accent-deep text-white">
      <div className="mx-auto flex h-11 max-w-6xl items-center gap-3 px-4 text-sm md:px-6">
        <LivePill state={live} tone="onRed" />

        <Link
          href={href}
          className="flex min-w-0 shrink-0 items-center gap-2 font-display font-bold before:absolute before:inset-0 before:content-[''] md:before:content-none sm:shrink"
        >
          {/* Em telas de 320px os escudos não cabem ao lado do placar. */}
          <span className="contents max-[359px]:hidden">
            <TeamCrest team={fixture.home} size="xs" />
          </span>
          <span className="truncate">{name(fixture.home)}</span>
          <ScoreInline score={live.score} className="px-1 text-base font-black" />
          <span className="truncate">{name(fixture.away)}</span>
          <span className="contents max-[359px]:hidden">
            <TeamCrest team={fixture.away} size="xs" />
          </span>
          <span className="sr-only">
            , {PHASE_LABEL[live.phase]}{live.clock ? `, ${live.clock}` : ""}. Acompanhar o jogo
          </span>
        </Link>

        {last ? (
          <span className="hidden min-w-0 items-center gap-2 text-white/85 2xl:flex">
            <EventMark type={last.type} />
            <span className="font-display font-bold tabular-nums">{eventClock(last)}</span>
            <span className="truncate">{eventText(last)}</span>
          </span>
        ) : null}

        <nav aria-label="Jogo e tabela" className="ml-auto hidden items-center gap-1 md:flex">
          <Link
            href={href}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-sm bg-white px-2.5 py-1.5 font-display text-xs font-bold text-accent-deep transition-colors hover:bg-white/90"
          >
            Acompanhar
            <ChevronRight aria-hidden className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/calendario"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1.5 font-display text-xs font-bold transition-colors hover:bg-white/15 xl:flex"
          >
            <CalendarDays aria-hidden className="h-3.5 w-3.5" />
            Calendário
          </Link>
          <Link
            href="/tabela"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1.5 font-display text-xs font-bold transition-colors hover:bg-white/15 xl:flex"
          >
            <ListOrdered aria-hidden className="h-3.5 w-3.5" />
            Tabela
          </Link>
        </nav>

        <ChevronRight aria-hidden className="ml-auto h-4 w-4 shrink-0 md:hidden" />
      </div>
    </section>
  );
}
