"use client";

import Link from "next/link";
import { useDemoClock } from "@/components/football/live/demo";
import { useRealLiveState } from "@/components/football/live/real";
import { cn } from "@/lib/cn";
import { TOTAL } from "@/lib/football/live";

export interface LiveNavInfo {
  fixtureId: number;
  kickoff: string;
  /** Com dados de exemplo, só a simulação liga o item (não há placar de verdade). */
  sample: boolean;
}

/**
 * Há jogo do Belo rolando agora? Com a API, pelo placar ao vivo (do apito
 * inicial ao final); com dados de exemplo, pela simulação ligada.
 */
export function useMatchIsLive(info: LiveNavInfo | null | undefined): boolean {
  const demo = useDemoClock();
  const real = useRealLiveState(info?.fixtureId ?? 0, info?.kickoff, Boolean(info && !info.sample));
  if (!info) return false;
  if (!info.sample) return real !== null && real.phase !== "fim";
  // Com o apito final a simulação continua ligada (mostra o "Encerrado"), mas o item sai do menu.
  return demo !== null && demo.fixtureId === info.fixtureId && demo.elapsed < TOTAL;
}

/**
 * Item "● AO VIVO" do menu: aparece só enquanto há jogo do Belo rolando e leva à
 * página do jogo.
 */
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
