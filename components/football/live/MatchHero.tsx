"use client";

import Link from "@/components/ui/SiteLink";
import { Fragment } from "react";
import { ArrowRight, Shirt } from "lucide-react";
import { AgendaLinks } from "@/components/football/calendar/AgendaLinks";
import { Countdown } from "@/components/football/Countdown";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { TeamCrest } from "@/components/football/TeamCrest";
import { SoccerBall } from "@/components/icons/SoccerBall";
import { CardIcon } from "@/components/football/live/CardIcon";
import { eventText } from "@/components/football/live/parts";
import type { LiveFixtureProps, MatchHubProps } from "@/components/football/live/types";
import {
  PHASE_LABEL,
  eventClock,
  hadExtraTime,
  isRunning,
  type LiveState,
  type MatchEvent,
  type Side,
} from "@/lib/football/live";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

/**
 * As listras da camisa na cor de cada time, a partir do meio do placar. Cor
 * chapada: a faixa termina onde a outra começa, sem degradê. O Belo usa o
 * vermelho do site.
 */
function shirtOf(team: Team, isBelo: boolean, direction: "90deg" | "270deg"): React.CSSProperties {
  const color = isBelo ? "#c0231b" : team.color;
  const [dark, light] = [11, 18].map((share) => `color-mix(in srgb, ${color} ${share}%, #0d0d0d)`);
  return { backgroundImage: `repeating-linear-gradient(${direction}, ${dark} 0 3rem, ${light} 3rem 6rem)` };
}

/**
 * Cada palavra inteira numa linha: "Botafogo-PB" não pode quebrar no hífen. O
 * espaço fica fora do trecho sem quebra, senão "Nacional de Patos" não quebraria
 * em lugar nenhum e passaria por cima do placar.
 */
export function WholeWords({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className="whitespace-nowrap">{word}</span>
    </Fragment>
  ));
}

/** Em que pé está o jogo, logo acima do placar: "Ao vivo 67'", "Encerrado", "Adiado", "Dia de jogo". */
function StatusChip({ details, live }: { details: MatchHubProps["details"]; live: LiveState | null }) {
  const chip = "inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold leading-none md:text-sm";
  if (live && isRunning(live)) {
    return (
      <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <span className={cn(chip, "bg-accent-deep text-white")}>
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
  const label = live ? PHASE_LABEL[live.phase] : (details.note ?? (details.finished ? PHASE_LABEL.fim : null));
  if (label) return <span className={cn(chip, "bg-black/40 text-ink")}>{label}</span>;
  if (details.isToday) return <span className={cn(chip, "bg-accent-deep text-white")}>Dia de jogo</span>;
  return null;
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
              <span className="tabular-nums">{eventClock(event)}</span>
              {event.note ? <span className="hidden sm:inline">({event.note})</span> : null}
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
      className="live-score-pop flex items-center whitespace-nowrap font-condensed text-[5.5rem] leading-[0.82] text-ink tabular-nums sm:text-[7rem] md:text-[9.5rem]"
    >
      <span>{score[0]}</span>
      {/* Fio fino no lugar do traço: na fonte condensada o "–" vira um bloco pesado. */}
      <span aria-hidden className="mx-3 h-[0.045em] w-[0.22em] -translate-y-[0.04em] rounded-full bg-white/40 md:mx-5" />
      <span className="sr-only"> a </span>
      <span>{score[1]}</span>
    </p>
  );
}

/**
 * Faixa da partida, do 0' ao 90' (ou aos 120', com prorrogação): a parte já
 * jogada em vermelho e os lances no minuto em que aconteceram (o mandante em
 * cima, o visitante embaixo). Ao abrir, a linha corre e os lances surgem quando
 * ela passa por eles.
 */
function MatchStrip({ live, fixture }: { live: LiveState; fixture: LiveFixtureProps }) {
  const marked = hadExtraTime(live) ? [45, 90, 120] : [45, 90];
  const span = marked.at(-1)! + 5;
  const x = (minute: number) => Math.min(100, (minute / span) * 100);
  const progress = live.phase === "fim" ? 100 : x(live.order);
  const marks = live.events.filter((e) => e.type !== "substituicao");

  return (
    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-6 md:py-7" aria-hidden>
      <div className="flex flex-col justify-between py-2 font-condensed text-lg leading-none text-ink-soft">
        <span>{fixture.home.short}</span>
        <span>{fixture.away.short}</span>
      </div>
      <div className="relative h-20">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white/10" />
        <div
          className="grow-x absolute left-0 top-[calc(50%-1.5px)] h-[3px] bg-accent transition-[width] duration-700 ease-out"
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
            title={`${eventClock(event)} ${eventText(event)}`}
            className={cn(
              "absolute flex -translate-x-1/2 flex-col items-center",
              event.side === "home" ? "bottom-1/2 mb-2.5" : "top-1/2 mt-2.5",
            )}
            style={{ left: `${x(event.minute)}%` }}
          >
            <span className="rise-in" style={{ animationDelay: `${Math.round(x(event.minute) * 8)}ms` }}>
              {event.type === "gol" ? (
                <SoccerBall className="h-5 w-5" />
              ) : (
                <CardIcon type={event.type as "amarelo" | "vermelho"} className="h-3.5 w-2.5" />
              )}
            </span>
          </span>
        ))}
      </div>
      <div className="relative col-start-2 h-4 font-condensed text-sm text-muted">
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

