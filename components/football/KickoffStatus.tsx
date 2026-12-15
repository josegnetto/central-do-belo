"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

const TICK_MS = 30_000;
const MATCH_WINDOW_MS = 2 * 60 * 60 * 1000;

function subscribe(callback: () => void) {
  const id = setInterval(callback, TICK_MS);
  return () => clearInterval(id);
}

// Arredondado ao intervalo do relógio: o React exige que a leitura devolva o
// mesmo valor enquanto nada mudou.
const getSnapshot = () => Math.floor(Date.now() / TICK_MS) * TICK_MS;
const getServerSnapshot = () => null;

function describe(kickoff: number, now: number): { text: string; live: boolean } {
  const diff = kickoff - now;
  if (diff > 0) {
    const minutes = Math.ceil(diff / 60_000);
    if (minutes < 60) return { text: `Começa em ${minutes} min`, live: false };
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      const rest = minutes % 60;
      return { text: `Começa em ${hours}h${rest ? String(rest).padStart(2, "0") : ""}`, live: false };
    }
    const days = Math.round(hours / 24);
    return { text: `Faltam ${days} ${days === 1 ? "dia" : "dias"}`, live: false };
  }
  if (now < kickoff + MATCH_WINDOW_MS) return { text: "Bola rolando", live: true };
  return { text: "Encerrado", live: false };
}

/**
 * Contagem para o início do jogo, calculada no navegador e atualizada a cada
 * 30 segundos. No servidor não renderiza nada: a página sai em cache e um
 * "começa em 2h" gravado nela ficaria errado minutos depois.
 */
export function KickoffStatus({ kickoff, className }: { kickoff: string; className?: string }) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (now === null) return null;

  const { text, live } = describe(Date.parse(kickoff), now);
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap", className)}>
      {live ? (
        <span aria-hidden className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
        </span>
      ) : null}
      {text}
    </span>
  );
}
