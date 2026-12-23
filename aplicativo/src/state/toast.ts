import type { IconName } from "@/components/ui/Icon";
import { createStore } from "./createStore";

export interface ToastMessage {
  title: string;
  text?: string;
  icon?: IconName;
  red?: boolean;
}

export const toast = createStore<{ message: ToastMessage | null; key: number }>({ message: null, key: 0 });

/** Aviso curto no alto da tela. O novo entra no lugar do antigo. */
export function showToast(message: ToastMessage) {
  toast.set((s) => ({ message, key: s.key + 1 }));
}
export const hideToast = () => toast.set({ message: null });
