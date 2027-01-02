"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Face, VIEWS, number, plural, type StatView } from "@/components/estatisticas/parts";
import type { PlayerTotal } from "@/lib/estatisticas/shared";
import { cn } from "@/lib/cn";

// No servidor não há o que medir; useLayoutEffect ali só gera aviso.
const useMeasure = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Acima disto os blocos ficariam finos demais para contar: vira barra inteira. */
const MAX_BLOCKS = 40;
/** O rosto na ponta da barra, com o respiro: ele não cobre nenhum bloco. */
const FACE = "3.125rem";
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A barra: um bloco para cada gol, passe ou jogo; cartõezinhos nos cartões; inteira nos minutos. */
function Bar({ player, view, top, first, grown, order }: {
  player: PlayerTotal;
  view: StatView;
  top: number;
  first: boolean;
  grown: boolean;
  order: number;
}) {
  const value = player[view.stat];
  const card = view.stat === "yellow" || view.stat === "red";
  const blocks = view.stat === "minutes" || value > MAX_BLOCKS ? 1 : value;
  const share = grown ? value / top : 0;
  return (
    <span aria-hidden className="relative block h-11">
      <span
        className="absolute inset-y-0 left-0 block transition-[width] duration-700 motion-reduce:transition-none"
        style={{
          width: card ? undefined : `calc(${FACE} + (100% - ${FACE}) * ${share})`,
          transitionTimingFunction: EASE,
          transitionDelay: `${Math.min(order, 10) * 35}ms`,
        }}
      >
        <span className={cn("flex h-full items-center", card ? "gap-1.5" : "gap-[3px] pr-[3.125rem]")}>
          {Array.from({ length: blocks }, (_, i) => (
            <span
              key={i}
              className={cn(
                "transition-colors duration-500",
                card
                  ? cn("h-8 w-[1.375rem] rounded-[3px]", view.stat === "yellow" ? "bg-[#f2c230]" : "bg-accent")
                  : cn("h-7 min-w-0 flex-1", first ? "bg-accent" : "bg-white/22 group-hover:bg-white/40 group-aria-expanded:bg-white/40"),
              )}
            />
          ))}
          {card ? <Face player={player} className="ml-1.5 h-11 w-11 text-sm" px={44} /> : null}
        </span>
        {card ? null : (
          <Face
            player={player}
            className={cn("absolute right-0 top-0 h-11 w-11 text-sm", first && "border-2 border-accent")}
            px={44}
          />
        )}
      </span>
    </span>
  );
}

/** A ficha que abre ao tocar: todos os números e o peso dele nos gols do time. */
function Sheet({ player, teamGoals }: { player: PlayerTotal; teamGoals: number }) {
  const part = player.goals + player.assists;
  const facts = [
    player.goals > 1 && `Um gol a cada ${number(Math.round(player.minutes / player.goals))} minutos`,
    part > 0 && teamGoals > 0 && `Participou de ${Math.round((part / teamGoals) * 100)}% dos gols`,
    player.games > 1 && `${Math.round(player.minutes / player.games)} minutos por jogo`,
  ].filter(Boolean);
  return (
    <div className="swap-in pb-7 pt-1 md:pl-14">
      <dl className="grid grid-cols-3 gap-px bg-line sm:grid-cols-6">
        {VIEWS.map(({ stat, label }) => (
          <div key={stat} className="flex flex-col-reverse bg-paper-muted px-3 py-3.5 md:px-4">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-display text-2xl font-black tabular-nums text-ink">{number(player[stat])}</dd>
          </div>
        ))}
      </dl>
      {facts.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-soft">
          {facts.map((fact) => (
            <li key={String(fact)}>{fact}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** O ranking em forma de corrida: ao trocar a estatística, cada um vai para o seu novo lugar. */
export function StatsRace({ shown, ranking, view, scopeId, teamGoals }: {
  shown: PlayerTotal[];
  /** A lista inteira, para a posição e a medida das barras. */
  ranking: PlayerTotal[];
  view: StatView;
  scopeId: string;
  /** Gols de todos os jogadores do recorte. */
  teamGoals: number;
}) {
  const list = useRef<HTMLOListElement>(null);
  const places = useRef(new Map<string, number>());
  const race = `${scopeId}-${view.stat}`;
  const lastRace = useRef(race);
  const [grown, setGrown] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const top = ranking[0][view.stat];

  // As barras crescem quando o ranking entra na tela.
  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setGrown(true);
      watcher.disconnect();
    });
    watcher.observe(root);
    return () => watcher.disconnect();
  }, []);

  // Cada linha sai de onde estava e desliza até o lugar novo.
  useMeasure(() => {
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    const now = new Map(rows.map((row) => [row.dataset.key!, row.offsetTop]));
    if (lastRace.current !== race && !calm()) {
      for (const row of rows) {
        const before = places.current.get(row.dataset.key!);
        const moved = before === undefined ? 0 : before - row.offsetTop;
        if (before === undefined) row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: EASE });
        else if (moved) {
          row.animate([{ transform: `translateY(${moved}px)` }, { transform: "none" }], { duration: 650, easing: EASE });
        }
      }
    }
    lastRace.current = race;
    places.current = now;
  });

  return (
    <ol ref={list} className="relative mt-7">
      {shown.map((player, i) => {
        // Empatados dividem a posição, como numa tabela de artilharia.
        const place = ranking.findIndex((p) => p[view.stat] === player[view.stat]) + 1;
        const expanded = open === player.key;
        const value = player[view.stat];
        return (
          <li key={player.key} data-key={player.key} className="border-t border-line bg-paper last:border-b">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : player.key)}
              className="group grid w-full cursor-pointer grid-cols-[2rem_minmax(0,1fr)_auto_1rem] items-center gap-x-3 gap-y-2 py-4 text-left md:grid-cols-[2.25rem_13rem_minmax(0,1fr)_6.5rem_1rem] md:gap-x-5 md:py-3.5"
            >
              <span
                className={cn(
                  "font-display text-2xl font-black tabular-nums md:text-3xl",
                  place === 1 ? "text-accent" : "text-white/35",
                )}
              >
                {place}
                <span className="sr-only">º lugar</span>
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-bold leading-tight text-ink md:text-lg">{player.name}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {view.stat === "games" || view.stat === "minutes"
                    ? [plural(player.goals, "gol", "gols"), plural(player.assists, "assistência", "assistências")].join(" · ")
                    : [plural(player.games, "jogo", "jogos"), `${number(player.minutes)} min`].join(" · ")}
                </span>
              </span>
              <span className="order-last col-span-4 md:order-none md:col-span-1">
                <Bar player={player} view={view} top={top} first={place === 1} grown={grown} order={i} />
              </span>
              <span className="text-right">
                <span className="block font-display text-2xl font-black leading-none tabular-nums text-ink md:text-3xl">
                  {number(value)}
                </span>
                <span className="mt-1 block text-xs text-muted">{value === 1 ? view.one : view.many}</span>
              </span>
              <ChevronDown
                aria-hidden
                className="h-4 w-4 text-muted transition-transform duration-300 group-hover:text-ink group-aria-expanded:rotate-180"
              />
            </button>
            {expanded ? <Sheet player={player} teamGoals={teamGoals} /> : null}
          </li>
        );
      })}
    </ol>
  );
}
