"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { Count } from "@/components/ui/Count";
import { Segmented } from "@/components/ui/Segmented";
import type { Scope } from "@/lib/estatisticas/data";
import { rankBy, type PlayerTotal, type Stat } from "@/lib/estatisticas/shared";
import { cn } from "@/lib/cn";

const number = (n: number) => n.toLocaleString("pt-BR");
const plural = (n: number, one: string, many: string) => `${number(n)} ${n === 1 ? one : many}`;
const DATE = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

const VIEWS: { stat: Stat; label: string; one: string; many: string }[] = [
  { stat: "goals", label: "Gols", one: "gol", many: "gols" },
  { stat: "assists", label: "Assistências", one: "assistência", many: "assistências" },
  { stat: "games", label: "Jogos", one: "jogo", many: "jogos" },
  { stat: "minutes", label: "Minutos", one: "minuto", many: "minutos" },
  { stat: "yellow", label: "Amarelos", one: "amarelo", many: "amarelos" },
  { stat: "red", label: "Vermelhos", one: "vermelho", many: "vermelhos" },
];
/** Quantos aparecem antes do "Ver todos". */
const SHORT = 10;
/** Esconder um ou dois não vale o botão. */
const SPARE = 3;

function Face({ player, className, px }: { player: PlayerTotal; className?: string; px: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-paper-muted font-display font-black text-ink",
        className,
      )}
    >
      <PlayerFace player={{ name: player.name, number: 0, photo: player.photo }} px={px} />
    </span>
  );
}

/** Um dos três líderes do alto da página, com quem divide a marca com ele. */
function Leader({ title, stat, players }: { title: string; stat: "goals" | "assists" | "minutes"; players: PlayerTotal[] }) {
  const ranking = rankBy(players, stat);
  const leader = ranking[0];
  if (!leader) return null;
  const view = VIEWS.find((v) => v.stat === stat)!;
  const tied = ranking.slice(1).filter((p) => p[stat] === leader[stat]).map((p) => p.name);
  const detail =
    stat === "minutes"
      ? `em ${plural(leader.games, "jogo", "jogos")}`
      : `em ${plural(leader.games, "jogo", "jogos")}, ${leader[stat] > 1 ? `um a cada ${number(Math.round(leader.minutes / leader[stat]))} minutos` : `${number(leader.minutes)} minutos em campo`}`;
  return (
    <article className="reveal flex min-w-0 items-center gap-5 py-7 md:flex-col md:items-start md:gap-6 md:px-8 md:py-9 md:first:pl-0 md:last:pr-0">
      <Face player={leader} className="h-20 w-20 text-2xl min-[360px]:h-24 min-[360px]:w-24 md:h-28 md:w-28" px={112} />
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-muted">{title}</h2>
        <p className="mt-0.5 font-display text-xl font-black leading-tight text-ink md:text-2xl">{leader.name}</p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="display-title text-5xl text-accent md:text-6xl">
            {leader[stat] < 1000 ? <Count value={leader[stat]} /> : number(leader[stat])}
          </span>
          <span className="font-display font-bold text-ink">{leader[stat] === 1 ? view.one : view.many}</span>
        </p>
        <p className="mt-2 text-sm text-ink-soft">{detail}</p>
        {tied.length > 0 && tied.length < 4 ? (
          <p className="mt-1 text-sm text-muted">Mesma marca de {new Intl.ListFormat("pt-BR").format(tied)}</p>
        ) : null}
      </div>
    </article>
  );
}

