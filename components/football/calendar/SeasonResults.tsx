"use client";

import Link from "@/components/ui/SiteLink";
import { useId, useState } from "react";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { FixtureRow } from "@/components/football/calendar/FixtureRow";
import type { CompetitionOption, FixtureView } from "@/components/football/calendar/types";
import { FormStrip } from "@/components/football/FormStrip";
import { Count } from "@/components/ui/Count";
import { Segmented } from "@/components/ui/Segmented";
import type { FormResult } from "@/lib/football/types";
import { cn } from "@/lib/cn";

const ALL = "todos";

const RESULTS = [
  { result: "V", one: "vitória", many: "vitórias", tone: "bg-emerald-600" },
  { result: "E", one: "empate", many: "empates", tone: "bg-zinc-500" },
  { result: "D", one: "derrota", many: "derrotas", tone: "bg-accent-deep" },
] as const;

/** Vitórias, empates, derrotas e gols do Belo na lista. */
function tally(views: FixtureView[]) {
  const total = { V: 0, E: 0, D: 0, scored: 0, conceded: 0 };
  for (const { result, score, fixture } of views) {
    if (!result || !score) continue;
    total[result] += 1;
    const [ours, theirs] = fixture.beloSide === "home" ? score : [score[1], score[0]];
    total.scored += ours;
    total.conceded += theirs;
  }
  return { ...total, played: total.V + total.E + total.D };
}

interface Month {
  key: string;
  name: string;
  year: string;
  views: FixtureView[];
}

/** A lista já vem do jogo mais recente para o mais antigo: basta cortar quando o mês muda. */
function byMonth(views: FixtureView[]): Month[] {
  const months: Month[] = [];
  for (const view of views) {
    const key = `${view.month}-${view.year}`;
    if (months.at(-1)?.key !== key) months.push({ key, name: view.month, year: view.year, views: [] });
    months.at(-1)!.views.push(view);
  }
  return months;
}

/** Abertos de início: os meses mais recentes, até somar uns cinco jogos. */
function openAtFirst(months: Month[]): Set<string> {
  const open = new Set<string>();
  let shown = 0;
  for (const month of months) {
    if (shown >= 5) break;
    open.add(month.key);
    shown += month.views.length;
  }
  return open;
}

function MonthGroup({ month, open, onToggle }: { month: Month; open: boolean; onToggle: () => void }) {
  const panel = useId();
  const { views } = month;
  // Na fita, o mês corre da esquerda para a direita; na lista, o mais recente vem primeiro.
  const form = views
    .map((view) => view.result)
    .filter((result) => result !== null)
    .reverse();

  return (
    <li className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={onToggle}
          className={cn(
            "row-link grid w-full cursor-pointer items-center gap-x-4 gap-y-2.5 px-3 py-4 text-left md:px-4 md:py-5",
            "grid-cols-[minmax(0,1fr)_auto_1.5rem] [grid-template-areas:'mes_jogos_seta'_'fita_fita_seta']",
            "md:grid-cols-[13rem_minmax(0,1fr)_auto_1.5rem] md:[grid-template-areas:'mes_fita_jogos_seta']",
          )}
        >
          <span className="display-title text-xl text-ink [grid-area:mes] md:text-2xl">
            {month.name}
            <span className="ml-2 font-sans text-xs font-normal normal-case tracking-normal text-muted">{month.year}</span>
          </span>
          <FormStrip form={form} className="flex-wrap [grid-area:fita]" />
          <span className="text-xs text-muted [grid-area:jogos]">
            {views.length} {views.length === 1 ? "jogo" : "jogos"}
          </span>
          <ChevronDown
            aria-hidden
            className={cn(
              "h-5 w-5 justify-self-end text-ink-soft transition-transform duration-300 [grid-area:seta]",
              open && "rotate-180",
            )}
          />
        </button>
      </h3>
      <div id={panel} className="unfold" data-open={open}>
        <ol inert={!open}>
          {views.map((view) => (
            <FixtureRow key={view.fixture.id} view={view} />
          ))}
        </ol>
      </div>
    </li>
  );
}

/**
 * Os resultados da temporada: o resumo (vitórias, empates, derrotas, gols), que
 * também filtra a lista, e os jogos em meses que abrem e fecham.
 */
