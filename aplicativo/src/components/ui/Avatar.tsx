import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { initials } from "@/lib/rules/ranking";
import { colors } from "@/theme/colors";
import { T } from "./Text";

const TONES = {
  up: { bg: colors.up, text: colors.white },
  white: { bg: colors.white, text: colors.ink },
  black: { bg: colors.ink, text: colors.white },
  red: { bg: colors.red, text: colors.white },
  grey: { bg: colors.bar, text: colors.white },
  deep: { bg: "#8f1b14", text: colors.white },
};

/** Bolinha com as iniciais, ou com um desenho. O texto fica em 34% do tamanho, para respirar. */
export function Avatar({ name, size, tone = "up", children }: { name: string; size: number; tone?: keyof typeof TONES; children?: ReactNode }) {
  const { bg, text } = TONES[tone];
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      {children || (
        <T size={size * 0.34} weight={700} color={text} maxFontSizeMultiplier={1}>
          {initials(name)}
        </T>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: "center", justifyContent: "center" } });
