import { StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from "react-native";
import { bebasWidth } from "@/theme/bebas";
import { colors } from "@/theme/colors";

export type Weight = 400 | 500 | 600 | 700 | 800;

/** Cada peso é um arquivo de fonte: assim fica igual no iPhone, no Android e no navegador. */
export const inter: Record<Weight, string> = {
  400: "Inter-Regular",
  500: "Inter-Medium",
  600: "Inter-SemiBold",
  700: "Inter-Bold",
  800: "Inter-ExtraBold",
};
export const BEBAS = "BebasNeue-Regular";

const tracking = (size: number) => (size >= 30 ? -0.035 : size >= 19 ? -0.02 : -0.01) * size;

interface TProps extends Omit<TextProps, "style"> {
  size?: number;
  weight?: Weight;
  color?: string;
  align?: TextStyle["textAlign"];
  /** Altura da linha em relação ao tamanho. */
  leading?: number;
  style?: StyleProp<TextStyle>;
}

/** Texto corrido, em Inter. */
export function T({ size = 15, weight = 400, color = colors.white, align, leading, style, ...rest }: TProps) {
  return (
    <Text
      maxFontSizeMultiplier={size >= 24 ? 1.15 : 1.35}
      {...rest}
      style={[
        {
          fontFamily: inter[weight],
          fontSize: size,
          lineHeight: Math.round(size * (leading ?? (size >= 30 ? 1.08 : 1.28))),
          letterSpacing: tracking(size),
          color,
          textAlign: align,
        },
        style,
      ]}
    />
  );
}

interface BigProps extends Omit<TextProps, "style"> {
  size: number;
  color?: string;
  align?: TextStyle["textAlign"];
  style?: StyleProp<TextStyle>;
}

/**
 * Número ou letreiro em Bebas Neue, em uma linha. A caixa fica do tamanho exato
 * da letra maiúscula (0,7 do corpo), o que deixa o espaço em volta igual nos
 * três sistemas. A folga da fonte some com margem negativa, sem cortar acento.
 */
export function Big({ size, color = colors.white, align, style, ...rest }: BigProps) {
  return (
    <Text
      numberOfLines={1}
      maxFontSizeMultiplier={1}
      {...rest}
      style={[
        styles.big,
        {
          fontSize: size,
          lineHeight: size * 1.2,
          marginTop: -size * 0.2,
          marginBottom: -size * 0.3,
          color,
          textAlign: align,
        },
        style,
      ]}
    />
  );
}

export const CAP = 0.7;
export const bigHeight = (size: number) => size * CAP;
export { bebasWidth };

const styles = StyleSheet.create({
  big: { fontFamily: BEBAS, includeFontPadding: false },
});
