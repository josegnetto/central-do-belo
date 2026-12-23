import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useStory } from "@/components/stories/room";
import { Avatar } from "@/components/ui/Avatar";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import { useTween } from "@/hooks/useTween";
import { haptics } from "@/lib/haptics";
import { BOX_SIZE } from "@/lib/rules/ranking";
import { climbTable, CLIMB_FROM } from "@/lib/warmup";
import { colors } from "@/theme/colors";

const CLIMB = 1200;
const LINE = 34;
const BEFORE = ["Cada ponto faz", "você subir"];
const AFTER = ["Você entrou", "no Camarote!"];

/** Os pontos viram lugar no ranking: a pessoa se vê passando os outros. */
export function RankPage({ total }: { total: number }) {
  const { width, height, top, bottom, beat, active } = useStory();
  const added = beat > 0;
  const inner = width - 40;
  const max = height * 0.1;
  const start = top + Math.max(headlineHeight(BEFORE, inner, max), headlineHeight(AFTER, inner, max)) + 10 + 46;
  const open = height - start - bottom;
  const few = open < 380;
  const target = added ? CLIMB_FROM + total : CLIMB_FROM;
  const shown = Math.round(useTween(target, { duration: CLIMB }));
  const rows = climbTable(target, few);
  // O lugar de cada um muda na hora em que a pessoa passa por ele.
  const now = new Map(climbTable(shown, few).map((row) => [row.name, row.position]));
  const tall = Math.min(60, (open - LINE) / rows.length);

  useEffect(() => {
    if (active && added) haptics.win();
  }, [active, added]);

  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Reveal key={added ? "depois" : "antes"} y={10} style={styles.words}>
          <Headline lines={added ? AFTER : BEFORE} width={inner} max={max} color={colors.ink} />
          <T size={16} weight={500} color={colors.ink2} leading={1.35} numberOfLines={2} maxFontSizeMultiplier={1.1}>
            {added ? `É o lugar dos ${BOX_SIZE} primeiros da torcida.` : `Somando os seus ${total}…`}
          </T>
        </Reveal>
      </View>
      <View style={[styles.list, { height: rows.length * tall + LINE }]}>
        {rows.map((row, i) => (
          <Moving key={row.name} y={i * tall + (row.position > BOX_SIZE ? LINE : 0)} above={row.me}>
            <View style={[styles.row, { height: tall }, row.me && styles.me]} accessible accessibilityLabel={`${row.position}º, ${row.name}, ${row.points} pontos`}>
              <T size={15} weight={700} color={row.me ? colors.white : colors.ink2} style={styles.position} maxFontSizeMultiplier={1.1}>
                {`${now.get(row.name)}º`}
              </T>
              <Avatar name={row.name} size={tall - 14} tone={row.me ? "deep" : "grey"}>
                {row.me && <Icon name="user" size={(tall - 14) * 0.5} filled />}
              </Avatar>
              <T size={16.5} weight={600} color={row.me ? colors.white : colors.ink} numberOfLines={1} style={styles.name} maxFontSizeMultiplier={1.1}>
                {row.name}
              </T>
              <T size={15.5} weight={700} color={row.me ? colors.white : colors.ink} maxFontSizeMultiplier={1.1}>
                {`${row.me ? shown : row.points} pts`}
              </T>
            </View>
          </Moving>
        ))}
        <View style={[styles.line, { top: rows.findIndex((row) => row.position > BOX_SIZE) * tall }]} accessible accessibilityLabel={`Daqui para cima é o Camarote, os ${BOX_SIZE} primeiros`}>
          <View style={styles.dash} />
          <Icon name="up" size={15} color={colors.red} stroke={2.6} />
          <T size={13.5} weight={700} color={colors.red} maxFontSizeMultiplier={1.1}>
            Camarote
          </T>
          <View style={styles.dash} />
        </View>
      </View>
    </>
  );
}

/** Linha que anda até o lugar novo quando a ordem muda. */
function Moving({ y, above, children }: { y: number; above: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const at = useSharedValue(y);
  useEffect(() => {
    at.set(reduced ? y : withTiming(y, { duration: CLIMB, easing: Easing.inOut(Easing.cubic) }));
  }, [at, reduced, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: at.get() }] }));
  return <Animated.View style={[styles.moving, above && styles.above, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20 },
  words: { gap: 11 },
  list: { marginHorizontal: 10 },
  moving: { position: "absolute", left: 0, right: 0, top: 0 },
  above: { zIndex: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 12, paddingRight: 16, borderRadius: 24 },
  me: { backgroundColor: colors.red },
  position: { width: 40 },
  name: { flex: 1 },
  line: { position: "absolute", left: 0, right: 0, flexDirection: "row", alignItems: "center", gap: 6, height: LINE, paddingHorizontal: 12 },
  dash: { flex: 1, height: 0, borderTopWidth: 2, borderStyle: "dashed", borderColor: "rgba(214,45,35,0.45)", marginHorizontal: 4 },
});
