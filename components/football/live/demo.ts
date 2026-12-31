"use client";

import { useMemo, useSyncExternalStore } from "react";
import { simulateLive, TOTAL, type LiveState, type Side } from "@/lib/football/live";
import { useRealLiveState } from "./real";
import type { LiveTarget } from "./types";

/**
 * Modo de demonstração do jogo ao vivo.
 *
 * Cada visitante liga a simulação na própria tela (o estado fica no
 * localStorage dele): ninguém mais vê nada diferente, e as páginas continuam em
 * cache. A hora do jogo simulado anda sozinha enquanto a aba está aberta.
 *
 * Com a API ligada (ver lib/football/mode.ts), `useLiveState` lê o placar de
 * verdade (real.ts) e a demonstração deixa de existir. Quem sabe se ela está
 * ligada é o servidor, que manda isso no `source` de cada jogo.
 */

const KEY = "cdb:demo-ao-vivo";
const EVENT = "cdb-demo-ao-vivo";
const TICK_MS = 500;

export const SPEEDS = [
  { label: "Lento", value: 0.5 },
  { label: "Normal", value: 1 },
  { label: "Rápido", value: 3 },
] as const;

interface Stored {
  fixtureId: number;
  /** Minutos de jogo no instante `refAt`. */
  base: number;
  refAt: number;
  /** Minutos de jogo por segundo real. */
  speed: number;
  paused: boolean;
}

function read(): Stored | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Stored;
    return typeof value.fixtureId === "number" && typeof value.base === "number" ? value : null;
  } catch {
    return null;
  }
}

function write(value: Stored | null) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value));
    else localStorage.removeItem(KEY);
  } catch {
    // Armazenamento bloqueado: a demonstração simplesmente não liga.
  }
  window.dispatchEvent(new Event(EVENT));
}

function elapsedOf(stored: Stored, now: number): number {
  const running = stored.paused ? 0 : Math.max(0, now - stored.refAt) / 1000;
  return Math.min(TOTAL, stored.base + running * stored.speed);
}

/* ------------------------------ Relógio único ----------------------------- */

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(callback: () => void) {
  listeners.add(callback);
  if (!timer) timer = setInterval(() => listeners.forEach((l) => l()), TICK_MS);
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/**
 * O estado da demonstração como texto: o React compara por igualdade, e o
 * relógio é arredondado a cada meio segundo para o valor ficar estável.
 */
function getSnapshot(): string | null {
  const stored = read();
  if (!stored) return null;
  const now = Math.floor(Date.now() / TICK_MS) * TICK_MS;
  return `${stored.fixtureId}|${elapsedOf(stored, now).toFixed(2)}|${stored.speed}|${stored.paused ? 1 : 0}`;
}

export interface DemoClock {
  fixtureId: number;
  elapsed: number;
  speed: number;
  paused: boolean;
}

export function useDemoClock(): DemoClock | null {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return useMemo(() => {
    if (!snapshot) return null;
    const [fixtureId, elapsed, speed, paused] = snapshot.split("|");
    return { fixtureId: Number(fixtureId), elapsed: Number(elapsed), speed: Number(speed), paused: paused === "1" };
  }, [snapshot]);
}

/**
 * O estado ao vivo do jogo: o de verdade, com a API ligada; o simulado, se a
 * demonstração estiver ligada para este jogo. Null quando não há jogo rolando.
 */
export function useLiveState({ id, kickoff, source }: LiveTarget, beloSide: Side = "home"): LiveState | null {
  const clock = useDemoClock();
  const real = useRealLiveState(id, kickoff, source === "api");
  const demo = useMemo(() => {
    if (source !== "simulacao" || !clock || clock.fixtureId !== id) return null;
    return simulateLive(beloSide, clock.elapsed);
  }, [clock, id, source, beloSide]);
  return source === "simulacao" ? demo : real;
}

/* -------------------------------- Controles ------------------------------- */

export function startDemo(fixtureId: number) {
  write({ fixtureId, base: 0, refAt: Date.now(), speed: 1, paused: false });
}

export function stopDemo() {
  write(null);
}

function update(change: (current: Stored, now: number) => Stored) {
  const current = read();
  if (!current) return;
  write(change(current, Date.now()));
}

/** Congela o relógio no ponto atual antes de mudar velocidade ou pausa. */
const rebase = (current: Stored, now: number): Stored => ({
  ...current,
  base: elapsedOf(current, now),
  refAt: now,
});

export const setSpeed = (speed: number) => update((c, now) => ({ ...rebase(c, now), speed }));
export const togglePause = () => update((c, now) => ({ ...rebase(c, now), paused: !c.paused }));
export const jumpTo = (elapsed: number) =>
  update((c, now) => ({ ...c, base: Math.min(TOTAL, elapsed), refAt: now }));
export const restart = () => update((c, now) => ({ ...c, base: 0, refAt: now, paused: false }));
