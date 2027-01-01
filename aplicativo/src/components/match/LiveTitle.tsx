import { use, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Crest } from "@/components/brand/Crest";
import { PageScroll } from "@/components/ui/pageScroll";
import { Big, T } from "@/components/ui/Text";
import { TEAMS } from "@/lib/data";
import { colors } from "@/theme/colors";
import { LiveDot } from "./LiveDot";

interface Props {
  belo: number;
  rival: number;
  rivalCode: string;
  /** "2º tempo" ou "Fim de jogo". */
  period: string;
  clock: string;
  ended: boolean;
  /** Quanto a página sobe até o placar grande sair de vista. */
  after: number;
}

/** Nome da página do jogo. Quando o placar grande sai de vista, ele aparece aqui, pequeno. */
export function LiveTitle({ belo, rival, rivalCode, period, clock, ended, after }: Props) {
  const { y } = use(PageScroll)!;
  const [away, setAway] = useState(false);
  const t = useSharedValue(0);
  useAnimatedReaction(
    () => y.get() > after,
    (now, before) => {
      if (now === (before ?? false)) return;
      t.set(withTiming(now ? 1 : 0, { duration: 240 }));
      scheduleOnRN(setAway, now);
    },
  );
  const name = useAnimatedStyle(() => ({ opacity: 1 - t.get(), transform: [{ translateY: t.get() * -18 }] }));
  const score = useAnimatedStyle(() => ({ opacity: t.get(), transform: [{ translateY: (1 - t.get()) * 18 }] }));
  const title = ended ? "Fim de jogo" : `Ao vivo, ${period}`;
  return (
    <View
      style={styles.box}
      accessible
      accessibilityRole="header"
      accessibilityLabel={away ? `${title}. Belo ${belo}, ${TEAMS[rivalCode].short} ${rival}` : title}
    >
      <Animated.View style={[styles.line, name]}>
        {!ended && <LiveDot />}
        <T size={16.5} weight={600} numberOfLines={1} maxFontSizeMultiplier={1.15}>
          {title}
        </T>
      </Animated.View>
      <Animated.View style={[styles.line, styles.over, score]}>
        <Crest code="BOT" size={26} />
        <Big size={36}>{belo}</Big>
        <T size={13.5} weight={700} color={ended ? colors.text2 : colors.hot} align="center" style={styles.clock} maxFontSizeMultiplier={1.1}>
          {ended ? "Fim" : clock}
        </T>
        <Big size={36}>{rival}</Big>
        <Crest code={rivalCode} size={26} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 40, justifyContent: "center", overflow: "hidden" },
  line: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  over: { position: "absolute", left: 0, right: 0, gap: 10 },
  clock: { minWidth: 34 },
});
