import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { Big } from "./Text";

const DIGITS = ["?", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

interface Props {
  /** De 0 a 9. Vazio mostra a interrogação. */
  value: number | null;
  size: number;
  color: string;
  /** Cor da interrogação. */
  faint?: string;
}

/** Algarismo que rola até o novo valor, como placar de estádio. */
export function Wheel({ value, size, color, faint = color }: Props) {
  const reduced = useReducedMotion();
  const cell = size * 0.7;
  const step = cell + size * 0.2;
  const edge = size * 0.05;
  const at = value === null ? 0 : Math.min(9, value) + 1;
  const y = useSharedValue(at);
  useEffect(() => {
    y.set(reduced ? at : withSpring(at, { duration: 620, dampingRatio: 0.72 }));
  }, [at, reduced, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -y.get() * step }] }));
  return (
    <View style={[styles.window, { height: cell + edge * 2, paddingTop: edge }]} accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden>
      <Animated.View style={[styles.column, { gap: size * 0.2 }, style]}>
        {DIGITS.map((digit, i) => (
          <Big key={digit} size={size} color={i === 0 ? faint : color} align="center">
            {digit}
          </Big>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { overflow: "hidden" },
  column: { alignItems: "center" },
});
