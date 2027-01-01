import type { TourId } from "@/lib/tours";
import { createStore } from "./createStore";

/** Explicações curtas, abertas ao tocar em algo com nome próprio do app. */
export type Topic = "sequencia" | "folga" | "camarote" | "olheiro" | "lacrado" | "primeirogol" | "capitao";

export const info = createStore<{ topic: Topic | null; help: TourId | null }>({ topic: null, help: null });
export const explain = (topic: Topic) => info.set({ topic, help: null });
export const openHelp = (help: TourId) => info.set({ help, topic: null });
export const closeInfo = () => info.set({ topic: null, help: null });
