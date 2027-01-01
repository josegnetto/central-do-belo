import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { Star } from "@/components/brand/Star";
import { colors } from "@/theme/colors";

interface Piece {
  x: number;
  drift: number;
  delay: number;
  spin: number;
  size: number;
  shape: "star" | "dot" | "strip";
  color: string;
}
const COLORS = [colors.red, colors.hot, colors.white, colors.bar, colors.pink];

const makePieces = (count: number): Piece[] =>
  Array.from({ length: count }, (_, i) => ({
    x: Math.random(),
    drift: (Math.random() - 0.5) * 120,
    delay: Math.random() * 0.35,
    spin: (Math.random() - 0.5) * 1400,
    size: 9 + Math.random() * 9,
    shape: i % 5 === 0 ? "star" : i % 3 === 0 ? "dot" : "strip",
    color: COLORS[i % COLORS.length],
  }));

function Bit({ piece, t, width, height }: { piece: Piece; t: SharedValue<number>; width: number; height: number }) {
  const style = useAnimatedStyle(() => {
    const p = Math.max(0, Math.min(1, (t.get() - piece.delay) / (1 - piece.delay)));
    return {
      opacity: p === 0 ? 0 : p > 0.85 ? (1 - p) / 0.15 : 1,
      transform: [
        { translateX: piece.x * width + piece.drift * p },
        { translateY: -30 + (height + 40) * p * (0.55 + 0.45 * p) },
        { rotate: `${piece.spin * p}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.bit, style]}>
      {piece.shape === "star" ? (
        <Star size={piece.size * 1.7} />
      ) : (
        <View
          style={{
            width: piece.shape === "dot" ? piece.size : piece.size * 0.55,
            height: piece.size,
            borderRadius: piece.shape === "dot" ? piece.size / 2 : 2,
            backgroundColor: piece.color,
          }}
        />
      )}
    </Animated.View>
  );
}

/** Papel picado do Belo. Só enfeite: some para quem pede menos movimento. */
export function Confetti({ count = 44, duration = 2600 }: { count?: number; duration?: number }) {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [pieces] = useState(() => makePieces(count));
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration, easing: Easing.linear }));
  }, [t, duration]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.host]} accessible={false} importantForAccessibility="no-hide-descendants">
      {pieces.map((piece, i) => (
        <Bit key={i} piece={piece} t={t} width={Math.min(width, 430)} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ host: { overflow: "hidden" }, bit: { position: "absolute", left: 0, top: 0 } });
