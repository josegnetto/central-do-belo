"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Competition, CompetitionId, Fixture } from "@/lib/football/types";
import { TeamCrest } from "@/components/football/TeamCrest";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { LivePill, ScoreInline } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import type { Side } from "@/lib/football/live";
import { RESULT_LABEL, RESULT_TONE } from "@/components/football/result-style";
import { cn } from "@/lib/cn";

/**
 * Dados de cada jogo já formatados no servidor: assim o navegador não depende
 * do fuso horário de quem lê, e o horário sai sempre o de Brasília.
 */
export interface FixtureView {
  fixture: Fixture;
  day: string;
  weekday: string;
  month: string;
  time: string;
  isToday: boolean;
  result: "V" | "E" | "D" | null;
  /** De que lado do placar o Botafogo-PB joga. */
  beloSide: Side;
}

type Filter = "todos" | CompetitionId;

function TeamName({ team, align }: { team: Fixture["home"]; align: "left" | "right" }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", align === "right" && "flex-row-reverse text-right")}>
      <TeamCrest team={team} size="md" />
      <span className="min-w-0 truncate font-display text-base font-bold text-ink">{team.name}</span>
    </span>
  );
}

function FixtureRow({
  view,
  competition,
  highlight,
}: {
  view: FixtureView;
  competition: Competition;
  highlight: boolean;
}) {
  const { fixture, result } = view;
  // Com a simulação do jogo ao vivo ligada, a linha mostra o placar andando.
  const live = useLiveState(fixture.id, view.beloSide, fixture.kickoff);
  const finished = fixture.status === "finished";
  const action = live
    ? { href: `/jogo/${fixture.id}`, label: "Acompanhar" }
    : finished
      ? { href: "/analise-pos-jogo", label: "Análise" }
      : { href: "/raio-x-pre-jogo", label: "Raio-X" };

  return (
    <li
      className={cn(
        "relative grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-3 border-b border-line py-5 md:grid-cols-[4rem_1fr_8.5rem] md:items-center",
        highlight && "-mx-4 border-l-2 border-l-accent bg-accent/5 px-4 md:mx-0",
      )}
    >
      <div
        className={cn(
          "row-span-2 flex flex-col items-center self-start border py-2 md:row-span-1 md:self-center",
          view.isToday ? "border-accent-deep bg-accent-deep text-white" : "border-line text-ink",
        )}
      >
        {/* Sobre o vermelho, o texto fica sem transparência: com 80% não passava no contraste. */}
        <span className={cn("text-[0.65rem] font-semibold capitalize", !view.isToday && "opacity-80")}>{view.weekday}</span>
        <span className="display-title text-2xl">{view.day}</span>
        <span className={cn("text-[0.65rem] font-semibold capitalize", !view.isToday && "opacity-80")}>{view.month}</span>
      </div>

      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted md:justify-center">
          {highlight ? (
            <span className="rounded-sm bg-accent-deep px-1.5 py-0.5 font-display font-bold text-white">
              {view.isToday ? "Hoje" : "Próximo jogo"}
            </span>
          ) : null}
          <span className="font-semibold text-ink-soft">{competition.shortName}</span>
          <span>· {fixture.round}</span>
          <span>
            · {view.time} · {fixture.venue}, {fixture.city}
          </span>
        </p>

        {/* Celular: um time por linha, com o placar à direita, como nos apps
            de resultado. Lado a lado, os nomes não cabiam e eram cortados. */}
        <div className="mt-3 flex flex-col gap-2 md:hidden">
          {[
            { team: fixture.home, goals: fixture.homeGoals },
            { team: fixture.away, goals: fixture.awayGoals },
          ].map(({ team, goals }) => (
            <div key={team.id} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2.5">
                <TeamCrest team={team} size="sm" />
                <span className="truncate font-display text-[0.95rem] font-bold text-ink">{team.name}</span>
              </span>
              {live ? (
                <span className="display-title text-xl text-ink tabular-nums">
                  {team.id === fixture.home.id ? live.score[0] : live.score[1]}
                </span>
              ) : finished ? (
                <span className="display-title text-xl text-ink tabular-nums">{goals}</span>
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-3 hidden grid-cols-[1fr_auto_1fr] items-center gap-3 md:grid">
          <TeamName team={fixture.home} align="right" />
          {live ? (
            <span className="display-title whitespace-nowrap text-2xl text-ink">
              <ScoreInline score={live.score} />
            </span>
          ) : finished ? (
            <span className="display-title whitespace-nowrap text-2xl text-ink tabular-nums">
              {fixture.homeGoals}
              <span className="mx-1 text-muted">×</span>
              {fixture.awayGoals}
            </span>
          ) : (
            <span className="px-1 text-sm font-semibold text-muted">×</span>
          )}
          <TeamName team={fixture.away} align="left" />
        </div>
      </div>

      <div className="col-start-2 flex items-center justify-between gap-3 md:col-start-3 md:flex-col md:items-end">
        {live ? (
          <LivePill state={live} />
        ) : result ? (
          <span className={cn("rounded-sm px-1.5 py-0.5 font-display text-[0.7rem] font-bold", RESULT_TONE[result])}>
            {RESULT_LABEL[result]}
          </span>
        ) : (
          <KickoffStatus kickoff={fixture.kickoff} className="text-xs font-semibold text-accent" />
        )}
        <Link
          href={action.href}
          className="kicker group inline-flex items-center gap-1.5 text-ink-soft transition-colors hover:text-accent"
        >
          {action.label}
          <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </li>
  );
}

/**
 * Calendário do Belo: próximos jogos em ordem de data e resultados do mais
 * recente para o mais antigo, com filtro por competição.
 */
export function FixtureList({
  upcoming,
  results,
  competitions,
}: {
  upcoming: FixtureView[];
  results: FixtureView[];
  competitions: Competition[];
}) {
  const [filter, setFilter] = useState<Filter>("todos");
  const byId = Object.fromEntries(competitions.map((c) => [c.id, c])) as Record<CompetitionId, Competition>;
  const visible = (list: FixtureView[]) =>
    filter === "todos" ? list : list.filter((view) => view.fixture.competition === filter);

  const shownUpcoming = visible(upcoming);
  const shownResults = visible(results);
  const options: { value: Filter; label: string }[] = [
    { value: "todos", label: "Todos" },
    ...competitions.map((c) => ({ value: c.id as Filter, label: c.shortName })),
  ];

  return (
    <div>
      <div role="group" aria-label="Filtrar por competição" className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              "kicker border px-4 py-2.5 transition-colors",
              filter === option.value
                ? "border-accent-deep bg-accent-deep text-white"
                : "border-line text-ink-soft hover:border-accent hover:text-accent",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <section aria-labelledby="proximos" className="mt-10">
        <h2 id="proximos" className="display-title text-2xl text-ink md:text-3xl">
          Próximos jogos
        </h2>
        {shownUpcoming.length > 0 ? (
          <ol className="mt-4 border-t border-line">
            {shownUpcoming.map((view, index) => (
              <FixtureRow
                key={view.fixture.id}
                view={view}
                competition={byId[view.fixture.competition]}
                highlight={index === 0 && view.fixture.id === upcoming[0]?.fixture.id}
              />
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-muted">Nenhum jogo marcado nesta competição.</p>
        )}
      </section>

      <section id="resultados" aria-labelledby="resultados-titulo" className="mt-14 scroll-mt-28">
        <h2 id="resultados-titulo" className="display-title text-2xl text-ink md:text-3xl">
          Resultados
        </h2>
        {shownResults.length > 0 ? (
          <ol className="mt-4 border-t border-line">
            {shownResults.map((view) => (
              <FixtureRow
                key={view.fixture.id}
                view={view}
                competition={byId[view.fixture.competition]}
                highlight={false}
              />
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-muted">Ainda não há resultados nesta competição.</p>
        )}
      </section>
    </div>
  );
}
