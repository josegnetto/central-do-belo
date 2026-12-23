import { useIsFocused } from "expo-router";
import { useEffect, useRef, type ReactNode } from "react";
import { Platform, StyleSheet } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

/**
 * No celular, quem desliza a página é o próprio sistema. No navegador isso não
 * existe: a página nova entra da direita e a de trás volta pela esquerda.
 */
export function Entrance({ children, from = 44 }: { children: ReactNode; from?: number }) {
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const seen = useRef(false);
  const t = useSharedValue(Platform.OS === "web" && !reduced ? 0 : 1);
  const side = useSharedValue(from);

  useEffect(() => {
    if (Platform.OS !== "web" || reduced || !focused) return;
    side.set(seen.current ? -from * 0.6 : from);
    seen.current = true;
    t.set(0);
    t.set(withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [focused, reduced, from, side, t]);

  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, t.get() * 1.6), transform: [{ translateX: (1 - t.get()) * side.get() }] }));
  return <Animated.View style={[styles.fill, Platform.OS === "web" && style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
