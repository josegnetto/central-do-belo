"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeftRight, ArrowUp } from "lucide-react";
import { SoccerBall } from "@/components/icons/SoccerBall";
import { CardIcon } from "@/components/football/live/CardIcon";
import { WholeWords } from "@/components/football/live/MatchHero";
import type { LiveFixtureProps } from "@/components/football/live/types";
import { Segmented } from "@/components/ui/Segmented";
import {
  eventClock,
  eventOrder,
  hadExtraTime,
  type EventType,
  type LiveState,
  type MatchEvent,
  type Side,
} from "@/lib/football/live";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

/** Placar logo depois de cada gol, para o "2 – 1" do lance a lance. */
function runningScores(events: MatchEvent[]): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>();
  let home = 0;
  let away = 0;
  for (const event of events) {
    if (event.type !== "gol") continue;
    if (event.side === "home") home += 1;
    else away += 1;
    out.set(event.id, [home, away]);
  }
  return out;
}

/** Os gols listados fecham com o placar? Se falta algum, o placar parcial sairia errado. */
function goalsAddUp({ events, score }: LiveState): boolean {
  const [home, away] = [...runningScores(events).values()].at(-1) ?? [0, 0];
  return home === score[0] && away === score[1];
}

type TimelineItem =
  | { kind: "event"; order: number; event: MatchEvent }
  | { kind: "marker"; order: number; label: string; score?: [number, number] };

/** Os marcos do jogo ("Bola rolando", "Intervalo 1 – 0", "Fim de jogo 2 – 1"). */
function markersOf(live: LiveState): TimelineItem[] {
  const complete = goalsAddUp(live);
  const scoreAt = (minute: number): [number, number] | undefined => {
    if (!complete) return undefined;
    const goals = live.events.filter((e) => e.type === "gol" && e.minute <= minute);
    return [goals.filter((e) => e.side === "home").length, goals.filter((e) => e.side === "away").length];
  };
  const items: TimelineItem[] = [{ kind: "marker", order: 0, label: "Bola rolando" }];
  if (live.order >= 45.5) items.push({ kind: "marker", order: 45.5, label: "Intervalo", score: scoreAt(45.5) });
  if (live.order >= 46) items.push({ kind: "marker", order: 45.6, label: "Começa o 2º tempo" });
  if (hadExtraTime(live)) items.push({ kind: "marker", order: 90.5, label: "Prorrogação", score: scoreAt(90) });
  if (live.shootout) items.push({ kind: "marker", order: 998, label: "Pênaltis", score: live.shootout });
  if (live.phase === "fim") items.push({ kind: "marker", order: 999, label: "Fim de jogo", score: live.score });
  return items;
}