export function SeasonResults({
  results,
  competitions,
  title,
}: {
  results: FixtureView[];
  /** As competições que têm jogo na lista. */
  competitions: CompetitionOption[];
  /** "Temporada 2026" */
  title: string;
}) {
  const [competition, setCompetition] = useState(ALL);
  const [only, setOnly] = useState<FormResult | null>(null);
  // Os meses que a pessoa abriu ou fechou; os outros seguem a regra de abertura.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const inCompetition =
    competition === ALL ? results : results.filter((view) => view.competitionId === competition);
  const numbers = tally(inCompetition);
  const months = byMonth(only ? inCompetition.filter((view) => view.result === only) : inCompetition);
  const first = only ? new Set(months.map((month) => month.key)) : openAtFirst(months);

  function filter(change: () => void) {
    change();
    setToggled({});
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:items-start lg:gap-10">
      <aside aria-label="Resumo e filtros" className="lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1">
        <div className="border border-line bg-paper-muted p-5">
          <h3 className="font-display text-base font-bold text-ink">
            {title}
            <span className="font-sans text-sm font-normal text-muted">
              {" "}
              · {numbers.played} {numbers.played === 1 ? "jogo" : "jogos"}
            </span>
          </h3>

          {/* Com uma competição só, não há o que filtrar. */}
          {competitions.length > 1 ? (
            <Segmented
              label="Filtrar por competição"
              options={[{ value: ALL, label: "Todas" }, ...competitions.map(({ id, label }) => ({ value: id, label }))]}
              value={competition}
              onChange={(value) => filter(() => (setCompetition(value), setOnly(null)))}
              className="mt-4 flex-wrap gap-1.5"
              buttonClassName="px-3"
            />
          ) : null}

          <div aria-hidden className="grow-x mt-5 flex h-2.5 gap-0.5">
            {RESULTS.map(({ result, tone }) => (
              <span
                key={result}
                className={cn("transition-[flex-grow,opacity] duration-500 ease-out", tone, only && only !== result && "opacity-30")}
                style={{ flexGrow: numbers[result] }}
              />
            ))}
          </div>
          <div role="group" aria-label="Filtrar por resultado" className="mt-3 grid grid-cols-3 gap-1.5">
            {RESULTS.map(({ result, one, many, tone }, index) => {
              const value = numbers[result];
              const active = only === result;
              return (
                <button
                  key={result}
                  type="button"
                  aria-pressed={active}
                  disabled={value === 0}
                  onClick={() => filter(() => setOnly(active ? null : result))}
                  className={cn(
                    "border px-2 py-2.5 text-left transition-colors duration-300 enabled:cursor-pointer disabled:opacity-40",
                    active ? "border-ink-soft bg-paper" : "border-transparent enabled:hover:border-line enabled:hover:bg-paper",
                  )}
                >
                  <Count value={value} delay={index * 120} className="display-title block text-3xl text-ink" />
                  <span className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-soft">
                    <span aria-hidden className={cn("h-2 w-2 shrink-0", tone)} />
                    {value === 1 ? one : many}
                  </span>
                </button>
              );
            })}
          </div>

          {numbers.played > 0 ? (
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
              <div>
                <dt className="text-xs text-muted">Gols (pró e contra)</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
                  {numbers.scored} e {numbers.conceded}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Aproveitamento</dt>
                <dd className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
                  {Math.round(((3 * numbers.V + numbers.E) / (3 * numbers.played)) * 100)}%
                </dd>
              </div>
            </dl>
          ) : null}
        </div>
        <Link href="/tabela" className="btn btn-line mt-3 w-full max-lg:hidden">
          Ver a tabela
          <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
        </Link>
      </aside>

      <div>
        {only ? (
          <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-soft">
            Só as {RESULTS.find(({ result }) => result === only)?.many}
            <button
              type="button"
              onClick={() => filter(() => setOnly(null))}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-line px-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent"
            >
              <X aria-hidden className="h-3.5 w-3.5" />
              Ver todos os jogos
            </button>
          </p>
        ) : null}
        {/* A chave refaz a lista a cada filtro, e ela entra subindo de leve. */}
        <ol key={`${competition}-${only}`} className="swap-in border-t border-line">
          {months.map((month) => {
            const open = toggled[month.key] ?? first.has(month.key);
            return (
              <MonthGroup
                key={month.key}
                month={month}
                open={open}
                onToggle={() => setToggled({ ...toggled, [month.key]: !open })}
              />
            );
          })}
        </ol>
      </div>
    </div>
  );
}
