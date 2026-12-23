import type { HostInstance } from "react-native";

/** Partes da tela que o guia sabe apontar, pelo nome. */
const views = new Map<string, HostInstance>();
export const setTarget = (id: string, view: HostInstance | null) => {
  if (view) views.set(id, view);
  else views.delete(id);
};
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export function measureTarget(id: string): Promise<Rect | null> {
  return new Promise((resolve) => {
    const view = views.get(id);
    if (!view) return resolve(null);
    view.measureInWindow((x, y, width, height) => resolve(width > 0 ? { x, y, width, height } : null));
    // A medida não volta se a parte saiu da tela no meio do caminho.
    setTimeout(() => resolve(null), 400);
  });
}
