import { useEffect, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";

interface Props {
  children: ReactNode;
  delay?: number;
  /** Quanto sobe ao entrar. */
  y?: number;
  style?: StyleProp<ViewStyle>;
}

/** Entrada suave: sobe um pouco e aparece. */
export function Reveal({ children, delay = 0, y = 14, style }: Props) {
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    t.set(withDelay(delay, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })));
  }, [delay, t]);
  const animated = useAnimatedStyle(() => ({
    opacity: t.get(),
    transform: [{ translateY: (1 - t.get()) * y }],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/** Entrada com pulo, para o que é conquista: selo, ponto, carimbo. */
export function Pop({ children, delay = 0, from = 0.4, style }: { children: ReactNode; delay?: number; from?: number; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    t.set(withDelay(delay, withSpring(1, { duration: 520, dampingRatio: 0.55 })));
  }, [delay, t]);
  const animated = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.get() * 2),
    transform: [{ scale: from + (1 - from) * t.get() }],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/** Aviso que cai de cima e assenta. Só mexe no lugar, para o vidro continuar embaçando. */
export function Drop({ children, delay = 0, from = -46, style }: { children: ReactNode; delay?: number; from?: number; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    t.set(withDelay(delay, withSpring(1, { duration: 640, dampingRatio: 0.62 })));
  }, [delay, t]);
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - t.get()) * from }, { scale: Math.max(0, Math.min(1, t.get() * 1.4)) * (0.8 + 0.2 * t.get()) }],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
