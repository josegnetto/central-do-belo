"use client";

import { useSyncExternalStore } from "react";
import { MATCH_WINDOW_MS } from "@/lib/football/fixture";
import { cn } from "@/lib/cn";

const TICK_MS = 30_000;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

function subscribe(callback: () => void) {
  const id = setInterval(callback, TICK_MS);
  return () => clearInterval(id);
}

// Arredondado ao intervalo do relógio: o React exige que a leitura devolva o
// mesmo valor enquanto nada mudou.
const getSnapshot = () => Math.floor(Date.now() / TICK_MS) * TICK_MS;
const getServerSnapshot = () => null;

/** O dia do calendário em Brasília (UTC-3, sem horário de verão). */
const dayOf = (ms: number) => Math.floor((ms - 3 * HOUR_MS) / DAY_MS);

function describe(kickoff: number, now: number, timeTbd: boolean): { text: string; live?: boolean } | null {
  const minutes = Math.ceil((kickoff - now) / MINUTE_MS);
  // Conta os dias do calendário, não de 24 em 24 horas: na véspera é sempre "1 dia".
  const days = dayOf(kickoff) - dayOf(now);
  if (days >= 1 && (timeTbd || minutes >= 24 * 60)) {
    return { text: days === 1 ? "Falta 1 dia" : `Faltam ${days} dias` };
  }
  if (timeTbd) return null;
  if (minutes >= 60) {
    const rest = minutes % 60;
    return { text: `Começa em ${Math.floor(minutes / 60)}h${rest ? String(rest).padStart(2, "0") : ""}` };
  }
  if (minutes > 0) return { text: `Começa em ${minutes} min` };
  if (now < kickoff + MATCH_WINDOW_MS) return { text: "Bola rolando", live: true };
  return { text: "Encerrado" };
}

/**
 * Contagem para o início do jogo, calculada no navegador e atualizada a cada
 * 30 segundos. No servidor não renderiza nada: a página sai em cache e um
 * "começa em 2h" gravado nela ficaria errado minutos depois.
 */
export function KickoffStatus({
  kickoff,
  timeTbd = false,
  className,
}: {
  kickoff: string;
  /** Só o dia está marcado: conta os dias e não diz que a bola está rolando. */
  timeTbd?: boolean;
  className?: string;
}) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const status = now === null ? null : describe(Date.parse(kickoff), now, timeTbd);
  if (!status) return null;

  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap", className)}>
      {status.live ? (
        <span aria-hidden className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
        </span>
      ) : null}
      {status.text}
    </span>
  );
}
