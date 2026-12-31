"use client";

import Link from "@/components/ui/SiteLink";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowDown, ArrowLeftRight, ArrowRight, ArrowUp, Shirt } from "lucide-react";
import { Pitch, type PitchSpot } from "@/components/lineup/Pitch";
import { TeamCrest } from "@/components/football/TeamCrest";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { SoccerBall } from "@/components/icons/SoccerBall";
import { useLiveState } from "@/components/football/live/demo";
import { condensed } from "@/components/football/live/fonts";
import type { LiveFixtureProps } from "@/components/football/live/types";
import {
  PHASE_LABEL,
  eventClock,
  eventOrder,
  isRunning,
  type LiveState,
  type LiveStats,
  type MatchEvent,
  type Side,
} from "@/lib/football/live";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

export interface MatchHubProps {
  fixture: LiveFixtureProps;
  details: {
    venue: string;
    kickoff: string;
    timeTbd: boolean;
    /** No lugar do placar, antes do jogo: "19h30", ou "16/01" enquanto o horário não sai. */
    headline: string;
    /** "sex, 18/12 · 19h30" */
    when: string;
    isToday: boolean;
    /** "Adiado", "Cancelado"...: o jogo saiu do curso normal. */
    note: string | null;
    finished: boolean;
    score: [number, number] | null;
    shootout: [number, number] | null;
  };
  /** O jogo no momento em que a página foi montada: o placar de agora ou o final, com os lances. */
  initial: LiveState | null;
  /** Escalação do técnico: aparece com o jogo rolando. */
  official: { formation: string; spots: PitchSpot[] } | null;
  /** Escalação da torcida, sempre que há votos. */
  crowd: { formation: string; spots: PitchSpot[]; total: number } | null;
  compare: { same: number; officialOnly: string[]; crowdOnly: string[] } | null;
  votingOpen: boolean;
}

/* --------------------------------- Apoio ---------------------------------- */

/** Cor do time em rgba, para o brilho de cada lado do placar. O Belo usa o vermelho do site. */
function tintOf(team: Team, isBelo: boolean, alpha: number): string {
  if (isBelo) return `rgba(192, 35, 27, ${alpha})`;
  const n = parseInt(team.color.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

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

function CardIcon({ type, className }: { type: "amarelo" | "vermelho"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block h-4 w-3 shrink-0 rounded-[2px]",
        type === "amarelo" ? "bg-amber-400" : "bg-red-600 ring-1 ring-white/30",
        className,
      )}
    />
  );
}

/* ---------------------------- Placar (cabeçalho) --------------------------- */

function StatusChip({ props, live }: { props: MatchHubProps; live: LiveState | null }) {
  if (live && isRunning(live)) {
    return (
      <span className="inline-flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 bg-accent-deep px-2.5 py-1 font-display text-xs font-bold uppercase tracking-[0.1em] text-white">
          <span aria-hidden className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
          </span>
          Ao vivo
        </span>
        {live.clock ? (
          <span className="font-condensed text-3xl leading-none text-ink tabular-nums">{live.clock}</span>
        ) : null}
      </span>
    );
  }
  const { kickoff, timeTbd, note, finished } = props.details;
  const label = live ? PHASE_LABEL[live.phase] : (note ?? (finished ? PHASE_LABEL.fim : null));
  if (label) {
    return (
      <span className="border border-white/25 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-[0.1em] text-ink">
        {label}
      </span>
    );
  }
  return (
    <KickoffStatus
      kickoff={kickoff}
      timeTbd={timeTbd}
      className="font-display text-xs font-bold uppercase tracking-[0.1em] text-accent"
    />
  );
}

/**
 * Cada palavra inteira numa linha: "Botafogo-PB" não pode quebrar no hífen. O
 * espaço fica fora do trecho sem quebra, senão "Nacional de Patos" não quebraria
 * em lugar nenhum e passaria por cima do placar.
 */
function WholeWords({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className="whitespace-nowrap">{word}</span>
    </Fragment>
  ));
}

