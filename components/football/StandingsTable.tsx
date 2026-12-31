"use client";

import Link from "@/components/ui/SiteLink";
import { Fragment, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { RESULT_LABEL, RESULT_TONE } from "@/components/football/result-style";
import { goalDiff, type VersusMatch } from "@/lib/football/campaign";
import { isBotafogo } from "@/lib/football/fixture";
import type { FormResult, StandingRow, StandingZone } from "@/lib/football/types";
import { cn } from "@/lib/cn";

/** Na linha de outro time, "vitória" sozinha não diz de quem: aqui o resultado leva o nome do Belo. */
const VERSUS_LABEL: Record<FormResult, string> = { V: "Belo venceu", E: "Empate", D: "Belo perdeu" };

const ZONE_BAR: Record<StandingZone["kind"], string> = {
  classificacao: "bg-emerald-500",
  rebaixamento: "bg-accent",
};

function zoneFor(position: number, zones: StandingZone[]) {
  return zones.find((zone) => position >= zone.from && position <= zone.to);
}

/** Os últimos resultados, do mais antigo para o mais recente: V, E ou D em quadradinhos. */
export function FormStrip({ form, className }: { form: FormResult[]; className?: string }) {
  if (form.length === 0) return <span className="text-muted">—</span>;
  return (
    <span className={cn("flex items-center gap-1", className)}>
      {form.map((result, index) => (
        <span
          key={index}
          aria-hidden
          title={RESULT_LABEL[result]}
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-[3px] font-display text-[0.65rem] font-bold leading-none",
            RESULT_TONE[result],
          )}
        >
          {result}
        </span>
      ))}
      <span className="sr-only">{form.map((result) => RESULT_LABEL[result].toLowerCase()).join(", ")}</span>
    </span>
  );
}

