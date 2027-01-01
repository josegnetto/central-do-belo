import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/theme/colors";
import { RoundButton } from "./Button";
import { Glass } from "./Glass";
import { T } from "./Text";

export const ISLAND_HEIGHT = 56;
/** Distância da borda da tela. */
export const FLOAT = 10;
/** Onde começa a ilha do alto. */
export const islandTop = (inset: number) => Math.max(inset + 4, FLOAT);
/** Distância do pé da tela até a placa de baixo. */
export const dockBottom = (inset: number) => Math.max(inset - 6, FLOAT);

interface Props {
  title?: ReactNode;
  subtitle?: string;
  right?: ReactNode;
  onBack: () => void;
  back?: "back" | "close";
}

/** Cabeçalho de vidro que flutua no alto: voltar, o nome da página e uma ação. */
export function Island({ title, subtitle, right, onBack, back = "back" }: Props) {
  const insets = useSafeAreaInsets();
  const button = <RoundButton icon={back} label="Voltar" size={44} iconSize={22} bg="transparent" onPress={onBack} />;
  // Página sem nome: só as duas pontas flutuam.
  if (!title) {
    return (
      <View pointerEvents="box-none" style={[styles.place, styles.ends, { top: islandTop(insets.top) }]}>
        <Glass radius={24} style={styles.end}>
          {button}
        </Glass>
        {right && (
          <Glass radius={24} style={[styles.end, styles.endText]}>
            {right}
          </Glass>
        )}
      </View>
    );
  }
  return (
    <Glass radius={ISLAND_HEIGHT / 2} style={[styles.place, styles.island, { top: islandTop(insets.top) }]}>
      {button}
      <View style={styles.title}>
        {typeof title === "string" ? (
          <T size={16.5} weight={600} align="center" accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {title}
          </T>
        ) : (
          title
        )}
        {subtitle && (
          <T size={13} weight={500} color={colors.text2} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {subtitle}
          </T>
        )}
      </View>
      <View style={styles.right}>{right}</View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", left: FLOAT, right: FLOAT },
  island: { height: ISLAND_HEIGHT, flexDirection: "row", alignItems: "center", paddingHorizontal: 6, gap: 4 },
  title: { flex: 1, minWidth: 0 },
  right: { minWidth: 44, alignItems: "flex-end" },
  ends: { flexDirection: "row", justifyContent: "space-between" },
  end: { height: 48, minWidth: 48, alignItems: "center", justifyContent: "center" },
  endText: { paddingHorizontal: 18 },
});
