"use client";

import { ArrowLeftRight } from "lucide-react";
import { SoccerBall } from "@/components/icons/SoccerBall";
import { PHASE_LABEL, type LiveState, type MatchEvent } from "@/lib/football/live";
import { useLiveState } from "@/components/football/live/demo";
import { cn } from "@/lib/cn";

/**
 * Mostra `live` enquanto a demonstração do jogo ao vivo estiver ligada para este
 * jogo e `children` (o conteúdo de sempre) no resto do tempo. O servidor sempre
 * entrega o conteúdo de sempre: a troca acontece no navegador, depois de
 * carregar, então as páginas seguem em cache.
 */
export function LiveSwap({
  fixtureId,
  kickoff,
  live,
  children,
}: {
  fixtureId: number;
  kickoff: string;
  live: React.ReactNode;
  children: React.ReactNode;
}) {
  // O lado do Belo não importa aqui: só se há jogo rolando (de verdade ou na simulação).
  return useLiveState(fixtureId, "home", kickoff) ? live : children;
}

/** "● AO VIVO 67'" — vira "INTERVALO" e "ENCERRADO" nas pausas e no fim. */
export function LivePill({
  state,
  tone = "dark",
  className,
}: {
  state: Pick<LiveState, "phase" | "clock">;
  /** "onRed": sobre fundo vermelho (barra do topo). */
  tone?: "dark" | "onRed";
  className?: string;
}) {
  const running = state.phase === "1T" || state.phase === "2T";
  const label = running ? "Ao vivo" : PHASE_LABEL[state.phase];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-1 font-display text-[0.7rem] font-bold uppercase leading-none tracking-[0.08em]",
          tone === "onRed" ? "bg-white text-accent-deep" : "bg-accent-deep text-white",
        )}
      >
        {running ? (
          <span aria-hidden className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
          </span>
        ) : null}
        {label}
      </span>
      {running ? (
        <span className="font-display text-sm font-bold tabular-nums">{state.clock}</span>
      ) : null}
    </span>
  );
}

/** Placar em linha ("2 × 1"). A chave muda a cada gol e dispara o brilho. */
export function ScoreInline({ score, className }: { score: [number, number]; className?: string }) {
  return (
    <span key={`${score[0]}-${score[1]}`} className={cn("live-score-pop inline-flex items-center tabular-nums", className)}>
      {score[0]}
      <span className="mx-1.5 font-normal opacity-70">×</span>
      {score[1]}
    </span>
  );
}

const EVENT_LABEL: Record<MatchEvent["type"], string> = {
  gol: "Gol",
  amarelo: "Cartão amarelo",
  vermelho: "Cartão vermelho",
  substituicao: "Substituição",
};

/** Marca do lance: bola (gol), cartão amarelo ou vermelho, ou setas de troca. */
export function EventMark({ type, className }: { type: MatchEvent["type"]; className?: string }) {
  return (
    <span title={EVENT_LABEL[type]} className={cn("inline-flex shrink-0 items-center justify-center", className)}>
      {type === "gol" ? (
        <SoccerBall className="h-4 w-4" />
      ) : type === "amarelo" ? (
        <span aria-hidden className="h-4 w-3 rounded-[2px] bg-amber-400" />
      ) : type === "vermelho" ? (
        <span aria-hidden className="h-4 w-3 rounded-[2px] bg-red-600 ring-1 ring-white/30" />
      ) : (
        <ArrowLeftRight aria-hidden className="h-4 w-4 text-muted" />
      )}
      <span className="sr-only">{EVENT_LABEL[type]}</span>
    </span>
  );
}

/** Texto curto de um lance: "Pedrinho (assist. Gabriel Sousa)" ou "Entra Fulano, sai Beltrano". */
export function eventText(event: MatchEvent): string {
  if (event.type === "substituicao") return `Entra ${event.player}, sai ${event.playerOut}`;
  if (event.type === "gol" && event.assist) return `${event.player} (assist. ${event.assist})`;
  return event.player;
}
