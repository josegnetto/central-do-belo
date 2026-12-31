"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { LiveState } from "@/lib/football/live";

/**
 * Jogo ao vivo de verdade (com a API ligada): o placar vem da rota
 * /api/jogo/[id]/ao-vivo, e só na janela do jogo (de 15 min antes do apito até
 * 3 h depois). Fora dela, nenhuma consulta.
 *
 * Cada consulta é uma visita a mais na conta da Cloudflare, então o ritmo
 * depende de quem está olhando: 45 s na página do jogo, 90 s nas outras páginas
 * e no intervalo. Com o apito final, para.
 *
 * Um único relógio por jogo, por mais componentes que mostrem o placar (barra,
 * cartão, menu, página): todos leem o mesmo estado.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const BEFORE_MS = 15 * MINUTE;
const AFTER_MS = 3 * HOUR;

const states = new Map<number, LiveState | null>();
const texts = new Map<number, string>();
const listeners = new Map<number, Set<() => void>>();

function set(id: number, state: LiveState | null) {
  const text = JSON.stringify(state);
  if (texts.get(id) === text) return;
  texts.set(id, text);
  states.set(id, state);
  listeners.get(id)?.forEach((listener) => listener());
}

async function poll(id: number) {
  try {
    const response = await fetch(`/api/jogo/${id}/ao-vivo`, { cache: "no-store" });
    if (!response.ok) return; // mantém o último placar até a próxima tentativa
    const body = (await response.json()) as { state: LiveState | null };
    set(id, body.state ?? null);
  } catch {
    // sem rede: tenta de novo no próximo ciclo
  }
}

function pace(id: number): number {
  const paused = states.get(id)?.phase === "intervalo";
  const watching = window.location.pathname === `/jogo/${id}`;
  return watching && !paused ? 45 * SECOND : 90 * SECOND;
}

function start(id: number, kickoff: number): () => void {
  // Jogo que já passou, ou que não começa com esta página aberta: nada a vigiar.
  const wait = kickoff - BEFORE_MS - Date.now();
  if (wait > 24 * HOUR || Date.now() > kickoff + AFTER_MS) return () => {};

  let timer: ReturnType<typeof setTimeout>;
  let last = 0;
  const cycle = async () => {
    clearTimeout(timer);
    if (Date.now() > kickoff + AFTER_MS || states.get(id)?.phase === "fim") return;
    // Aba escondida não gasta consulta: quando ela voltar, `onVisible` retoma.
    if (document.visibilityState === "hidden") return;
    last = Date.now();
    await poll(id);
    timer = setTimeout(cycle, pace(id));
  };
  const onVisible = () => {
    const due = Math.max(kickoff - BEFORE_MS, last + pace(id)) - Date.now();
    clearTimeout(timer);
    if (document.visibilityState === "visible") timer = setTimeout(cycle, Math.max(0, due));
  };
  timer = setTimeout(cycle, Math.max(0, wait));
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

const stops = new Map<number, () => void>();
const noop = () => () => {};

/** O estado ao vivo do jogo; null fora do jogo ou se ele não vem da API (`enabled`). */
export function useRealLiveState(fixtureId: number, kickoff: string | undefined, enabled: boolean): LiveState | null {
  const kickoffMs = kickoff ? Date.parse(kickoff) : NaN;
  const subscribe = useCallback(
    (listener: () => void) => {
      const group = listeners.get(fixtureId) ?? new Set();
      listeners.set(fixtureId, group);
      group.add(listener);
      if (!stops.has(fixtureId)) stops.set(fixtureId, start(fixtureId, kickoffMs));
      return () => {
        group.delete(listener);
        if (group.size === 0) {
          stops.get(fixtureId)?.();
          stops.delete(fixtureId);
        }
      };
    },
    [fixtureId, kickoffMs],
  );
  const active = enabled && Number.isFinite(kickoffMs);
  return useSyncExternalStore(
    active ? subscribe : noop,
    () => (active ? (states.get(fixtureId) ?? null) : null),
    () => null,
  );
}
