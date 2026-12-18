"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useDemoClock } from "@/components/football/live/demo";
import { cn } from "@/lib/cn";
import { TOTAL } from "@/lib/football/live";

/** Duração da janela em que um jogo conta como "rolando" pelo relógio (apito + 2 horas). */
const MATCH_WINDOW_MS = 2 * 60 * 60 * 1000;
const TICK_MS = 30_000;

function subscribe(callback: () => void) {
  const id = setInterval(callback, TICK_MS);
  return () => clearInterval(id);
}
const getNow = () => Math.floor(Date.now() / TICK_MS) * TICK_MS;

export interface LiveNavInfo {
  fixtureId: number;
  kickoff: string;
  /** Com dados de exemplo, só a simulação liga o item (não há placar de verdade). */
  sample: boolean;
}

/**
 * Item "● AO VIVO" do menu: aparece só enquanto há jogo do Belo rolando e leva à
 * página do jogo. Com a API, vale o relógio (do apito até o fim da partida);
 * enquanto os dados são de exemplo, aparece quando a simulação está ligada.
 */
/** Há jogo do Belo rolando agora? (pelo relógio com a API; pela simulação com dados de exemplo) */
export function useMatchIsLive(info: LiveNavInfo | null | undefined): boolean {
  const demo = useDemoClock();
  const now = useSyncExternalStore(subscribe, getNow, () => null);
  if (!info) return false;
  const kickoff = Date.parse(info.kickoff);
  const byClock = !info.sample && now !== null && now >= kickoff && now < kickoff + MATCH_WINDOW_MS;
  // Com o apito final a simulação continua ligada (mostra o "Encerrado"), mas o item sai do menu.
  const byDemo = demo !== null && demo.fixtureId === info.fixtureId && demo.elapsed < TOTAL;
  return byDemo || byClock;
}

export function LiveNavLink({
  info,
  variant,
  onNavigate,
}: {
  info: LiveNavInfo;
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const live = useMatchIsLive(info);
  if (!live) return null;

  const dot = (
    <span aria-hidden className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
    </span>
  );

  if (variant === "mobile") {
    return (
      <Link
        href={`/jogo/${info.fixtureId}`}
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-sm border border-accent-deep/60 bg-accent-deep/15 px-2 py-2.5 transition-colors hover:bg-accent-deep/25"
      >
        {dot}
        <span className="block text-sm font-bold uppercase tracking-[0.08em] text-ink">Ao vivo</span>
        <span className="text-xs text-muted">Acompanhe o jogo do Belo</span>
      </Link>
    );
  }

  return (
    <Link
      href={`/jogo/${info.fixtureId}`}
      className={cn(
        "nav-underline flex shrink-0 items-center gap-2 whitespace-nowrap py-1 font-display text-[0.95rem] font-bold uppercase tracking-[0.06em] text-ink",
      )}
    >
      {dot}
      Ao vivo
    </Link>
  );
}
