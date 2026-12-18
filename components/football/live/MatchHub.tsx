"use client";

import Link from "next/link";
import { ArrowRight, Shirt } from "lucide-react";
import { Pitch, type PitchSpot } from "@/components/lineup/Pitch";
import { TeamCrest } from "@/components/football/TeamCrest";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { EventMark, LivePill, ScoreInline, eventText } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import type { LiveFixtureProps } from "@/components/football/live/types";
import type { LiveState, MatchEvent, Side } from "@/lib/football/live";
import type { Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

export interface MatchHubProps {
  fixture: LiveFixtureProps;
  details: {
    venue: string;
    kickoff: string;
    /** "qua, 16 de dezembro · 19h30" */
    when: string;
    time: string;
    status: "scheduled" | "finished";
    homeGoals: number | null;
    awayGoals: number | null;
  };
  /** Escalação do técnico: aparece com o jogo rolando. */
  official: { formation: string; spots: PitchSpot[] } | null;
  /** Escalação da torcida, sempre que há votos. */
  crowd: { formation: string; spots: PitchSpot[]; total: number } | null;
  compare: { same: number; officialOnly: string[]; crowdOnly: string[] } | null;
  votingOpen: boolean;
}

/* -------------------------------- Placar ---------------------------------- */

function TeamBlock({ team, scorers, align }: { team: Team; scorers: MatchEvent[]; align: "left" | "right" }) {
  return (
    <div className={cn("flex min-w-0 flex-col items-center gap-2 text-center md:gap-3")}>
      <TeamCrest team={team} size="lg" />
      <span className="font-display text-sm font-bold leading-tight text-ink md:text-lg">{team.name}</span>
      {scorers.length > 0 ? (
        <ul className={cn("mt-1 space-y-0.5 text-xs text-ink-soft md:text-sm", align === "right" ? "md:text-left" : "md:text-right")}>
          {scorers.map((event) => (
            <li key={event.id}>
              {event.player} <span className="tabular-nums text-muted">{event.minute}&apos;</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Scoreboard({ props, live }: { props: MatchHubProps; live: LiveState | null }) {
  const { fixture, details } = props;
  const finished = details.status === "finished";
  const goalsOf = (side: Side) => (live ? live.events.filter((e) => e.type === "gol" && e.side === side) : []);

  return (
    <section aria-label="Placar" className="border border-line bg-[linear-gradient(120deg,rgba(192,35,27,0.14),transparent_60%)]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3 md:px-6">
        {live ? (
          <LivePill state={live} />
        ) : finished ? (
          <span className="kicker text-muted">Encerrado</span>
        ) : (
          <KickoffStatus kickoff={details.kickoff} className="kicker text-accent" />
        )}
        <p className="text-xs text-muted md:text-sm">
          {fixture.competition} · {details.venue}
        </p>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3 px-3 py-8 md:gap-8 md:px-8 md:py-10">
        <TeamBlock team={fixture.home} scorers={goalsOf("home")} align="left" />
        <div className="pt-3 text-center md:pt-5">
          {live ? (
            <p className="display-title whitespace-nowrap text-5xl text-ink md:text-7xl">
              <ScoreInline score={live.score} />
            </p>
          ) : finished ? (
            <p className="display-title whitespace-nowrap text-5xl text-ink tabular-nums md:text-7xl">
              {details.homeGoals}
              <span className="mx-2 text-muted">×</span>
              {details.awayGoals}
            </p>
          ) : (
            <>
              <p className="display-title text-4xl text-ink md:text-6xl">{details.time}</p>
              <p className="mt-1 text-xs text-muted md:text-sm">{details.when}</p>
            </>
          )}
        </div>
        <TeamBlock team={fixture.away} scorers={goalsOf("away")} align="right" />
      </div>
    </section>
  );
}

/* ----------------------------- Linha do tempo ----------------------------- */

type TimelineItem =
  | { kind: "event"; order: number; event: MatchEvent }
  | { kind: "marker"; order: number; label: string };

function buildTimeline(live: LiveState): TimelineItem[] {
  const items: TimelineItem[] = live.events.map((event) => ({ kind: "event", order: event.minute, event }));
  items.push({ kind: "marker", order: 0, label: "Bola rolando" });
  if (live.order >= 45.5) items.push({ kind: "marker", order: 45.5, label: "Fim do 1º tempo" });
  if (live.order >= 46 && live.phase !== "intervalo") items.push({ kind: "marker", order: 45.6, label: "Começa o 2º tempo" });
  if (live.phase === "fim") items.push({ kind: "marker", order: 999, label: "Fim de jogo" });
  return items.sort((a, b) => b.order - a.order);
}

function Timeline({ live, fixture }: { live: LiveState; fixture: LiveFixtureProps }) {
  const items = buildTimeline(live);
  const team = (side: Side) => (side === "home" ? fixture.home : fixture.away);

  return (
    <section aria-label="Linha do tempo">
      <h2 className="kicker text-muted">Lance a lance</h2>
      <ol className="mt-3 border-t border-line">
        {items.map((item) =>
          item.kind === "marker" ? (
            <li key={`m-${item.label}`} className="border-b border-line py-3 text-center text-xs font-semibold uppercase tracking-[0.08em] text-muted">
              {item.label}
            </li>
          ) : (
            <li
              key={item.event.id}
              className={cn(
                "grid grid-cols-[3rem_2.75rem_1fr] items-center gap-2 border-b border-line py-3",
                item.event.side === fixture.beloSide ? "border-l-2 border-l-accent pl-3" : "pl-3",
              )}
            >
              <span className="font-display text-sm font-bold tabular-nums text-ink">{item.event.minute}&apos;</span>
              <EventMark type={item.event.type} className="justify-self-start" />
              <span className="min-w-0 text-sm text-ink-soft">
                <span className={cn("font-semibold", item.event.type === "gol" ? "text-ink" : "text-ink-soft")}>
                  {eventText(item.event)}
                </span>
                <span className="block text-xs text-muted">{team(item.event.side).name}</span>
              </span>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}

/* ------------------------------ Estatísticas ------------------------------ */

function StatRow({
  label,
  values,
  beloSide,
  suffix = "",
}: {
  label: string;
  values: [number, number];
  beloSide: Side;
  suffix?: string;
}) {
  const [home, away] = values;
  const empty = home + away === 0;
  const tone = (side: Side) => (side === beloSide ? "bg-accent" : "bg-white/30");
  return (
    <li className="py-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-display font-bold tabular-nums text-ink">
          {home}
          {suffix}
        </span>
        <span className="text-xs text-muted">{label}</span>
        <span className="font-display font-bold tabular-nums text-ink">
          {away}
          {suffix}
        </span>
      </div>
      <div className="mt-2 flex h-1.5 gap-1" aria-hidden>
        <span className={cn("block transition-[flex] duration-500", empty ? "bg-white/20" : tone("home"))} style={{ flex: empty ? 1 : home }} />
        <span className={cn("block transition-[flex] duration-500", empty ? "bg-white/20" : tone("away"))} style={{ flex: empty ? 1 : away }} />
      </div>
    </li>
  );
}

function Stats({ live, fixture }: { live: LiveState; fixture: LiveFixtureProps }) {
  const { stats } = live;
  return (
    <section aria-label="Estatísticas">
      <h2 className="kicker text-muted">Estatísticas</h2>
      <div className="mt-3 flex justify-between border-t border-line pt-3 font-display text-xs font-bold text-ink-soft">
        <span>{fixture.home.short}</span>
        <span>{fixture.away.short}</span>
      </div>
      <ul className="divide-y divide-line">
        <StatRow label="Posse de bola" values={stats.possession} beloSide={fixture.beloSide} suffix="%" />
        <StatRow label="Finalizações" values={stats.shots} beloSide={fixture.beloSide} />
        <StatRow label="No gol" values={stats.onTarget} beloSide={fixture.beloSide} />
        <StatRow label="Escanteios" values={stats.corners} beloSide={fixture.beloSide} />
        <StatRow label="Faltas" values={stats.fouls} beloSide={fixture.beloSide} />
      </ul>
    </section>
  );
}

/* -------------------------------- Escalações ------------------------------ */

function LineupPanel({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      <p className="mb-3 mt-0.5 text-xs text-muted">{caption}</p>
      {children}
    </div>
  );
}

function Lineups({ props, showOfficial, finished }: { props: MatchHubProps; showOfficial: boolean; finished: boolean }) {
  const { official, crowd, compare, votingOpen } = props;

  return (
    <section id="escalacoes" aria-label="Escalações" className="scroll-mt-28">
      <h2 className="display-title text-2xl text-ink md:text-3xl">Escalações</h2>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <LineupPanel
          title="Escalação do técnico"
          caption={official && showOfficial ? `Time titular · ${official.formation}` : "Divulgada pelo clube"}
        >
          {official && showOfficial ? (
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
          title="Escalação da torcida"
          caption={crowd ? `${crowd.total} torcedores · esquema mais votado: ${crowd.formation}` : "Ainda sem votos"}
        >
          {crowd ? (
            <Pitch spots={crowd.spots} className="mx-auto max-w-[24rem]" />
          ) : (
            <p className="border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              Ninguém montou o time para este jogo ainda.
            </p>
          )}
        </LineupPanel>
      </div>

      {showOfficial && compare ? (
        <div className="mt-8 border border-line bg-paper-muted/40 p-5 md:p-6">
          <p className="font-display text-xl font-bold text-ink md:text-2xl">
            A torcida acertou <span className="text-accent">{compare.same} dos 11</span> escolhidos pelo técnico.
          </p>
          {compare.officialOnly.length > 0 ? (
            <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm md:grid-cols-2">
              <div>
                <dt className="kicker text-muted">O técnico escalou, a torcida não</dt>
                <dd className="mt-1 text-ink-soft">{compare.officialOnly.join(", ")}</dd>
              </div>
              <div>
                <dt className="kicker text-muted">A torcida queria, o técnico não escalou</dt>
                <dd className="mt-1 text-ink-soft">{compare.crowdOnly.join(", ")}</dd>
              </div>
            </dl>
          ) : null}
        </div>
      ) : null}

      {votingOpen && !showOfficial ? (
        <Link
          href="/escalacao"
          className="group mt-8 flex items-center gap-4 border border-accent-deep bg-accent-deep/15 px-5 py-4 transition-colors hover:bg-accent-deep/25"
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
    </section>
  );
}

/* --------------------------------- Página --------------------------------- */

/**
 * O miolo da página do jogo. Antes do apito: horário, contagem e a escalação da
 * torcida. Com o jogo rolando (hoje, na simulação): placar, lance a lance,
 * estatísticas e a escalação do técnico ao lado da torcida.
 */
export function MatchHub(props: MatchHubProps) {
  const live = useLiveState(props.fixture.id, props.fixture.beloSide);
  const finished = props.details.status === "finished";

  return (
    <div className="space-y-12">
      <Scoreboard props={props} live={live} />

      {live ? (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Timeline live={live} fixture={props.fixture} />
          <Stats live={live} fixture={props.fixture} />
        </div>
      ) : null}

      <Lineups props={props} showOfficial={Boolean(live) && Boolean(props.official)} finished={finished} />
    </div>
  );
}
