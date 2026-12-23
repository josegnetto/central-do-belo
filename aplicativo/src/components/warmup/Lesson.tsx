import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StarGuide, type Mood } from "@/components/brand/StarGuide";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { useRoom } from "@/hooks/useRoom";
import { colors } from "@/theme/colors";

interface Props {
  mood?: Mood;
  /** O que a estrela diz. */
  say: string;
  /** Estrela pequena ao lado do balão, quando a lição precisa de espaço. */
  side?: boolean;
  /** Tamanho da estrela quando ela fica em cima do balão. */
  star?: number;
  children: ReactNode;
  footer: ReactNode;
}

/** Uma lição do aquecimento: a estrela fala, a pessoa mexe, o botão segue. */
export function Lesson({ mood = "olha", say, side, star, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  const { pad } = useColumn();
  const { tall, short, free } = useRoom();
  const above = tall && !side;
  const size = above ? (star ?? Math.min(176, Math.max(96, free - 616))) : short ? 56 : 72;
  return (
    <View style={styles.fill}>
      <ScrollView style={styles.fill} contentContainerStyle={[styles.body, { paddingHorizontal: pad }]} showsVerticalScrollIndicator={false}>
        <View style={above ? styles.above : [styles.side, short && styles.sideShort]}>
          <StarGuide size={size} mood={mood} />
          <View style={[styles.bubble, above ? styles.bubbleAbove : styles.bubbleSide, short && styles.bubbleShort]}>
            <View style={[styles.tip, above ? styles.tipAbove : styles.tipSide]} />
            <Reveal key={say} y={5}>
              <T size={above ? 18 : short ? 15 : 16} weight={600} align={above ? "center" : "left"} leading={1.35} accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.2}>
                {say}
              </T>
            </Reveal>
          </View>
        </View>
        {children}
      </ScrollView>
      <View style={[styles.footer, { paddingHorizontal: pad, paddingBottom: Math.max(insets.bottom, 18) }]}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { flexGrow: 1, justifyContent: "space-evenly", gap: 16, paddingVertical: 6 },
  above: { alignItems: "center", gap: 6 },
  side: { flexDirection: "row", alignItems: "center", gap: 12 },
  sideShort: { gap: 10 },
  bubble: { backgroundColor: colors.card, borderRadius: 24, justifyContent: "center" },
  // Altura mínima para o balão não pular quando a fala muda de tamanho.
  bubbleAbove: { alignSelf: "stretch", minHeight: 82, paddingVertical: 15, paddingHorizontal: 20 },
  bubbleSide: { flex: 1, minHeight: 90, paddingVertical: 12, paddingHorizontal: 16 },
  bubbleShort: { minHeight: 80, paddingVertical: 9, paddingHorizontal: 14 },
  tip: { position: "absolute", width: 16, height: 16, borderRadius: 3, backgroundColor: colors.card, transform: [{ rotate: "45deg" }] },
  tipAbove: { top: -5, left: "50%", marginLeft: -8 },
  tipSide: { left: -5, top: "50%", marginTop: -8 },
  footer: { paddingTop: 12, gap: 14 },
});
