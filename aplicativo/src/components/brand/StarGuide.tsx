import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { FACETS, STAR_COLORS } from "./Star";

export type Mood = "olha" | "feliz" | "pisca" | "surpresa" | "baixo";

const FACE = "#ffffff";
/** Olho em cápsula. */
const eye = (x: number, y: number, w = 5, h = 10.5) => (
  <Rect key={`${x}-${y}`} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 2} fill={FACE} />
);
const line = (d: string) => <Path d={d} stroke={FACE} strokeWidth={3.4} strokeLinecap="round" fill="none" />;

/**
 * A estrela que ensina a usar o app. Pisca, balança de leve e muda de cara
 * conforme o que está acontecendo.
 */
export function StarGuide({ size, mood = "olha" }: { size: number; mood?: Mood }) {
  const reduced = useReducedMotion();
  const [blink, setBlink] = useState(false);
  const sway = useSharedValue(0);
  const hop = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    sway.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
          withTiming(-1, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        true,
      ),
    );
  }, [reduced, sway]);

  // Pulinho a cada mudança de cara para melhor.
  useEffect(() => {
    if (reduced || (mood !== "feliz" && mood !== "surpresa")) return;
    hop.set(
      withDelay(
        60,
        withSequence(
          withTiming(-1, { duration: 150, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 260, easing: Easing.bounce }),
        ),
      ),
    );
  }, [mood, reduced, hop]);

  useEffect(() => {
    if (reduced) return;
    let open: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setBlink(true);
      open = setTimeout(() => setBlink(false), 130);
    }, 3600);
    return () => {
      clearInterval(timer);
      clearTimeout(open);
    };
  }, [reduced]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.get() * size * 0.12 }, { rotate: `${sway.get() * 3.5}deg` }],
  }));

  const face =
    mood === "feliz" ? (
      line("M38.5 51.5Q43 45.5 47.5 51.5M52.5 51.5Q57 45.5 61.5 51.5")
    ) : mood === "pisca" ? (
      <>
        {eye(43, 50)}
        {line("M53.5 50.5h7")}
      </>
    ) : blink ? (
      line("M40.5 50.5h5M54.5 50.5h5")
    ) : mood === "surpresa" ? (
      <>
        {eye(43, 49, 5.6, 12.5)}
        {eye(57, 49, 5.6, 12.5)}
      </>
    ) : mood === "baixo" ? (
      <>
        {eye(44, 53)}
        {eye(58, 53)}
      </>
    ) : (
      <>
        {eye(43, 50)}
        {eye(57, 50)}
      </>
    );

  return (
    <View style={{ width: size, height: size }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.fill, style]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          {FACETS.map((d, i) => (
            <Path key={d} d={d} fill={STAR_COLORS[i]} stroke={STAR_COLORS[i]} strokeWidth={0.4} strokeLinejoin="round" />
          ))}
          {face}
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
