import type { Scroller } from "./tour";

/** Rolagem da página que está na tela, para o guia chegar até o que vai mostrar. */
let current: Scroller | null = null;
export const setScroller = (scroller: Scroller | null) => {
  current = scroller;
};
export const currentScroller = () => current;