function TeamHero({ team, scorers, side }: { team: Team; scorers: MatchEvent[]; side: Side }) {
  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <TeamCrest team={team} size="xl" />
      <span className="mt-3 font-condensed text-xl uppercase leading-none text-ink min-[360px]:text-2xl sm:text-4xl md:mt-4 md:text-5xl lg:text-6xl">
        <WholeWords text={team.name} />
      </span>
      {scorers.length > 0 ? (
        <ul className={cn("mt-3 w-full space-y-1 text-xs text-ink-soft md:text-sm", side === "home" ? "md:text-right" : "md:text-left")}>
          {scorers.map((event) => (
            <li key={event.id} className="flex min-w-0 items-center justify-center gap-1.5">
              <SoccerBall className="h-3 w-3 shrink-0" />
              {/* No celular só o sobrenome, para caber ao lado do escudo. */}
              <span className="truncate sm:hidden">{event.player.split(" ").at(-1)}</span>
              <span className="hidden truncate sm:inline">{event.player}</span>
              <span className="tabular-nums text-muted">{eventClock(event)}</span>
              {event.note ? <span className="hidden text-muted sm:inline">({event.note})</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function BigScore({ score }: { score: [number, number] }) {
  return (
    <p
      key={`${score[0]}-${score[1]}`}
      className="live-score-pop flex items-center whitespace-nowrap font-condensed text-[5.5rem] leading-[0.82] text-ink tabular-nums sm:text-[7rem] md:text-[10rem]"
    >
      <span>{score[0]}</span>
      {/* Fio fino no lugar do traço: na fonte condensada o "–" vira um bloco pesado. */}
      <span aria-hidden className="mx-3 h-[0.045em] w-[0.22em] -translate-y-[0.04em] rounded-full bg-white/30 md:mx-5" />
      <span className="sr-only"> a </span>
      <span>{score[1]}</span>
    </p>
  );
}

/** O jogo foi para a prorrogação? (Por aqui, quase sempre o empate vai direto para os pênaltis.) */
const hadExtraTime = (live: LiveState) => live.phase === "prorrogacao" || live.events.some((e) => e.minute > 90);

/**
 * Faixa da partida, do 0' ao 90' (ou aos 120', com prorrogação): a parte já
 * jogada em vermelho e os lances no minuto em que aconteceram (o mandante em
 * cima, o visitante embaixo).
 */
function MatchStrip({ live, fixture }: { live: LiveState; fixture: LiveFixtureProps }) {
  const marked = hadExtraTime(live) ? [45, 90, 120] : [45, 90];
  const span = marked.at(-1)! + 5;
  const x = (minute: number) => Math.min(100, (minute / span) * 100);
  const progress = live.phase === "fim" ? 100 : x(live.order);
  const marks = live.events.filter((e) => e.type !== "substituicao");

  return (
    <div className="mt-10 md:mt-12" aria-hidden>
      <div className="relative h-20">
        <span className="absolute left-0 top-1 font-display text-[0.65rem] font-bold uppercase tracking-[0.1em] text-muted">
          {fixture.home.short}
        </span>
        <span className="absolute bottom-1 left-0 font-display text-[0.65rem] font-bold uppercase tracking-[0.1em] text-muted">
          {fixture.away.short}
        </span>

        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/10" />
        <div
          className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-accent transition-[width] duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
        {/* Intervalo */}
        <span className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-white/30" style={{ left: `${x(45)}%` }} />
        {/* Onde o jogo está agora */}
        {isRunning(live) ? (
          <span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(232,53,43,0.35)] transition-[left] duration-700 ease-out"
            style={{ left: `${progress}%` }}
          />
        ) : null}

        {marks.map((event) => (
          <span
            key={event.id}
            className={cn(
              "absolute flex -translate-x-1/2 flex-col items-center",
              event.side === "home" ? "bottom-1/2 mb-2.5" : "top-1/2 mt-2.5",
            )}
            style={{ left: `${x(event.minute)}%` }}
          >
            {event.type === "gol" ? (
              <SoccerBall className="h-5 w-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
            ) : (
              <CardIcon type={event.type as "amarelo" | "vermelho"} className="h-3.5 w-2.5" />
            )}
          </span>
        ))}
      </div>
      <div className="relative mt-1 h-4 font-condensed text-sm tracking-[0.12em] text-muted">
        <span className="absolute left-0">0&apos;</span>
        {marked.map((minute) => (
          <span key={minute} className="absolute -translate-x-1/2" style={{ left: `${x(minute)}%` }}>
            {minute}&apos;
          </span>
        ))}
      </div>
    </div>
  );
}

function Hero({
  props,
  live,
  breadcrumbs,
  heroRef,
}: {
  props: MatchHubProps;
  live: LiveState | null;
  breadcrumbs: React.ReactNode;
  heroRef: React.RefObject<HTMLElement | null>;
}) {
  const { fixture, details } = props;
  const score = live?.score ?? details.score;
  const shootout = live?.shootout ?? details.shootout;
  const over = live ? live.phase === "fim" : details.finished;
  const goalsOf = (side: Side) => (live ? live.events.filter((e) => e.type === "gol" && e.side === side) : []);
  const homeIsBelo = fixture.beloSide === "home";

  return (
    <section
      ref={heroRef}
      aria-label="Placar"
      className="grain relative overflow-hidden border-b border-line bg-[#0b0b0b]"
      style={{
        backgroundImage: [
          `radial-gradient(60% 90% at 0% 0%, ${tintOf(fixture.home, homeIsBelo, 0.32)}, transparent 70%)`,
          `radial-gradient(60% 90% at 100% 0%, ${tintOf(fixture.away, !homeIsBelo, 0.32)}, transparent 70%)`,
          "radial-gradient(50% 60% at 50% 0%, rgba(255,255,255,0.07), transparent 70%)",
        ].join(", "),
      }}
    >
      {/* Marca d'água em letra gigante, como nas artes do CDB */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[0.2em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-condensed text-[11rem] leading-none text-white/[0.035] md:text-[22rem]"
      >
        {live && isRunning(live)
          ? "Ao vivo"
          : over
            ? "Final"
            : live
              ? PHASE_LABEL[live.phase]
              : (details.note ?? (details.isToday ? "Hoje" : "Em breve"))}
      </span>

      <div className="relative z-[2] mx-auto max-w-6xl px-4 pb-8 pt-6 md:px-6 md:pb-12">
        {breadcrumbs}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 md:mt-8">
          <p className="font-condensed text-lg uppercase tracking-[0.14em] text-ink-soft md:text-xl">
            {fixture.competition}
            {details.venue ? <span className="hidden text-muted sm:inline"> · {details.venue}</span> : null}
          </p>
          <StatusChip props={props} live={live} />
        </div>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-1 sm:gap-2 md:mt-10 md:gap-10">
          <TeamHero team={fixture.home} scorers={goalsOf("home")} side="home" />
          <div className="flex flex-col items-center pt-3 md:pt-4">
            {score ? (
              <BigScore score={score} />
            ) : (
              <p className="font-condensed text-[3.5rem] leading-[0.85] text-ink min-[360px]:text-[4.5rem] sm:text-[6rem] md:text-[8.5rem]">
                {details.headline}
              </p>
            )}
            <p className="mt-2 max-w-40 text-balance text-center font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted sm:max-w-none md:text-xs">
              {live ? PHASE_LABEL[live.phase] : score && over ? "Fim de jogo" : details.when}
              {shootout ? (
                <span className="mt-1 block text-ink">
                  Pênaltis: {shootout[0]} × {shootout[1]}
                </span>
              ) : null}
            </p>
          </div>
          <TeamHero team={fixture.away} scorers={goalsOf("away")} side="away" />
        </div>

        {live ? <MatchStrip live={live} fixture={fixture} /> : null}
      </div>
    </section>
  );
}

/** Placar compacto que fica preso logo abaixo do cabeçalho quando o placar grande sai da tela. */
function StickyScore({ live, fixture, visible }: { live: LiveState; fixture: LiveFixtureProps; visible: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "fixed inset-x-0 z-40 border-b border-line bg-paper/95 backdrop-blur transition-[translate,opacity,visibility] duration-300",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-full opacity-0",
      )}
      style={{ top: "var(--cdb-header-h, 64px)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-4 py-2 md:gap-5">
        <span className="font-condensed text-xl text-accent tabular-nums">{(isRunning(live) && live.clock) || PHASE_LABEL[live.phase]}</span>
        <span className="h-5 w-px bg-line" />
        <TeamCrest team={fixture.home} size="sm" />
        <span className="font-condensed text-xl uppercase text-ink">{fixture.home.short}</span>
        <span className="flex items-center font-condensed text-3xl leading-none text-ink tabular-nums">
          {live.score[0]}
          <span className="mx-2 h-[2px] w-2.5 rounded-full bg-white/30" />
          {live.score[1]}
        </span>
        <span className="font-condensed text-xl uppercase text-ink">{fixture.away.short}</span>
        <TeamCrest team={fixture.away} size="sm" />
      </div>
    </div>
  );
}

/* ----------------------------- Lance a lance ------------------------------ */

type TimelineItem =
  | { kind: "event"; order: number; event: MatchEvent }
  | { kind: "marker"; order: number; label: string; score?: [number, number] };

function buildTimeline(live: LiveState): TimelineItem[] {
  const items: TimelineItem[] = live.events.map((event) => ({ kind: "event", order: eventOrder(event), event }));
  const over = live.phase === "fim";
  const complete = goalsAddUp(live);
  const scoreAt = (minute: number): [number, number] | undefined => {
    if (!complete) return undefined;
    const goals = live.events.filter((e) => e.type === "gol" && e.minute <= minute);
    return [goals.filter((e) => e.side === "home").length, goals.filter((e) => e.side === "away").length];
  };
  items.push({ kind: "marker", order: 0, label: "Bola rolando" });
  if (live.order >= 45.5) items.push({ kind: "marker", order: 45.5, label: "Intervalo", score: scoreAt(45.5) });
  if (live.order >= 46) items.push({ kind: "marker", order: 45.6, label: "Começa o 2º tempo" });
  if (hadExtraTime(live)) items.push({ kind: "marker", order: 90.5, label: "Prorrogação", score: scoreAt(90) });
  if (live.shootout) items.push({ kind: "marker", order: 998, label: "Pênaltis", score: live.shootout });
  if (over) items.push({ kind: "marker", order: 999, label: "Fim de jogo", score: live.score });
  return items.sort((a, b) => b.order - a.order);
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
  const head = cn(
    "flex items-center gap-2 font-display text-[0.7rem] font-bold uppercase tracking-[0.1em] text-muted",
    alignEnd && "md:flex-row-reverse",
  );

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
          <p className={head}>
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

function Timeline({ live, fixture }: { live: LiveState; fixture: LiveFixtureProps }) {
  const items = buildTimeline(live);
  const scores = goalsAddUp(live) ? runningScores(live.events) : null;
  const teamOf = (side: Side) => (side === "home" ? fixture.home : fixture.away);

  return (
    <ol className="relative">
      {/* Linha central (à esquerda no celular) */}
      <span aria-hidden className="absolute bottom-0 left-[1.375rem] top-0 w-px bg-line md:left-1/2" />
      {items.map((item) => {
        if (item.kind === "marker") {
          return (
            <li key={`m-${item.label}`} className="relative flex py-5 pl-14 md:justify-center md:pl-0">
              <span className="relative z-[1] inline-flex items-center gap-2 border border-line bg-paper px-3 py-1 font-condensed text-lg uppercase tracking-[0.12em] text-ink-soft">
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
              <EventCard event={event} team={teamOf(event.side)} isBelo={isBelo} score={scores?.get(event.id)} alignEnd={isHome} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------ Estatísticas ------------------------------ */

function Stats({ stats, fixture }: { stats: LiveStats; fixture: LiveFixtureProps }) {
  const tone = (side: Side) => (side === fixture.beloSide ? "bg-accent" : "bg-white/45");
  const [homePos, awayPos] = stats.possession;
  const rows: { label: string; values: [number, number] }[] = [
    { label: "Finalizações", values: stats.shots },
    { label: "No gol", values: stats.onTarget },
    { label: "Escanteios", values: stats.corners },
    { label: "Faltas", values: stats.fouls },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="border border-line bg-paper-muted/40 p-5 md:p-6">
        <div className="flex items-end justify-between gap-4">
          <span className="font-condensed text-5xl leading-none text-ink tabular-nums md:text-6xl">{homePos}%</span>
          <span className="pb-1 font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">Posse de bola</span>
          <span className="font-condensed text-5xl leading-none text-ink tabular-nums md:text-6xl">{awayPos}%</span>
        </div>
        <div className="mt-4 flex h-2.5 gap-1" aria-hidden>
          <span className={cn("rounded-full transition-[flex] duration-700", tone("home"))} style={{ flex: homePos }} />
          <span className={cn("rounded-full transition-[flex] duration-700", tone("away"))} style={{ flex: awayPos }} />
        </div>
        <div className="mt-2 flex justify-between font-display text-xs font-bold text-ink-soft">
          <span>{fixture.home.name}</span>
          <span>{fixture.away.name}</span>
        </div>
      </div>

      <ul className="mt-2 divide-y divide-line">
        {rows.map(({ label, values }) => {
          const [home, away] = values;
          const max = Math.max(home, away, 1);
          return (
            <li key={label} className="py-4">
              <div className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center">
                <span className="font-condensed text-4xl leading-none text-ink tabular-nums">{home}</span>
                <span className="text-center font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">{label}</span>
                <span className="text-right font-condensed text-4xl leading-none text-ink tabular-nums">{away}</span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5" aria-hidden>
                <div className="flex justify-end">
                  <span className={cn("h-1.5 rounded-full transition-[width] duration-700", tone("home"))} style={{ width: `${(home / max) * 100}%` }} />
                </div>
                <div>
                  <span className={cn("block h-1.5 rounded-full transition-[width] duration-700", tone("away"))} style={{ width: `${(away / max) * 100}%` }} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------- Escalações ------------------------------ */

function LineupPanel({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="font-condensed text-3xl uppercase leading-none text-ink">{title}</h3>
      <p className="mb-4 mt-1.5 text-xs text-muted">{caption}</p>
      {children}
    </div>
  );
}

function Lineups({ props, finished }: { props: MatchHubProps; finished: boolean }) {
  const { official, crowd, compare, votingOpen } = props;

  return (
    <div>
      <div className="grid gap-10 md:grid-cols-2">
        <LineupPanel
          title="Do técnico"
          caption={official ? `Time titular · ${official.formation}` : "Divulgada pelo clube"}
        >
          {official ? (
            <Pitch spots={official.spots} className="mx-auto max-w-[24rem]" />
          ) : (
            <p className="border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              {finished
                ? "A escalação deste jogo não está disponível."
                : "O clube costuma divulgar a escalação cerca de uma hora antes da bola rolar. Ela aparece aqui assim que sair."}
            </p>
          )}
        </LineupPanel>

        <LineupPanel
          title="Da torcida"
          caption={
            crowd
              ? `${crowd.total} ${crowd.total === 1 ? "torcedor" : "torcedores"} · esquema mais votado: ${crowd.formation}`
              : finished
                ? "Sem votos"
                : "Ainda sem votos"
          }
        >
          {crowd ? (
            <Pitch spots={crowd.spots} className="mx-auto max-w-[24rem]" />
          ) : (
            <p className="border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              {finished ? "Ninguém montou o time para este jogo." : "Ninguém montou o time para este jogo ainda."}
            </p>
          )}
        </LineupPanel>
      </div>

      {official && compare ? (
        <div className="mt-10 border border-line bg-paper-muted/40 p-5 md:p-7">
          <p className="font-condensed text-4xl uppercase leading-none text-ink md:text-5xl">
            A torcida acertou <span className="text-accent">{compare.same} dos 11</span>
          </p>
          <p className="mt-1 text-sm text-muted">escolhidos pelo técnico.</p>
          {compare.officialOnly.length > 0 ? (
            <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm md:grid-cols-2">
              <div>
                <dt className="font-display text-[0.7rem] font-bold uppercase tracking-[0.12em] text-muted">O técnico escalou, a torcida não</dt>
                <dd className="mt-1 text-ink-soft">{compare.officialOnly.join(", ")}</dd>
              </div>
              <div>
                <dt className="font-display text-[0.7rem] font-bold uppercase tracking-[0.12em] text-muted">A torcida queria, o técnico não escalou</dt>
                <dd className="mt-1 text-ink-soft">{compare.crowdOnly.join(", ")}</dd>
              </div>
            </dl>
          ) : null}
        </div>
      ) : null}

      {votingOpen ? (
        <Link
          href="/escalacao"
          className="group mt-10 flex items-center gap-4 border border-accent-deep bg-accent-deep/15 px-5 py-4 transition-colors hover:bg-accent-deep/25"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-deep text-white">
            <Shirt aria-hidden className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-base font-bold text-ink md:text-lg">Monte sua escalação</span>
            <span className="mt-0.5 block text-sm text-ink-soft">Escolha os 11 e ajude a formar a escalação da torcida.</span>
          </span>
          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}

/* --------------------------------- Página --------------------------------- */

const TABS = [
  { id: "lances", label: "Lance a lance" },
  { id: "estatisticas", label: "Estatísticas" },
  { id: "escalacoes", label: "Escalações" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

/**
 * A página do jogo. Antes do apito: horário, contagem e as escalações. Com a bola
 * rolando e depois do apito final: placar grande, faixa da partida, lance a lance,
 * estatísticas e escalações, em abas, e um placar compacto que acompanha a rolagem.
 */
export function MatchHub({
  title,
  breadcrumbs,
  notice,
  ...props
}: MatchHubProps & { title: string; breadcrumbs: React.ReactNode; notice: React.ReactNode }) {
  const live = useLiveState(props.fixture, props.fixture.beloSide) ?? props.initial;
  const finished = live ? live.phase === "fim" : props.details.finished;
  const heroRef = useRef<HTMLElement>(null);
  // O link "Escalações" do cartão da home abre direto nessa aba, até o leitor escolher outra.
  const wantsLineups = useSyncExternalStore(subscribeToHash, () => window.location.hash === "#escalacoes", () => false);
  const [chosen, setChosen] = useState<TabId | null>(null);
  const tab: TabId = chosen ?? (wantsLineups ? "escalacoes" : "lances");
  const [stuck, setStuck] = useState(false);
  // Sem estatísticas na fonte (comum em estaduais), a aba nem aparece.
  const stats = live?.stats ?? null;
  const tabs = TABS.filter((t) => t.id !== "estatisticas" || stats);
  const current: TabId = tab === "estatisticas" && !stats ? "lances" : tab;

  // Placar compacto: aparece quando o placar grande sai da tela, logo abaixo do
  // cabeçalho (a altura dele vira a variável --cdb-header-h).
  useEffect(() => {
    const header = document.querySelector("header");
    const height = header ? Math.round(header.getBoundingClientRect().height) : 64;
    document.documentElement.style.setProperty("--cdb-header-h", `${height}px`);
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), {
      rootMargin: `-${height}px 0px 0px 0px`,
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Nas abas não há um "#escalacoes" para o navegador achar sozinho: rolamos até elas aqui.
  const tabsRef = useRef<HTMLDivElement>(null);
  const hasTabs = live !== null;
  useEffect(() => {
    if (hasTabs && window.location.hash === "#escalacoes") tabsRef.current?.scrollIntoView({ block: "start" });
  }, [hasTabs]);

  return (
    <div className={condensed.variable}>
      <h1 className="sr-only">{title}</h1>
      <Hero props={props} live={live} breadcrumbs={breadcrumbs} heroRef={heroRef} />
      {live ? <StickyScore live={live} fixture={props.fixture} visible={stuck} /> : null}

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 md:px-6 md:pt-10">
        {notice}

        {live ? (
          <>
            <div ref={tabsRef} role="tablist" aria-label="Seções do jogo" className="no-scrollbar mt-8 flex scroll-mt-32 gap-4 overflow-x-auto border-b border-line min-[380px]:gap-5 sm:gap-6 md:gap-10">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`aba-${t.id}`}
                  aria-selected={current === t.id}
                  aria-controls={`painel-${t.id}`}
                  onClick={() => setChosen(t.id)}
                  className={cn(
                    "-mb-px shrink-0 border-b-2 pb-3 font-condensed text-xl uppercase tracking-[0.06em] transition-colors sm:text-2xl md:text-3xl",
                    current === t.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div id={`painel-${current}`} role="tabpanel" aria-labelledby={`aba-${current}`} className="mt-8">
              {current === "lances" ? (
                <Timeline live={live} fixture={props.fixture} />
              ) : current === "estatisticas" && stats ? (
                <Stats stats={stats} fixture={props.fixture} />
              ) : (
                <Lineups props={props} finished={finished} />
              )}
            </div>
          </>
        ) : (
          <section id="escalacoes" aria-labelledby="titulo-escalacoes" className="mt-10 scroll-mt-28">
            <h2 id="titulo-escalacoes" className="font-condensed text-5xl uppercase leading-none text-ink md:text-6xl">
              Escalações<span className="text-accent">.</span>
            </h2>
            <div className="mt-8">
              <Lineups props={props} finished={finished} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