function EventCard({
  event,
  team,
  isBelo,
  score,
  alignEnd,
}: {
  event: MatchEvent;
  team: Team;
  isBelo: boolean;
  score?: [number, number];
  alignEnd: boolean;
}) {
  const head = cn("flex items-center gap-2 text-xs font-semibold text-muted", alignEnd && "md:flex-row-reverse");

  if (event.type === "gol") {
    return (
      <div
        className={cn(
          "w-full max-w-sm border p-4",
          isBelo ? "border-accent/60 bg-accent-deep/15" : "border-line bg-paper-muted/60",
          alignEnd && "md:text-right",
        )}
      >
        <div className={cn("flex items-center justify-between gap-3", alignEnd && "md:flex-row-reverse")}>
          <p className={cn(head, "text-ink-soft")}>
            <SoccerBall className="h-4 w-4" />
            <span>
              Gol · <WholeWords text={team.name} />
            </span>
          </p>
          {score ? (
            <span className="shrink-0 whitespace-nowrap font-condensed text-2xl leading-none text-ink tabular-nums">
              {score[0]} – {score[1]}
            </span>
          ) : null}
        </div>
        {event.player ? (
          <p className="mt-2 font-condensed text-3xl uppercase leading-none text-ink md:text-4xl">{event.player}</p>
        ) : null}
        {event.note ? (
          <p className="mt-1.5 text-sm text-muted">{event.note === "contra" ? "Gol contra" : "De pênalti"}</p>
        ) : event.assist ? (
          <p className="mt-1.5 text-sm text-muted">Assistência de {event.assist}</p>
        ) : null}
      </div>
    );
  }

  if (event.type === "substituicao") {
    return (
      <div className={cn("w-full max-w-sm border border-line bg-paper-muted/40 p-4", alignEnd && "md:text-right")}>
        <p className={head}>
          <ArrowLeftRight aria-hidden className="h-3.5 w-3.5" />
          <span>
            Substituição · <WholeWords text={team.name} />
          </span>
        </p>
        {event.player ? (
          <p className={cn("mt-2 flex items-center gap-1.5 text-sm font-semibold text-ink", alignEnd && "md:flex-row-reverse")}>
            <ArrowUp aria-label="Entra" className="h-4 w-4 text-accent" />
            {event.player}
          </p>
        ) : null}
        {event.playerOut ? (
          <p className={cn("mt-1 flex items-center gap-1.5 text-sm text-muted", alignEnd && "md:flex-row-reverse")}>
            <ArrowDown aria-label="Sai" className="h-4 w-4" />
            {event.playerOut}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-sm border border-line bg-paper-muted/40 p-4", alignEnd && "md:text-right")}>
      <p className={head}>
        <CardIcon type={event.type} />
        <span>
          {event.type === "amarelo" ? "Cartão amarelo" : "Cartão vermelho"} · <WholeWords text={team.name} />
        </span>
      </p>
      {event.player ? <p className="mt-2 text-base font-semibold text-ink">{event.player}</p> : null}
    </div>
  );
}

type View = "tudo" | "gols" | "cartoes" | "trocas";

const VIEWS: { id: View; label: string; types: EventType[] }[] = [
  { id: "gols", label: "Gols", types: ["gol"] },
  { id: "cartoes", label: "Cartões", types: ["amarelo", "vermelho"] },
  { id: "trocas", label: "Trocas", types: ["substituicao"] },
];

/**
 * Lance a lance, do mais recente para o mais antigo: o mandante à esquerda e o
 * visitante à direita da linha do tempo (no celular, todos à direita dela). Jogo
 * com muita troca fica comprido: o filtro deixa só os gols ou só os cartões.
 */
export function MatchTimeline({ live, fixture }: { live: LiveState; fixture: LiveFixtureProps }) {
  const [view, setView] = useState<View>("tudo");
  const count = (types: EventType[]) => live.events.filter((event) => types.includes(event.type)).length;
  const kinds = VIEWS.filter(({ types }) => count(types) > 0);
  const types = kinds.find(({ id }) => id === view)?.types;

  const events: TimelineItem[] = live.events
    .filter((event) => !types || types.includes(event.type))
    .map((event) => ({ kind: "event", order: eventOrder(event), event }));
  const items = (types ? events : [...events, ...markersOf(live)]).sort((a, b) => b.order - a.order);
  const scores = goalsAddUp(live) ? runningScores(live.events) : null;
  const teamOf = (side: Side) => (side === "home" ? fixture.home : fixture.away);

  return (
    <div>
      {kinds.length > 1 ? (
        <Segmented
          label="Filtrar lances"
          options={[
            { value: "tudo" as View, label: "Tudo" },
            ...kinds.map(({ id, label, types: only }) => ({
              value: id,
              label: (
                <>
                  {label} <span className="font-normal opacity-75">{count(only)}</span>
                </>
              ),
            })),
          ]}
          value={types ? view : "tudo"}
          onChange={setView}
          className="no-scrollbar -mx-4 mb-6 gap-2 overflow-x-auto px-4 md:mx-0 md:justify-center md:px-0"
        />
      ) : null}

      <ol key={view} className="swap-in relative">
        {/* Linha central (à esquerda no celular) */}
        <span aria-hidden className="absolute bottom-0 left-[1.375rem] top-0 w-px bg-line md:left-1/2" />
        {items.map((item) => {
          if (item.kind === "marker") {
            return (
              <li key={`m-${item.label}`} className="relative flex py-5 pl-14 md:justify-center md:pl-0">
                <span className="relative z-[1] inline-flex items-center gap-2 border border-line bg-paper px-3 py-1 font-condensed text-lg uppercase text-ink-soft">
                  {item.label}
                  {item.score ? (
                    <span className="text-ink tabular-nums">
                      {item.score[0]} – {item.score[1]}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          }

          const { event } = item;
          const isBelo = event.side === fixture.beloSide;
          const isHome = event.side === "home";
          const isGoal = event.type === "gol";
          return (
            <li
              key={event.id}
              className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-3 py-3 md:grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)] md:gap-6"
            >
              <span
                className={cn(
                  "relative z-[1] flex h-11 w-11 items-center justify-center rounded-full border font-condensed leading-none tabular-nums md:col-start-2 md:row-start-1 md:h-14 md:w-14 md:justify-self-center",
                  // "45+2'" tem duas letras a mais que "45'": menor, para respirar dentro do círculo.
                  event.extra ? "text-sm md:text-lg" : "text-xl md:text-2xl",
                  isGoal && isBelo
                    ? "border-accent-deep bg-accent-deep text-white"
                    : isGoal
                      ? "border-white bg-white text-black"
                      : "border-line bg-paper text-ink-soft",
                )}
              >
                {eventClock(event)}
              </span>
              <div
                className={cn(
                  "flex min-w-0",
                  isHome ? "md:col-start-1 md:row-start-1 md:justify-end" : "md:col-start-3 md:row-start-1",
                )}
              >
                <EventCard
                  event={event}
                  team={teamOf(event.side)}
                  isBelo={isBelo}
                  score={scores?.get(event.id)}
                  alignEnd={isHome}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
