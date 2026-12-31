import { useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_FORMATION,
  FORMATIONS,
  remapPicks,
  type Picks,
  type PlayerPosition,
  type SquadPlayer,
} from "@/lib/football/lineup";

/**
 * O rascunho da escalação, guardado no aparelho de quem monta. A página inicial
 * e a "Monte sua escalação" leem e gravam o mesmo: quem começa numa termina na outra.
 */
export interface Draft {
  formation: string;
  picks: Picks;
  captain: number | null;
  sent: boolean;
}

export const EMPTY_DRAFT: Draft = { formation: DEFAULT_FORMATION, picks: {}, captain: null, sent: false };

const CHANGED = "cdb:escalacao-mudou";
const storageKey = (fixtureId: number) => `cdb:escalacao:${fixtureId}`;

/** Sem armazenamento (navegação anônima), o rascunho vale enquanto a página estiver aberta. */
const memory = new Map<number, string>();

function readRaw(fixtureId: number): string | null {
  try {
    return localStorage.getItem(storageKey(fixtureId)) ?? memory.get(fixtureId) ?? null;
  } catch {
    return memory.get(fixtureId) ?? null;
  }
}

/** Lê o que foi guardado e tira quem já não está no elenco. */
function parse(raw: string | null, squad: SquadPlayer[]): Draft {
  try {
    const saved = raw ? (JSON.parse(raw) as Partial<Draft>) : null;
    if (!saved?.formation || !FORMATIONS[saved.formation]) return EMPTY_DRAFT;
    const ids = new Set(squad.map((player) => player.id));
    return {
      formation: saved.formation,
      picks: Object.fromEntries(Object.entries(saved.picks ?? {}).filter(([, id]) => ids.has(id))),
      captain: saved.captain != null && ids.has(saved.captain) ? saved.captain : null,
      sent: saved.sent ?? false,
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

export function loadDraft(fixtureId: number, squad: SquadPlayer[]): Draft {
  return parse(readRaw(fixtureId), squad);
}

export function saveDraft(fixtureId: number, draft: Draft) {
  const raw = JSON.stringify(draft);
  memory.set(fixtureId, raw);
  try {
    localStorage.setItem(storageKey(fixtureId), raw);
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

/** O rascunho sempre em dia. O servidor não o conhece: a página sai com o campo vazio. */
export function useDraft(fixtureId: number, squad: SquadPlayer[]): Draft {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(fixtureId),
    () => null,
  );
  return useMemo(() => parse(raw, squad), [raw, squad]);
}

/** A próxima vaga a preencher; com `preferFor`, primeiro uma em que esse jogador se encaixe. */
export function firstEmpty(picks: Picks, formation: string, preferFor?: PlayerPosition): string | null {
  const slots = FORMATIONS[formation].slots.filter((slot) => picks[slot.id] === undefined);
  if (preferFor) {
    const fit = slots.find((slot) => slot.fits.includes(preferFor));
    if (fit) return fit.id;
  }
  return slots[0]?.id ?? null;
}

/** Põe o jogador na vaga. Se ele já estava em campo, troca de lugar com quem a ocupava. */
export function placePlayer(picks: Picks, slotId: string, playerId: number): Picks {
  const next: Picks = { ...picks };
  const current = Object.keys(next).find((id) => next[id] === playerId);
  const displaced = next[slotId];
  if (current) {
    if (displaced !== undefined) next[current] = displaced;
    else delete next[current];
  }
  next[slotId] = playerId;
  return next;
}

/** O mesmo time em outra formação. */
export function withFormation(draft: Draft, formation: string): Draft {
  return { ...draft, formation, picks: remapPicks(draft.picks, draft.formation, formation), sent: false };
}
