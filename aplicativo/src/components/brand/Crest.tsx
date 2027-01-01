import { StyleSheet, View } from "react-native";
import { T } from "@/components/ui/Text";
import { colors } from "@/theme/colors";
import { Star } from "./Star";

/** Escudo na bolinha: a estrela para o Belo, a sigla para os outros. */
export function Crest({ code, size }: { code: string; size: number }) {
  const circle = { width: size, height: size, borderRadius: size / 2 };
  if (code === "BOT") {
    return (
      <View style={[styles.center, styles.belo, circle]}>
        <Star size={size * 0.54} />
      </View>
    );
  }
  return (
    <View style={[styles.center, circle, { backgroundColor: colors.bar }]}>
      <T size={Math.max(9, size * 0.27)} weight={800} maxFontSizeMultiplier={1}>
        {code}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  belo: { backgroundColor: colors.ink, borderWidth: 1, borderColor: "rgba(255,255,255,0.18)" },
});
