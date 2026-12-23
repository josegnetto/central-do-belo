import type { Mood } from "@/components/brand/StarGuide";
import { createStore } from "@/state/createStore";

export interface TourStep {
  /** Parte da tela que fica iluminada. */
  target: string;
  title: string;
  text: string;
  mood?: Mood;
  /** Curva do recorte. */
  radius?: number;
}
export interface Scroller {
  /** Rola a página esse tanto. */
  by: (delta: number) => void;
}
interface TourState {
  id: string | null;
  steps: readonly TourStep[];
  index: number;
  scroller: Scroller | null;
}

export const tour = createStore<TourState>({ id: null, steps: [], index: 0, scroller: null });
export const startTour = (id: string, steps: readonly TourStep[], scroller: Scroller | null) =>
  tour.set({ id, steps, index: 0, scroller });
export const endTour = () => tour.set({ id: null, steps: [], index: 0, scroller: null });
