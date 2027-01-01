import { StyleSheet, View } from "react-native";
import { Avatar } from "@/components/ui/Avatar";
import { Card, CardTitle } from "@/components/ui/Card";
import { Big, T } from "@/components/ui/Text";
import type { RankedFan } from "@/lib/types";
import { points as pointsText } from "@/lib/words";
import { colors } from "@/theme/colors";

const HEIGHT = [110, 88, 72];

/** Os três primeiros, no pódio. */
export function Podium({ title, aside, fans, me }: { title: string; aside?: string; fans: { name: string; points: number }[]; me?: string }) {
  // Segundo, primeiro, terceiro: a ordem em que se vê um pódio.
  const order = [1, 0, 2].filter((i) => fans[i]);
  return (
    <Card style={styles.card}>
      <CardTitle aside={aside}>{title}</CardTitle>
      <View style={styles.row}>
        {order.map((i) => {
          const fan: RankedFan = fans[i];
          const first = i === 0;
          return (
            <View key={fan.name} style={styles.column} accessible accessibilityLabel={`${i + 1}º lugar, ${fan.name}, ${pointsText(fan.points)}`}>
              <Avatar name={fan.name} size={first ? 54 : 46} tone={first ? "red" : "up"} />
              <T size={14} weight={600} align="center" numberOfLines={1} maxFontSizeMultiplier={1.1}>
                {fan.name === me ? "Você" : fan.name}
              </T>
              <View style={[styles.block, { height: HEIGHT[i], backgroundColor: first ? colors.red : colors.up }]}>
                <Big size={first ? 48 : 38}>{`${i + 1}º`}</Big>
                <T size={13} weight={500} color={first ? colors.white : colors.text2} maxFontSizeMultiplier={1.1}>
                  {`${fan.points} pts`}
                </T>
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 18, paddingBottom: 0 },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  column: { flex: 1, alignItems: "center", gap: 8 },
  block: { alignSelf: "stretch", borderTopLeftRadius: 20, borderTopRightRadius: 20, alignItems: "center", justifyContent: "center", gap: 7 },
});
