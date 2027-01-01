import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@/theme/colors";
import { Icon, type IconName } from "./Icon";
import { Press } from "./Press";
import { T } from "./Text";

const TONES = {
  white: { bg: colors.white, text: colors.ink },
  red: { bg: colors.red, text: colors.white },
  up: { bg: colors.up, text: colors.white },
  card: { bg: colors.card, text: colors.white },
  deep: { bg: colors.redDeep, text: colors.white },
  ink: { bg: colors.ink, text: colors.white },
  plain: { bg: "transparent", text: colors.text2 },
  /** Em cima do vidro. */
  glass: { bg: colors.glassUp, text: colors.white },
};
export type ButtonTone = keyof typeof TONES;

interface Props {
  label: string;
  onPress?: () => void;
  tone?: ButtonTone;
  /** Altura: 54 é o botão principal da tela, 44 cabe dentro de cartão. */
  height?: number;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export function Button({ label, onPress, tone = "white", height = 54, icon, disabled, style, accessibilityHint }: Props) {
  const { bg, text } = disabled ? { bg: colors.glassUp, text: "#b4b4bb" } : TONES[tone];
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      style={[
        styles.button,
        { minHeight: height, borderRadius: height / 2, backgroundColor: bg, paddingHorizontal: height >= 50 ? 20 : 18 },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={height >= 50 ? 20 : 18} color={text} />}
      <T size={height >= 50 ? 17 : 15} weight={600} color={text} align="center" style={styles.shrink}>
        {label}
      </T>
    </Press>
  );
}

interface RoundProps {
  icon: IconName;
  label: string;
  onPress?: () => void;
  size?: number;
  bg?: string;
  color?: string;
  iconSize?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Botão redondo só com ícone. O ícone ocupa menos da metade da bolinha. */
export function RoundButton({ icon, label, onPress, size = 44, bg = colors.up, color = colors.white, iconSize, disabled, style }: RoundProps) {
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={size < 44 ? (44 - size) / 2 : undefined}
      style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }, style]}
    >
      <Icon name={icon} size={iconSize ?? size * 0.5} color={color} />
    </Press>
  );
}

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  idle?: string;
}

/** Filtro: branco quando escolhido. */
export function Chip({ label, selected, onPress, idle = colors.card }: ChipProps) {
  return (
    <Press
      feel="tick"
      onPress={onPress}
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, { backgroundColor: selected ? colors.white : idle }]}
    >
      <T size={15} weight={600} color={selected ? colors.ink : colors.white}>
        {label}
      </T>
    </Press>
  );
}

/** Etiqueta pequena, só informação. */
export function Pill({ children, icon, tone = "soft" }: { children: ReactNode; icon?: IconName; tone?: "soft" | "up" | "deep" | "white" }) {
  const palette = {
    soft: { bg: colors.soft, text: colors.pink },
    up: { bg: colors.up, text: colors.text2 },
    deep: { bg: colors.redDeep, text: colors.white },
    white: { bg: colors.white, text: colors.ink },
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }]}>
      {icon && <Icon name={icon} size={14} color={palette.text} stroke={2.4} />}
      <T size={13} weight={600} color={palette.text} maxFontSizeMultiplier={1.2}>
        {children}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 6 },
  shrink: { flexShrink: 1 },
  center: { alignItems: "center", justifyContent: "center" },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 18, justifyContent: "center" },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    minHeight: 28,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 3,
  },
});