/** O que a linha mostra ao abrir: os números que não couberam e os jogos contra o Belo. */
function RowDetails({ row, season, versus }: { row: StandingRow; season: number; versus: VersusMatch[] }) {
  const belo = isBotafogo(row.team);
  const numbers = [
    { label: "Empates", value: row.drawn, hide: "sm:hidden" },
    { label: "Derrotas", value: row.lost, hide: "sm:hidden" },
    { label: "Gols pró", value: row.goalsFor, hide: "md:hidden" },
    { label: "Gols contra", value: row.goalsAgainst, hide: "md:hidden" },
  ];

  return (
    <div className="flex flex-col gap-5 px-4 pb-5 pt-1 sm:pl-12 md:flex-row md:gap-10">
      <dl className="flex flex-wrap gap-x-6 gap-y-3 lg:hidden">
        {numbers.map((item) => (
          <div key={item.label} className={item.hide}>
            <dt className="text-xs text-muted">{item.label}</dt>
            <dd className="mt-0.5 font-display text-lg font-bold text-ink">{item.value}</dd>
          </div>
        ))}
        <div>
          <dt className="text-xs text-muted">Últimos jogos</dt>
          <dd className="mt-1.5">
            <FormStrip form={row.form} />
          </dd>
        </div>
      </dl>

      {belo ? null : (
        <div className="min-w-0 md:flex-1">
          <p className="text-xs text-muted">Contra o Belo em {season}</p>
          {versus.length > 0 ? (
            <ul className="mt-1.5 flex flex-col">
              {versus.map((match) => (
                <li key={match.id}>
                  <Link
                    href={`/jogo/${match.id}`}
                    className="group flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5 text-sm text-ink-soft transition-colors hover:text-accent"
                  >
                    <span
                      className={cn(
                        "rounded-[3px] px-1.5 py-0.5 font-display text-[0.7rem] font-bold",
                        RESULT_TONE[match.result],
                      )}
                    >
                      {VERSUS_LABEL[match.result]}
                    </span>
                    <span className="font-semibold text-ink transition-colors group-hover:text-accent">
                      {match.home} {match.score[0]} × {match.score[1]} {match.away}
                    </span>
                    {match.round ? <span className="text-xs text-muted">{match.round}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-ink-soft">Os dois não se enfrentaram.</p>
          )}
        </div>
      )}
    </div>
  );
}

const HEAD = "px-1.5 py-3 text-center font-semibold sm:px-2";
const CELL = "px-1.5 py-3 text-center text-ink-soft sm:px-2";

/**
 * Classificação completa. No celular ficam só pontos, jogos, vitórias e saldo,
 * que é o que decide a posição; o resto aparece a partir do tablet ou ao tocar
 * na linha, que abre também os jogos daquele time contra o Belo.
 */
export function StandingsTable({
  rows,
  zones,
  season,
  caption,
  versus = {},
}: {
  rows: StandingRow[];
  zones: StandingZone[];
  season: number;
  caption: string;
  /** Os jogos do Belo contra cada adversário nesta edição (ver versusByOpponent). */
  versus?: Record<string, VersusMatch[]>;
}) {
  const [open, setOpen] = useState<number | null>(null);
  // O miolo de cada linha só é montado quando alguém a abre, e fica para fechar com animação.
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set());
  const id = useId();

  return (
    <div>
      <div className="overflow-x-auto border border-line">
        <table className="w-full border-collapse text-sm tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-paper-muted text-xs text-muted">
              <th scope="col" className="w-8 py-3 pl-3 text-left font-semibold sm:w-10 sm:pl-4">
                #
              </th>
              <th scope="col" className="py-3 pl-2 text-left font-semibold">
                Time
              </th>
              <th scope="col" className="px-1.5 py-3 text-center font-bold text-ink sm:px-2" title="Pontos">
                P
              </th>
              <th scope="col" className={HEAD} title="Jogos">
                J
              </th>
              <th scope="col" className={HEAD} title="Vitórias">
                V
              </th>
              <th scope="col" className={cn(HEAD, "hidden sm:table-cell")} title="Empates">
                E
              </th>
              <th scope="col" className={cn(HEAD, "hidden sm:table-cell")} title="Derrotas">
                D
              </th>
              <th scope="col" className={cn(HEAD, "hidden md:table-cell")} title="Gols pró">
                GP
              </th>
              <th scope="col" className={cn(HEAD, "hidden md:table-cell")} title="Gols contra">
                GC
              </th>
              <th scope="col" className={HEAD} title="Saldo de gols">
                SG
              </th>
              <th scope="col" className="hidden py-3 pl-3 text-left font-semibold lg:table-cell">
                Últimos jogos
              </th>
              <th scope="col" className="w-8 py-3 sm:w-10">
                <span className="sr-only">Mais números</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const zone = zoneFor(row.position, zones);
              const belo = isBotafogo(row.team);
              const expanded = open === row.team.id;
              const panel = `${id}-${row.team.id}`;
              const toggle = () => {
                setOpen(expanded ? null : row.team.id);
                setSeen((before) => new Set(before).add(row.team.id));
              };
              return (
                <Fragment key={row.team.id}>
                  {/* O toque vale na linha toda; pelo teclado, no botão da ponta. */}
                  <tr
                    onClick={toggle}
                    className={cn(
                      "group/linha cursor-pointer border-t border-line transition-colors duration-200 first:border-t-0",
                      belo
                        ? "bg-accent/12 hover:bg-accent/20"
                        : cn(expanded || index % 2 ? "bg-paper-muted/40" : "", "hover:bg-paper-muted"),
                      // Na tela larga nada fica escondido na linha do Belo: não há o que abrir.
                      belo && "lg:cursor-default",
                    )}
                  >
                    <td className="relative py-3 pl-3 font-display text-[0.95rem] font-bold text-ink sm:pl-4">
                      {zone ? (
                        <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", ZONE_BAR[zone.kind])} />
                      ) : null}
                      {row.position}
                      {zone ? <span className="sr-only"> ({zone.label})</span> : null}
                    </td>
                    <th scope="row" className="max-w-0 py-3 pl-2 text-left font-normal max-sm:w-full sm:max-w-none">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <TeamCrest
                          team={row.team}
                          size="sm"
                          className="transition-transform duration-300 group-hover/linha:scale-115"
                        />
                        <span className={cn("truncate", belo ? "font-bold text-ink" : "text-ink-soft")}>
                          {row.team.name}
                        </span>
                      </span>
                    </th>
                    <td className="px-1.5 py-3 text-center font-display text-[0.95rem] font-bold text-ink sm:px-2">{row.points}</td>
                    <td className={CELL}>{row.played}</td>
                    <td className={CELL}>{row.won}</td>
                    <td className={cn(CELL, "hidden sm:table-cell")}>{row.drawn}</td>
                    <td className={cn(CELL, "hidden sm:table-cell")}>{row.lost}</td>
                    <td className={cn(CELL, "hidden md:table-cell")}>{row.goalsFor}</td>
                    <td className={cn(CELL, "hidden md:table-cell")}>{row.goalsAgainst}</td>
                    <td className={CELL}>{goalDiff(row)}</td>
                    <td className="hidden py-3 pl-3 lg:table-cell">
                      <FormStrip form={row.form} />
                    </td>
                    <td className="py-1.5 pr-1 text-right sm:pr-2">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={panel}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggle();
                        }}
                        className={cn(
                          "inline-flex h-9 w-8 items-center justify-center rounded-full text-muted transition-colors group-hover/linha:text-ink",
                          belo && "lg:hidden",
                        )}
                      >
                        <span className="sr-only">Mais sobre {row.team.name}</span>
                        <ChevronDown
                          aria-hidden
                          className={cn(
                            "h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                            expanded && "rotate-180",
                          )}
                        />
                      </button>
                    </td>
                  </tr>
                  <tr className={cn(belo ? "bg-accent/12 lg:hidden" : "bg-paper-muted/40")}>
                    <td colSpan={12} className="p-0">
                      <div id={panel} className="unfold" data-open={expanded} inert={!expanded}>
                        <div>
                          {seen.has(row.team.id) ? (
                            <RowDetails row={row} season={season} versus={versus[row.team.name] ?? []} />
                          ) : null}
                        </div>
                      </div>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
        {zones.map((zone) => (
          <li key={zone.label} className="flex items-center gap-2">
            <span aria-hidden className={cn("h-3 w-1", ZONE_BAR[zone.kind])} />
            {zone.label} ({zone.from}º ao {zone.to}º)
          </li>
        ))}
        <li className="sm:hidden">P pontos · J jogos · V vitórias · SG saldo de gols</li>
      </ul>
    </div>
  );
}
