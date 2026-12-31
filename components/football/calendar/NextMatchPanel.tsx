"use client";

import Link from "@/components/ui/SiteLink";
import { ArrowRight, MapPin, Shirt } from "lucide-react";
import { AgendaLinks } from "@/components/football/calendar/AgendaLinks";
import type { FixtureView } from "@/components/football/calendar/types";
import { Countdown } from "@/components/football/Countdown";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { EventMark, LivePill, ScoreInline, eventText } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import { TeamCrest } from "@/components/football/TeamCrest";
import { eventClock } from "@/lib/football/live";
import type { Team } from "@/lib/football/types";

function Side({ team }: { team: Team }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-3 text-center md:gap-4">
      <TeamCrest team={team} size="xl" className="max-[359px]:h-16 max-[359px]:w-16" />
      <span className="text-balance font-display text-sm font-black leading-tight text-ink transition-colors group-hover:text-accent md:text-xl">
        {team.name}
      </span>
    </span>
  );
}

/**
 * O próximo jogo em tamanho de placar: a hora no lugar dos gols e, ao lado, a
 * contagem e o que dá para fazer até lá. Com a bola rolando, a hora vira o
 * placar andando e os botões passam a levar ao jogo.
 */
export function NextMatchPanel({ view, google }: { view: FixtureView; google: string }) {
  const { fixture } = view;
  const live = useLiveState(fixture, fixture.beloSide);
  const last = live?.events.at(-1);
  const page = `/jogo/${fixture.id}`;

  return (
    <section
      aria-labelledby="proximo-jogo"
      className="grid overflow-hidden border border-line lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="stripes flex flex-col px-4 py-5 md:px-8 md:py-7">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="proximo-jogo" className="font-display text-base font-bold text-ink">
            {live ? (
              <LivePill state={live} />
            ) : view.isToday ? (
              <span className="bg-accent-deep px-2.5 py-1.5 text-sm text-white">Dia de jogo</span>
            ) : (
              "Próximo jogo"
            )}
          </h2>
          <p className="text-sm text-ink-soft">{fixture.competition}</p>
        </div>

        <Link
          href={page}
          className="group my-auto grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 py-7 md:gap-8 md:py-9"
        >
          <Side team={fixture.home} />
          <span className="flex flex-col items-center pt-4 text-center md:pt-5">
            {live ? (
              <span className="display-title whitespace-nowrap text-5xl text-ink md:text-7xl">
                <ScoreInline score={live.score} />
              </span>
            ) : (
              <>
                <span className="display-title whitespace-nowrap text-4xl text-ink md:text-7xl">
                  {view.time ?? view.shortDate.replace(/^.*, /, "")}
                </span>
                <span className="mt-2 text-sm text-ink-soft">{view.time ? view.shortDate : "horário a definir"}</span>
              </>
            )}
          </span>
          <Side team={fixture.away} />
          <span className="sr-only">Abrir a página do jogo</span>
        </Link>

        {live && last ? (
          <p className="flex items-center justify-center gap-2 text-sm text-ink-soft">
            <EventMark type={last.type} />
            <span className="font-display font-bold tabular-nums">{eventClock(last)}</span>
            <span className="truncate">{eventText(last)}</span>
          </p>
        ) : null}
      </div>

      <div className="flex flex-col justify-center gap-5 border-t border-line bg-paper-muted p-5 lg:border-l lg:border-t-0 lg:p-7">
        <div>
          <p className="font-display text-lg font-bold leading-snug text-ink first-letter:uppercase">{view.date}</p>
          {view.venue ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-soft">
              <MapPin aria-hidden className="h-4 w-4 shrink-0 text-accent" />
              {view.venue}
            </p>
          ) : null}
        </div>

        {live ? null : view.time ? (
          <Countdown kickoff={fixture.kickoff} />
        ) : (
          <KickoffStatus kickoff={fixture.kickoff} timeTbd className="font-display text-xl font-black text-ink" />
        )}

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {live ? (
            <Link href={page} className="btn btn-solid">
              Acompanhar o jogo
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
          ) : (
            <Link href="/escalacao" className="btn btn-solid self-start">
              <Shirt aria-hidden className="h-4 w-4" />
              Monte sua escalação
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
          )}
          {live ? (
            <Link href={`${page}#escalacoes`} className="btn btn-line">
              Escalações
            </Link>
          ) : (
            <AgendaLinks id={fixture.id} google={google} />
          )}
        </div>
      </div>
    </section>
  );
}

/** O lugar do próximo jogo enquanto nenhum está marcado (entre uma temporada e outra). */
export function NoNextMatch() {
  return (
    <section aria-labelledby="proximo-jogo" className="stripes border border-line px-5 py-8 md:px-8 md:py-10">
      <h2 id="proximo-jogo" className="font-display text-base font-bold text-ink">
        Próximo jogo
      </h2>
      <p className="display-title mt-4 text-4xl text-ink md:text-6xl">A definir</p>
      <p className="mt-3 max-w-md text-sm text-ink-soft">
        Assim que a próxima partida do Belo for marcada, ela aparece aqui.
      </p>
    </section>
  );
}
