import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTween } from "@/hooks/useTween";
import { colors } from "@/theme/colors";

interface Props {
  size: number;
  stroke: number;
  /** De 0 a 1. */
  progress: number;
  color?: string;
  track?: string;
  children?: ReactNode;
  duration?: number;
  delay?: number;
  /** Começa do zero ao aparecer. */
  fromZero?: boolean;
}

/** Anel de progresso, com o conteúdo pequeno no meio. */
export function Ring({ size, stroke, progress, color = colors.hot, track = colors.track, children, duration, delay, fromZero = true }: Props) {
  const value = useTween(Math.max(0, Math.min(1, progress)), { duration, delay, from: fromZero ? 0 : undefined });
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {value > 0.002 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${length * value} ${length}`}
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      {children}
    </View>
  );
}

/** Barra de progresso. */
export function Bar({ progress, height = 12, color = colors.hot, track = colors.up, duration, fromZero = true }: { progress: number; height?: number; color?: string; track?: string; duration?: number; fromZero?: boolean }) {
  const value = useTween(Math.max(0, Math.min(1, progress)), { duration, from: fromZero ? 0 : undefined });
  return (
    <View
      style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: "hidden" }}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <View style={{ width: `${value * 100}%`, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: "center", justifyContent: "center" } });
