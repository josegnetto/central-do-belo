import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, LinearTransition } from "react-native-reanimated";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { T } from "@/components/ui/Text";
import { useTween } from "@/hooks/useTween";
import { useRoom } from "@/hooks/useRoom";
import { haptics } from "@/lib/haptics";
import { BOX_SIZE } from "@/lib/rules/ranking";
import { climbTable, CLIMB_FROM } from "@/lib/warmup";
import { colors } from "@/theme/colors";
import { Lesson } from "./Lesson";

const CLIMB = 1100;
const move = LinearTransition.duration(CLIMB).easing(Easing.inOut(Easing.cubic));

/** Os pontos viram lugar no ranking. A pessoa soma e se vê passar os outros. */
export function RankStep({ total, onNext }: { total: number; onNext: () => void }) {
  const { short, tall, free } = useRoom();
  const [added, setAdded] = useState(false);
  const target = added ? CLIMB_FROM + total : CLIMB_FROM;
  const shown = Math.round(useTween(target, { duration: CLIMB }));
  const rows = climbTable(target, short);
  const height = tall ? (free < 760 ? 50 : 52) : short ? 37 : 41;
  return (
    <Lesson
      side
      say={added ? `Você passou 5 pessoas e entrou no Camarote, o lugar dos ${BOX_SIZE} primeiros!` : `Ponto faz você subir no ranking da torcida. Some os seus ${total} e veja.`}
      mood={added ? "surpresa" : "olha"}
      footer={
        added ? (
          <Button label="Próximo" onPress={onNext} />
        ) : (
          <Button
            label={`Somar ${total} pontos`}
            icon="plus"
            tone="red"
            onPress={() => {
              setAdded(true);
              haptics.win();
            }}
          />
        )
      }
    >
      <View style={styles.list}>
        {rows.map((row) => (
          <Animated.View key={row.name} layout={move} style={row.me && styles.above}>
            <View
              style={[styles.row, { height }, row.me && styles.me]}
              accessible
              accessibilityLabel={`${row.position}º, ${row.name}, ${row.points} pontos`}
            >
              <T size={15} weight={600} color={row.me ? colors.white : colors.text3} style={styles.position} maxFontSizeMultiplier={1.1}>
                {row.position}
              </T>
              <Avatar name={row.name} size={height - (short ? 9 : 14)} tone={row.me ? "deep" : "up"}>
                {row.me && <Icon name="user" size={(height - 14) * 0.5} filled />}
              </Avatar>
              <T size={16} weight={600} numberOfLines={1} style={styles.name} maxFontSizeMultiplier={1.15}>
                {row.name}
              </T>
              <T size={15} weight={600} maxFontSizeMultiplier={1.15}>
                {`${row.me ? shown : row.points} pts`}
              </T>
            </View>
          </Animated.View>
        )).flatMap((element, i) =>
          rows[i].position === BOX_SIZE
            ? [
                element,
                <Animated.View key="camarote" layout={move} style={styles.line} accessible accessibilityLabel={`Daqui para cima é o Camarote, os ${BOX_SIZE} primeiros`}>
                  <View style={styles.dash} />
                  <Icon name="up" size={15} color={colors.hot} stroke={2.6} />
                  <T size={13} weight={600} color={colors.hot} maxFontSizeMultiplier={1.1}>
                    Camarote
                  </T>
                  <View style={styles.dash} />
                </Animated.View>,
              ]
            : [element],
        )}
      </View>
    </Lesson>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.card, borderRadius: 28, padding: 10 },
  above: { zIndex: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, borderRadius: 18 },
  me: { backgroundColor: colors.red },
  position: { width: 30 },
  name: { flex: 1 },
  line: { flexDirection: "row", alignItems: "center", gap: 6, height: 30, paddingHorizontal: 12 },
  dash: { flex: 1, height: 0, borderTopWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(255,90,78,0.55)", marginHorizontal: 4 },
});
