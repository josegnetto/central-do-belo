import { useSyncExternalStore } from "react";

type Update<T> = Partial<T> | ((state: T) => Partial<T>);

export interface Store<T> {
  get: () => T;
  set: (update: Update<T>) => void;
  subscribe: (listener: () => void) => () => void;
}

/** Estado compartilhado, do tamanho que este app precisa. */
export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(update) {
      state = { ...state, ...(typeof update === "function" ? update(state) : update) };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/**
 * Lê um pedaço do estado e redesenha quando ele muda. O seletor precisa devolver
 * um valor que já existe no estado, não um objeto novo.
 *
 * É uma função solta, e não um método do estado, porque o compilador do React só
 * reconhece como hook o que se chama `useAlgumaCoisa`.
 */
export function useStore<T, S>(store: Store<T>, selector: (state: T) => S): S {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()), () => selector(store.get()));
}
