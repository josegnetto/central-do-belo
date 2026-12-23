"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { LiveState } from "@/lib/football/live";

/**
 * Jogo ao vivo de verdade (com a API ligada): o placar vem da rota
 * /api/jogo/[id]/ao-vivo, consultada a cada 30 s, e só na janela do jogo (de
 * 15 min antes do apito até 3 h depois). Fora dela, nenhuma consulta.
 *
 * Um único relógio por jogo, por mais componentes que mostrem o placar (barra,
 * cartão, menu, página): todos leem o mesmo estado.
 */

const POLL_MS = 30_000;
const BEFORE_MS = 15 * 60_000;
const AFTER_MS = 3 * 60 * 60_000;

const states = new Map<number, LiveState | null>();
const texts = new Map<number, string>();
const listeners = new Map<number, Set<() => void>>();

function notify(id: number) {
  listeners.get(id)?.forEach((listener) => listener());
}

function set(id: number, state: LiveState | null) {
  const text = JSON.stringify(state);
  if (texts.get(id) === text) return;
  texts.set(id, text);
  states.set(id, state);
  notify(id);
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

function start(id: number, kickoff: number) {
  const tick = () => {
    const now = Date.now();
    if (now < kickoff - BEFORE_MS || now > kickoff + AFTER_MS) return set(id, null);
    if (document.visibilityState === "hidden") return; // aba escondida: não gasta consulta
    void poll(id);
  };
  tick();
  const timer = setInterval(tick, POLL_MS);
  const onVisible = () => document.visibilityState === "visible" && tick();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

const stops = new Map<number, () => void>();
const noop = () => () => {};

/** O estado ao vivo do jogo; null fora do jogo ou com a API desligada (`enabled`). */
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
