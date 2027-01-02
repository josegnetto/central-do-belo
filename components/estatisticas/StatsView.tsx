"use client";

import { useRef, useState } from "react";
import { ArrowDown, ChevronDown } from "lucide-react";
import { Face, VIEWS, number, plural } from "@/components/estatisticas/parts";
import { StatsRace } from "@/components/estatisticas/StatsRace";
import { Count } from "@/components/ui/Count";
import { Segmented } from "@/components/ui/Segmented";
import type { Scope } from "@/lib/estatisticas/data";
import { rankBy, type PlayerTotal, type Stat } from "@/lib/estatisticas/shared";
import { cn } from "@/lib/cn";

const DATE = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

/** Quantos aparecem antes do "Ver todos". */
const SHORT = 10;
/** Esconder um ou dois não vale o botão. */
const SPARE = 3;

/** Os três líderes do alto da página e o que o anel em volta da foto mede. */
const LEADERS: { title: string; stat: "goals" | "assists" | "minutes"; ring: string }[] = [
  { title: "Artilheiro", stat: "goals", ring: "dos gols do elenco" },
  { title: "Líder de assistências", stat: "assists", ring: "das assistências do elenco" },
  { title: "Quem mais ficou em campo", stat: "minutes", ring: "do tempo de jogo do time" },
];

/** A parte do time que é dele, desenhada em volta da foto. */
function Ring({ share }: { share: number }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
      <circle cx="50" cy="50" r="47" fill="none" strokeWidth="5" className="stroke-white/12" />
      <circle
        cx="50"
        cy="50"
        r="47"
        fill="none"
        strokeWidth="5"
        pathLength={100}
        strokeDasharray={`${share * 100} 100`}
        className="stats-ring stroke-accent"
      />
    </svg>
  );
}

function Leader({ title, stat, ring, players, onSee }: (typeof LEADERS)[number] & {
  players: PlayerTotal[];
  onSee: (stat: Stat) => void;
}) {
  const ranking = rankBy(players, stat);
  const leader = ranking[0];
  if (!leader) return null;
  const view = VIEWS.find((v) => v.stat === stat)!;
  const tied = ranking.slice(1).filter((p) => p[stat] === leader[stat]).map((p) => p.name);
  const all = players.reduce((sum, p) => sum + p[stat], 0);
  // São 11 em campo: o tempo de jogo é a soma dos minutos dividida por 11.
  const share = Math.min(1, leader[stat] / (stat === "minutes" ? all / 11 : all));
  return (
    <button
      type="button"
      onClick={() => onSee(stat)}
      className="reveal group flex min-w-0 cursor-pointer items-center gap-5 py-7 text-left md:flex-col md:items-start md:gap-7 md:px-8 md:py-9 md:first:pl-0 md:last:pr-0"
    >
      <span className="relative flex h-24 w-24 shrink-0 items-center justify-center min-[360px]:h-28 min-[360px]:w-28 md:h-36 md:w-36">
        <Ring share={share} />
        <Face player={leader} className="h-[82%] w-[82%] border-0 text-2xl" px={118} />
      </span>
      <span className="block min-w-0">
        <span className="block text-sm font-semibold text-muted">{title}</span>
        <span className="mt-0.5 block font-display text-xl font-black leading-tight text-ink md:text-2xl">{leader.name}</span>
        <span className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="display-title text-5xl text-accent md:text-6xl">
            {leader[stat] < 1000 ? <Count value={leader[stat]} /> : number(leader[stat])}
          </span>
          <span className="font-display font-bold text-ink">{leader[stat] === 1 ? view.one : view.many}</span>
        </span>
        <span className="mt-2 block text-sm text-ink-soft">
          <strong className="text-ink">{Math.round(share * 100)}%</strong> {ring}, em {plural(leader.games, "jogo", "jogos")}
        </span>
        {tied.length > 0 && tied.length < 4 ? (
          <span className="mt-1 block text-sm text-muted">Mesma marca de {new Intl.ListFormat("pt-BR").format(tied)}</span>
        ) : null}
        <span className="mt-3 hidden items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors group-hover:text-accent md:inline-flex">
          Ver ranking
          <ArrowDown aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
        </span>
      </span>
    </button>
  );
}

/** As estatísticas da temporada: os líderes e o ranking, que troca na hora, sem ir ao servidor. */
export function StatsView({ season, scopes }: { season: number; scopes: Scope[] }) {
  const ranks = useRef<HTMLElement>(null);
  const [scopeId, setScopeId] = useState(scopes[0].id);
  const [stat, setStat] = useState<Stat>("goals");
  const [all, setAll] = useState(false);
  const scope = scopes.find((s) => s.id === scopeId) ?? scopes[0];
  const { players } = scope;
  const views = VIEWS.filter((v) => players.some((p) => p[v.stat] > 0));
  const view = views.find((v) => v.stat === stat) ?? views[0];
  if (!view) return null;
  const ranking = rankBy(players, view.stat);
  const long = ranking.length > SHORT + SPARE;
  const shown = all || !long ? ranking : ranking.slice(0, SHORT);

  function choose(next: Stat) {
    setStat(next);
    setAll(false);
  }
  function see(next: Stat) {
    choose(next);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ranks.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }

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
        {LEADERS.map((leader) => (
          <Leader key={leader.stat} {...leader} players={players} onSee={see} />
        ))}
      </div>

      <section ref={ranks} aria-label="Ranking" className="mt-14 scroll-mt-36">
        <h2 className="display-title text-3xl text-ink md:text-4xl">
          Jogador por jogador<span className="text-accent">.</span>
        </h2>
        <p className="mt-2 text-sm text-muted">Toque num jogador para abrir a ficha dele.</p>
        <Segmented
          label="Ordenar por"
          options={views.map((v) => ({ value: v.stat, label: v.label }))}
          value={view.stat}
          onChange={choose}
          className="no-scrollbar -mx-4 mt-5 gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
        />
        <StatsRace
          shown={shown}
          ranking={ranking}
          view={view}
          scopeId={scope.id}
          teamGoals={players.reduce((sum, p) => sum + p.goals, 0)}
        />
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
