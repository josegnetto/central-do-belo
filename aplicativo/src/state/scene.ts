import type { GlassTargetRef } from "@/components/ui/Glass";
import { createStore } from "./createStore";

/** O que está na tela por baixo da barra de abas, para o vidro dela embaçar. Só o Android precisa. */
export const scene = createStore<{ target: GlassTargetRef | null }>({ target: null });
