import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { colors } from "@/theme/colors";
import { T } from "./Text";

interface Props extends ViewProps {
  tone?: "card" | "red" | "light" | "soft" | "up";
  padding?: number;
  style?: StyleProp<ViewStyle>;
}
const BG = { card: colors.card, red: colors.red, light: colors.light, soft: "#3a1d1c", up: colors.up };

export function Card({ tone = "card", padding = 18, style, ...rest }: Props) {
  // Juntar tudo num objeto só faz `paddingHorizontal` ganhar de `padding` também no navegador.
  return <View {...rest} style={StyleSheet.flatten([styles.card, { backgroundColor: BG[tone], padding }, style])} />;
}

/** Título de cartão com um dado pequeno à direita. */
export function CardTitle({ children, aside, color = colors.white, size = 19 }: { children: ReactNode; aside?: ReactNode; color?: string; size?: number }) {
  return (
    <View style={styles.title}>
      <T size={size} weight={700} color={color} accessibilityRole="header" style={styles.titleText}>
        {children}
      </T>
      {typeof aside === "string" ? (
        <T size={14} color={colors.text3} style={styles.aside}>
          {aside}
        </T>
      ) : (
        aside
      )}
    </View>
  );
}

export function Hairline({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.hairline, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, overflow: "hidden" },
  title: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  titleText: { flexShrink: 1 },
  aside: { flexShrink: 0 },
  hairline: { height: 1, backgroundColor: colors.hairline },
});
