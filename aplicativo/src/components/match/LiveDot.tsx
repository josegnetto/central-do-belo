import { useEffect } from "react";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { colors } from "@/theme/colors";

/** Bolinha que pulsa enquanto o jogo está rolando. */
export function LiveDot({ size = 9, color = colors.hot }: { size?: number; color?: string }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(1);
  useEffect(() => {
    if (!reduced) t.set(withRepeat(withTiming(0.3, { duration: 800 }), -1, true));
  }, [reduced, t]);
  const style = useAnimatedStyle(() => ({ opacity: t.get() }));
  return <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]} />;
}