/** Antes do apito, no lugar da faixa da partida: quanto falta e o que dá para fazer até lá. */
function BeforeKickoff({ fixture, details, votingOpen }: Pick<MatchHubProps, "fixture" | "details" | "votingOpen">) {
  return (
    <div className="flex flex-col items-center gap-5 py-6 md:flex-row md:items-start md:justify-center md:gap-8 md:py-7">
      {details.timeTbd ? (
        <KickoffStatus kickoff={details.kickoff} timeTbd className="font-condensed text-4xl leading-tight text-ink" />
      ) : (
        <Countdown kickoff={details.kickoff} />
      )}
      <div className="grid w-full max-w-sm gap-2 sm:max-w-lg sm:grid-cols-2">
        {votingOpen ? (
          <Link href="/escalacao" className="btn btn-solid self-start md:min-h-14">
            <Shirt aria-hidden className="h-4 w-4" />
            Monte sua escalação
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        ) : null}
        {details.agenda ? <AgendaLinks id={fixture.id} google={details.agenda} className="[&>button]:md:min-h-14" /> : null}
      </div>
    </div>
  );
}

/**
 * O topo da página do jogo: os times, cada um na metade com as listras da
 * própria cor, e no meio o placar (ou a hora, antes do apito). Embaixo, a faixa
 * da partida ou a contagem.
 */
export function MatchHero({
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
  const { fixture, details, votingOpen } = props;
  const score = live?.score ?? details.score;
  const shootout = live?.shootout ?? details.shootout;
  const goalsOf = (side: Side) => (live ? live.events.filter((e) => e.type === "gol" && e.side === side) : []);
  const homeIsBelo = fixture.beloSide === "home";
  const waiting = !live && !details.finished && !details.note;

  return (
    <section ref={heroRef} aria-label="Placar">
      <div className="mx-auto max-w-6xl px-4 py-5 md:px-6 md:py-6">{breadcrumbs}</div>

      <div className="relative isolate overflow-hidden border-y border-line">
        <div aria-hidden className="absolute inset-0 -z-10 grid grid-cols-2">
          <span style={shirtOf(fixture.home, homeIsBelo, "270deg")} />
          <span style={shirtOf(fixture.away, !homeIsBelo, "90deg")} />
        </div>

        <div className="mx-auto max-w-6xl px-4 py-7 md:px-6 md:py-10">
          <p className="text-balance text-center font-condensed text-xl uppercase leading-tight text-ink-soft md:text-2xl">
            {[fixture.competition, details.venue].filter(Boolean).join(" · ")}
          </p>

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-1 sm:gap-2 md:mt-8 md:gap-10">
            <TeamHero team={fixture.home} scorers={goalsOf("home")} side="home" />
            <div className="flex flex-col items-center gap-3 md:gap-5">
              <StatusChip details={details} live={live} />
              {score ? (
                <BigScore score={score} />
              ) : (
                <p className="font-condensed text-[3.5rem] leading-[0.85] text-ink min-[360px]:text-[4.5rem] sm:text-[6rem] md:text-[8.5rem]">
                  {details.headline}
                </p>
              )}
              <p className="max-w-36 text-balance text-center text-xs text-ink-soft sm:max-w-none md:text-sm">
                {live && isRunning(live) ? null : details.day}
                {shootout ? (
                  <span className="mt-1 block font-display font-bold text-ink">
                    Pênaltis: {shootout[0]} × {shootout[1]}
                  </span>
                ) : null}
              </p>
            </div>
            <TeamHero team={fixture.away} scorers={goalsOf("away")} side="away" />
          </div>
        </div>
      </div>

      {live || waiting ? (
        <div className="border-b border-line bg-paper-muted">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            {live ? (
              <MatchStrip live={live} fixture={fixture} />
            ) : (
              <BeforeKickoff fixture={fixture} details={details} votingOpen={votingOpen} />
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
