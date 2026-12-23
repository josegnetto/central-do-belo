import { createContext, useMemo, type ReactNode } from "react";
import type { ScrollView } from "react-native";
import type { AnimatedRef, SharedValue } from "react-native-reanimated";

export type ScrollRef = AnimatedRef<ScrollView>;
/** A rolagem da página, para o que fica preso no alto e para as abas de dentro. */
export interface PageScrollValue {
  scroll: ScrollRef;
  y: SharedValue<number>;
  /** Altura em que as abas de dentro param quando a página sobe. */
  top: number;
  /** Folga no pé da página, para a barra ou a placa que flutua ali. */
  foot: number;
}
export const PageScroll = createContext<PageScrollValue | null>(null);

export function ScrollSpace({ scroll, y, top, foot, children }: PageScrollValue & { children: ReactNode }) {
  const value = useMemo(() => ({ scroll, y, top, foot }), [scroll, y, top, foot]);
  return <PageScroll value={value}>{children}</PageScroll>;
}

/** Espaço entre os blocos da página. */
export const PAGE_GAP = 14;
