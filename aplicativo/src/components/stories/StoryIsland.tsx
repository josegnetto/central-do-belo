import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Glass } from "@/components/ui/Glass";
import { Icon } from "@/components/ui/Icon";
import { FLOAT, islandTop } from "@/components/ui/Island";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import { colors } from "@/theme/colors";
import type { StoryPage } from "./Stories";

export const STORY_ISLAND = 68;

interface Props {
  pages: readonly StoryPage[];
  at: number;
  bar: SharedValue<number>;
  exit?: { label: string; onPress: () => void; close?: boolean };
}

/** A ilha do alto: uma barrinha por página, o nome da parte e a saída. */
export function StoryIsland({ pages, at, bar, exit }: Props) {
  const insets = useSafeAreaInsets();
  const { chapter, icon } = pages[at];
  return (
    <Glass radius={STORY_ISLAND / 2 - 4} style={[styles.island, { top: islandTop(insets.top) }]}>
      <View style={styles.bars} accessible accessibilityLabel={`Página ${at + 1} de ${pages.length}`}>
        {pages.map((page, i) => (
          <View key={page.id} style={styles.track}>
            {i < at && <View style={styles.full} />}
            {i === at && <Running bar={bar} />}
          </View>
        ))}
      </View>
      <View style={styles.row}>
        <Reveal key={chapter} y={5} style={styles.chapter}>
          <Icon name={icon} size={19} stroke={2.2} filled={icon === "fire" || icon === "cup"} />
          <T size={15.5} weight={600} numberOfLines={1} maxFontSizeMultiplier={1.15}>
            {chapter}
          </T>
        </Reveal>
        {exit && (
          <Press onPress={exit.onPress} accessibilityLabel={exit.label} hitSlop={{ top: 6, bottom: 8, left: 8, right: 8 }} style={styles.skip}>
            {exit.close ? (
              <Icon name="close" size={22} />
            ) : (
              <T size={15.5} weight={600} maxFontSizeMultiplier={1.15}>
                Pular
              </T>
            )}
          </Press>
        )}
      </View>
    </Glass>
  );
}

function Running({ bar }: { bar: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, bar.get())) * 100}%` }));
  return <Animated.View style={[styles.full, style]} />;
}

const styles = StyleSheet.create({
  island: { position: "absolute", left: FLOAT, right: FLOAT, height: STORY_ISLAND, paddingHorizontal: 18, paddingTop: 13 },
  bars: { flexDirection: "row", gap: 4 },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.26)", overflow: "hidden" },
  full: { height: 4, borderRadius: 2, backgroundColor: colors.white, width: "100%" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 48 },
  chapter: { flexDirection: "row", alignItems: "center", gap: 8 },
  // A área de toque vai até a borda da ilha.
  skip: { height: 48, justifyContent: "center", paddingHorizontal: 18, marginRight: -18 },
});
