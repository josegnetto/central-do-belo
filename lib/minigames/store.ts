"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { MinigameSlug, Saved } from "@/lib/minigames/games";

/** O que a pessoa fez nos minigames fica só no aparelho dela. */

const CHANGED = "cdb:minigames-mudou";
const keyOf = (slug: MinigameSlug) => `cdb:minigames:${slug}`;
/** Sem armazenamento (navegação anônima), vale enquanto a página estiver aberta. */
const memory = new Map<string, string>();

function read(slug: MinigameSlug): string {
  const key = keyOf(slug);
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

export function save<S extends MinigameSlug>(slug: S, value: Saved[S]) {
  const raw = JSON.stringify(value);
  memory.set(keyOf(slug), raw);
  try {
    localStorage.setItem(keyOf(slug), raw);
  } catch {
    // Armazenamento bloqueado: fica só na memória.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGED, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGED, callback);
    window.removeEventListener("storage", callback);
  };
}

/** O que está guardado; null se não há nada, ou enquanto o navegador não assumiu a página. */
export function useSaved<S extends MinigameSlug>(slug: S): Saved[S] | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(slug),
    () => "",
  );
  return useMemo(() => {
    try {
      const value = raw ? (JSON.parse(raw) as unknown) : null;
      return value && typeof value === "object" ? (value as Saved[S]) : null;
    } catch {
      return null;
    }
  }, [raw]);
}

const DAY = 86_400_000;
/** Brasília está três horas atrás do horário universal: o dia vira à meia-noite daqui. */
const HERE = 3 * 3_600_000;
const today = () => Math.floor((Date.now() - HERE) / DAY);
const minutesLeft = () => Math.ceil(((today() + 1) * DAY + HERE - Date.now()) / 60_000);

function everyFewSeconds(callback: () => void) {
  const timer = setInterval(callback, 5000);
  return () => clearInterval(timer);
}

/** O número do dia em Brasília; null no servidor, que entrega a mesma página por vários minutos. */
export const useToday = () => useSyncExternalStore<number | null>(everyFewSeconds, today, () => null);

/** Quantos minutos faltam para o próximo dia. */
export const useMinutesLeft = () => useSyncExternalStore<number | null>(everyFewSeconds, minutesLeft, () => null);

let seed: number | null = null;
const never = () => () => {};
/** Semente do sorteio desta visita; null no servidor, para a página pronta não sortear por ninguém. */
export const useSeed = () =>
  useSyncExternalStore<number | null>(
    never,
    () => (seed ??= Math.floor(Math.random() * 2 ** 31)),
    () => null,
  );
