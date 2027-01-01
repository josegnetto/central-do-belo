"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLiveState } from "@/components/football/live/demo";
import { condensed } from "@/components/football/live/fonts";
import { MatchHero } from "@/components/football/live/MatchHero";
import { MatchLineups } from "@/components/football/live/MatchLineups";
import { MatchStats } from "@/components/football/live/MatchStats";
import { MatchTimeline } from "@/components/football/live/MatchTimeline";
import type { LiveFixtureProps, MatchHubProps } from "@/components/football/live/types";
import { TeamCrest } from "@/components/football/TeamCrest";
import { PHASE_LABEL, isRunning, type LiveState } from "@/lib/football/live";
import { cn } from "@/lib/cn";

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
 * Ao lado (embaixo, no celular), os jogos em volta deste (`aside`).
 */
export function MatchHub({
  title,
  breadcrumbs,
  notice,
  below,
  aside,
  ...props
}: MatchHubProps & {
  title: string;
  breadcrumbs: React.ReactNode;
  notice: React.ReactNode;
  /** Embaixo das escalações, na mesma coluna. */
  below: React.ReactNode;
  aside: React.ReactNode;
}) {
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
  // Jogo antigo de que a fonte só tem o placar: as matérias e os outros jogos ocupam a largura toda.
  const bare = !live && finished && !props.official && !props.crowd;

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
      <MatchHero props={props} live={live} breadcrumbs={breadcrumbs} heroRef={heroRef} />
      {live ? <StickyScore live={live} fixture={props.fixture} visible={stuck} /> : null}

      <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 md:px-6 md:pt-12">
        {notice}

        <div className={cn("grid gap-x-12 gap-y-14", !bare && "lg:grid-cols-[minmax(0,1fr)_20rem]")}>
          {bare ? (
            below
          ) : (
            <div className="grid min-w-0 gap-y-14 self-start">
              {live ? (
                <div className="min-w-0">
                  <div
                    ref={tabsRef}
                    role="tablist"
                    aria-label="Seções do jogo"
                    className="no-scrollbar flex scroll-mt-32 gap-4 overflow-x-auto border-b border-line min-[380px]:gap-5 sm:gap-6 md:gap-10"
                  >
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
                          "relative shrink-0 pb-3 font-condensed text-[1.35rem] uppercase transition-colors sm:text-2xl md:text-3xl",
                          "after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 aria-selected:after:scale-x-100 motion-reduce:after:transition-none",
                          current === t.id ? "text-ink" : "text-muted hover:text-ink",
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div
                    key={current}
                    id={`painel-${current}`}
                    role="tabpanel"
                    aria-labelledby={`aba-${current}`}
                    className="swap-in mt-7"
                  >
                    {current === "lances" ? (
                      <MatchTimeline live={live} fixture={props.fixture} />
                    ) : current === "estatisticas" && stats ? (
                      <MatchStats stats={stats} fixture={props.fixture} />
                    ) : (
                      <MatchLineups props={props} finished={finished} />
                    )}
                  </div>
                </div>
              ) : (
                <section id="escalacoes" aria-labelledby="titulo-escalacoes" className="min-w-0 scroll-mt-28">
                  <h2 id="titulo-escalacoes" className="font-condensed text-5xl uppercase leading-none text-ink md:text-6xl">
                    Escalações<span className="text-accent">.</span>
                  </h2>
                  <div className="mt-7">
                    <MatchLineups props={props} finished={finished} />
                  </div>
                </section>
              )}
              {below}
            </div>
          )}

          {/* Mais curta que o lance a lance: acompanha a rolagem depois que o fim dela aparece. */}
          <aside
            aria-label="Outros jogos do Belo"
            className={cn("@container min-w-0", !bare && "lg:sticky lg:bottom-10 lg:self-end")}
          >
            {aside}
          </aside>
        </div>
      </div>
    </div>
  );
}
