import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { FACETS, STAR_COLORS } from "@/components/brand/Star";
import { colors } from "@/theme/colors";

/** De onde cada face da estrela vem voando. É a mesma abertura do site. */
const FROM = [
  { x: 0, y: -46, r: -30 },
  { x: 46, y: -12, r: 35 },
  { x: 30, y: 42, r: -40 },
  { x: -30, y: 42, r: 40 },
  { x: -46, y: -12, r: -35 },
];
const TOTAL = 1500;

function Facet({ index, t, size }: { index: number; t: SharedValue<number>; size: number }) {
  const { x, y, r } = FROM[index];
  const style = useAnimatedStyle(() => {
    const p = Math.max(0, Math.min(1, t.get() * 1.5 - index * 0.12));
    const e = 1 - Math.pow(1 - p, 3);
    return {
      opacity: Math.min(1, p * 2),
      transform: [
        { translateX: (x * size * (1 - e)) / 60 },
        { translateY: (y * size * (1 - e)) / 60 },
        { rotate: `${r * (1 - e)}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={FACETS[index]} fill={STAR_COLORS[index]} stroke={STAR_COLORS[index]} strokeWidth={0.4} />
      </Svg>
    </Animated.View>
  );
}

/** Abertura curta: as cinco faces montam a estrela e a tela aparece por trás. */
export function Opening() {
  const reduced = useReducedMotion();
  const { height } = useWindowDimensions();
  const [done, setDone] = useState(reduced);
  const build = useSharedValue(0);
  const leave = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    build.set(withTiming(1, { duration: 820, easing: Easing.linear }));
    leave.set(withDelay(1020, withSequence(withTiming(0.12, { duration: 120 }), withTiming(1, { duration: 340, easing: Easing.in(Easing.cubic) }))));
    const timer = setTimeout(() => setDone(true), TOTAL);
    return () => clearTimeout(timer);
  }, [build, leave, reduced]);

  const cover = useAnimatedStyle(() => ({ opacity: leave.get() < 0.2 ? 1 : 1 - (leave.get() - 0.2) / 0.8 }));
  const star = useAnimatedStyle(() => ({ transform: [{ scale: leave.get() < 0.2 ? 1 - leave.get() * 0.8 : 0.9 + (leave.get() - 0.12) * 6 }] }));

  if (done) return null;
  const size = Math.min(150, height * 0.2);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.cover, cover]} accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ width: size, height: size }, star]}>
        <View style={{ width: size, height: size }}>
          {FACETS.map((_, i) => (
            <Facet key={i} index={i} t={build} size={size} />
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ cover: { backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" } });
