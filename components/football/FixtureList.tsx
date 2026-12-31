"use client";

import Link from "@/components/ui/SiteLink";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { LivePill, ScoreInline } from "@/components/football/live/parts";
import { useLiveState } from "@/components/football/live/demo";
import type { LiveFixtureProps } from "@/components/football/live/types";
import { RESULT_LABEL, RESULT_TONE } from "@/components/football/result-style";
import type { FormResult, Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

/**
 * Dados de cada jogo já formatados no servidor: assim o navegador não depende
 * do fuso horário de quem lê, e o horário sai sempre o de Brasília.
 */
export interface FixtureView {
  fixture: LiveFixtureProps;
  /** Para o filtro: "paraibano", "copa-do-brasil"... */
  competitionId: string;
  /** "Paraibano", ou "Série C 2026" para jogo de temporada passada. */
  competition: string;
  /** "4ª rodada"; vazio quando a fonte não informou. */
  round: string;
  /** "16h · Almeidão, João Pessoa": só o que a fonte informou. */
  where: string;
  day: string;
  weekday: string;
  month: string;
  timeTbd: boolean;
  isToday: boolean;
  /** O próximo jogo do Belo, que abre a lista em destaque. */
  isNext: boolean;
  /** Placar final; null enquanto o jogo não acaba (ou a fonte não o informa). */
  score: [number, number] | null;
  finished: boolean;
  result: FormResult | null;
  /** "Adiado", "Aguardando resultado", "4 × 2 nos pênaltis"... */
  note: string | null;
}

export interface CompetitionOption {
  id: string;
  label: string;
}

const ALL = "todos";

function TeamName({ team, align }: { team: Team; align: "left" | "right" }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", align === "right" && "flex-row-reverse text-right")}>
      <TeamCrest team={team} size="md" />
      <span className="min-w-0 truncate font-display text-base font-bold text-ink transition-colors group-hover/jogo:text-accent">
        {team.name}
      </span>
    </span>
  );
}

function FixtureRow({ view }: { view: FixtureView }) {
  const { fixture, result, isNext: highlight } = view;
  // Com o jogo rolando (ou a simulação ligada), a linha mostra o placar andando.
  const live = useLiveState(fixture, fixture.beloSide);
  const score = live?.score ?? view.score;
  const page = `/jogo/${fixture.id}`;
  const action = live
    ? { href: page, label: "Acompanhar" }
    : view.finished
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
          <span>
            <span className="font-semibold text-ink-soft">{view.competition}</span>
            {view.round ? <>&nbsp;· {view.round}</> : null}
          </span>
          {/* No celular a hora e o estádio têm a própria linha, que não pode começar com o ponto. */}
          {view.where ? (
            <span className="max-md:basis-full max-md:first-letter:uppercase">
              <span className="max-md:hidden">· </span>
              {view.where}
            </span>
          ) : null}
        </p>

        {/* O confronto inteiro leva à página do jogo. */}
        <Link href={page} className="group/jogo mt-3 block">
          {/* Celular: um time por linha, com o placar à direita, como nos apps
              de resultado. Lado a lado, os nomes não cabiam e eram cortados. */}
          <span className="flex flex-col gap-2 md:hidden">
            {[fixture.home, fixture.away].map((team, side) => (
              <span key={team.id} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <TeamCrest team={team} size="sm" />
                  <span className="truncate font-display text-[0.95rem] font-bold text-ink">{team.name}</span>
                </span>
                {score ? <span className="display-title text-xl text-ink tabular-nums">{score[side]}</span> : null}
              </span>
            ))}
          </span>

          <span className="hidden grid-cols-[1fr_auto_1fr] items-center gap-3 md:grid">
            <TeamName team={fixture.home} align="right" />
            {live ? (
              <span className="display-title whitespace-nowrap text-2xl text-ink">
                <ScoreInline score={live.score} />
              </span>
            ) : score ? (
              <span className="display-title whitespace-nowrap text-2xl text-ink tabular-nums">
                {score[0]}
                <span className="mx-1 text-muted">×</span>
                {score[1]}
              </span>
            ) : (
              <span className="px-1 text-sm font-semibold text-muted">×</span>
            )}
            <TeamName team={fixture.away} align="left" />
          </span>
        </Link>
      </div>

      <div className="col-start-2 flex items-center justify-between gap-3 md:col-start-3 md:flex-col md:items-end">
        {live ? (
          <LivePill state={live} />
        ) : (
          <span className="flex flex-wrap items-center gap-2 md:justify-end">
            {result ? (
              <span className={cn("rounded-sm px-1.5 py-0.5 font-display text-[0.7rem] font-bold", RESULT_TONE[result])}>
                {RESULT_LABEL[result]}
              </span>
            ) : null}
            {view.note ? <span className="text-xs text-muted md:text-right">{view.note}</span> : null}
            {!result && !view.note ? (
              <KickoffStatus kickoff={fixture.kickoff} timeTbd={view.timeTbd} className="text-xs font-semibold text-accent" />
            ) : null}
          </span>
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
  /** As competições que têm jogo na lista. */
  competitions: CompetitionOption[];
}) {
  const [filter, setFilter] = useState(ALL);
  const visible = (list: FixtureView[]) =>
    filter === ALL ? list : list.filter((view) => view.competitionId === filter);
  const where = filter === ALL ? "" : " nesta competição";

  const shownUpcoming = visible(upcoming);
  const shownResults = visible(results);

  return (
    <div>
      {/* Com uma competição só, não há o que filtrar. */}
      {competitions.length > 1 ? (
        <div role="group" aria-label="Filtrar por competição" className="flex flex-wrap gap-2">
          {[{ id: ALL, label: "Todos" }, ...competitions].map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}
              className={cn(
                "kicker border px-4 py-2.5 transition-colors",
                filter === option.id
                  ? "border-accent-deep bg-accent-deep text-white"
                  : "border-line text-ink-soft hover:border-accent hover:text-accent",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}

      <section aria-labelledby="proximos" className="mt-10">
        <h2 id="proximos" className="display-title text-2xl text-ink md:text-3xl">
          Próximos jogos
        </h2>
        {shownUpcoming.length > 0 ? (
          <ol className="mt-4 border-t border-line">
            {shownUpcoming.map((view) => (
              <FixtureRow key={view.fixture.id} view={view} />
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-muted">Nenhum jogo marcado{where || " por enquanto"}.</p>
        )}
      </section>

      <section id="resultados" aria-labelledby="resultados-titulo" className="mt-14 scroll-mt-28">
        <h2 id="resultados-titulo" className="display-title text-2xl text-ink md:text-3xl">
          Resultados
        </h2>
        {shownResults.length > 0 ? (
          <ol className="mt-4 border-t border-line">
            {shownResults.map((view) => (
              <FixtureRow key={view.fixture.id} view={view} />
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-muted">Ainda não há resultados{where}.</p>
        )}
      </section>
    </div>
  );
}