/** As estatísticas da temporada: os líderes e o ranking, que troca na hora, sem ir ao servidor. */
export function StatsView({ season, scopes }: { season: number; scopes: Scope[] }) {
  const [scopeId, setScopeId] = useState(scopes[0].id);
  const [stat, setStat] = useState<Stat>("goals");
  const [all, setAll] = useState(false);
  const scope = scopes.find((s) => s.id === scopeId) ?? scopes[0];
  const { players } = scope;
  const views = VIEWS.filter((v) => players.some((p) => p[v.stat] > 0));
  const view = views.find((v) => v.stat === stat) ?? views[0];
  if (!view) return null;
  const ranking = rankBy(players, view.stat);
  const top = ranking[0][view.stat];
  const long = ranking.length > SHORT + SPARE;
  const shown = all || !long ? ranking : ranking.slice(0, SHORT);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 md:mt-10">
        {scopes.length > 1 ? (
          <Segmented
            label="Competição"
            options={scopes.map((s) => ({ value: s.id, label: s.label }))}
            value={scope.id}
            onChange={setScopeId}
            className="no-scrollbar -mx-4 max-w-[100vw] gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
          />
        ) : null}
        <p className="text-sm text-ink-soft">
          <strong className="text-ink">
            {scope.id === "todas" ? `Temporada ${season}` : `${scope.label} ${season}`}
          </strong>
          , números até {DATE.format(new Date(`${scope.until}T00:00:00Z`))}
        </p>
      </div>

      <div
        key={scope.id}
        className="mt-5 grid grid-cols-[minmax(0,1fr)] divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        <Leader title="Artilheiro" stat="goals" players={players} />
        <Leader title="Líder de assistências" stat="assists" players={players} />
        <Leader title="Quem mais ficou em campo" stat="minutes" players={players} />
      </div>

      <section aria-label="Ranking" className="mt-14">
        <h2 className="display-title text-3xl text-ink md:text-4xl">
          Jogador por jogador<span className="text-accent">.</span>
        </h2>
        <Segmented
          label="Ordenar por"
          options={views.map((v) => ({ value: v.stat, label: v.label }))}
          value={view.stat}
          onChange={(next) => {
            setStat(next);
            setAll(false);
          }}
          className="no-scrollbar -mx-4 mt-6 gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
        />

        <ol key={`${scope.id}-${view.stat}`} className="swap-in mt-6 divide-y divide-line border-y border-line">
          {shown.map((player) => {
            // Empatados dividem a posição, como numa tabela de artilharia.
            const place = ranking.findIndex((p) => p[view.stat] === player[view.stat]) + 1;
            return (
              <li
                key={player.key}
                className="grid grid-cols-[1.5rem_2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 py-3 md:grid-cols-[2rem_3rem_14rem_minmax(0,1fr)_7rem] md:gap-x-5"
              >
                <span className="text-center font-display text-sm font-bold tabular-nums text-muted">{place}</span>
                <Face player={player} className="h-11 w-11 text-sm md:h-12 md:w-12" px={48} />
                <span className="min-w-0">
                  <span className="block font-display font-bold leading-tight text-ink">{player.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {view.stat === "games" || view.stat === "minutes"
                      ? [plural(player.goals, "gol", "gols"), plural(player.assists, "assistência", "assistências")].join(" · ")
                      : [plural(player.games, "jogo", "jogos"), `${number(player.minutes)} min`].join(" · ")}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="order-last col-span-2 col-start-3 mt-2 h-1.5 bg-paper-muted md:order-none md:col-span-1 md:col-start-auto md:mt-0 md:h-2.5"
                >
                  <span
                    className="block h-full bg-accent-deep"
                    style={{ width: `${Math.max(2, (player[view.stat] / top) * 100)}%` }}
                  />
                </span>
                <span className="text-right">
                  <span className="font-display text-xl font-black tabular-nums text-ink">{number(player[view.stat])}</span>
                  <span className="sr-only md:not-sr-only md:ml-1.5 md:text-xs md:text-muted">
                    {view.stat === "minutes" ? "min" : player[view.stat] === 1 ? view.one : view.many}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>

        {long ? (
          <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="btn btn-line mt-6 max-sm:w-full">
            {all ? "Ver só os primeiros" : `Ver todos os ${ranking.length}`}
            <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform", all && "rotate-180")} />
          </button>
        ) : null}
      </section>
    </>
  );
}
