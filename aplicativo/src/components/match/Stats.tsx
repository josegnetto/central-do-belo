import { StyleSheet, View } from "react-native";
import { Card, Hairline } from "@/components/ui/Card";
import { useTween } from "@/hooks/useTween";
import { Big, T } from "@/components/ui/Text";
import type { Stat } from "@/lib/types";
import { colors } from "@/theme/colors";

/** Números do jogo. Vermelho é o Belo, branco é o outro time. */
export function Stats({ stats, rival }: { stats: Stat[]; rival: string }) {
  return (
    <Card style={styles.card}>
      <View style={styles.legend} accessible={false} importantForAccessibility="no-hide-descendants">
        <Key color={colors.red} label="Belo" />
        <Key color={colors.light} label={rival} />
      </View>
      {stats.map((stat, i) => (
        <View key={stat.label} style={styles.block}>
          {i > 0 && <Hairline style={styles.line} />}
          <Line stat={stat} rival={rival} />
        </View>
      ))}
    </Card>
  );
}

const Key = ({ color, label }: { color: string; label: string }) => (
  <View style={styles.key}>
    <View style={[styles.keyDot, { backgroundColor: color }]} />
    <T size={14} weight={600} color={colors.text2}>
      {label}
    </T>
  </View>
);

function Line({ stat, rival }: { stat: Stat; rival: string }) {
  const suffix = stat.percent ? "%" : "";
  const top = Math.max(stat.belo, stat.rival, 1);
  // Posse divide a barra inteira. O resto compara com o maior dos dois.
  const left = useTween(stat.percent ? stat.belo : (stat.belo / top) * 100);
  const right = useTween(stat.percent ? stat.rival : (stat.rival / top) * 100);
  const size = stat.percent ? 52 : 36;
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${stat.label}: Belo ${stat.belo}${suffix}, ${rival} ${stat.rival}${suffix}`}>
      <View style={styles.numbers}>
        <Big size={size}>{`${stat.belo}${suffix}`}</Big>
        <T size={15} weight={500} color={colors.text2}>
          {stat.label}
        </T>
        <Big size={size}>{`${stat.rival}${suffix}`}</Big>
      </View>
      {stat.percent ? (
        <View style={styles.bars}>
          <View style={[styles.bar, styles.tall, { flex: left, backgroundColor: colors.red }]} />
          <View style={[styles.bar, styles.tall, { flex: right, backgroundColor: colors.light }]} />
        </View>
      ) : (
        <View style={styles.bars}>
          <View style={[styles.track, styles.trackLeft]}>
            <View style={[styles.bar, { width: `${left}%`, backgroundColor: colors.red }]} />
          </View>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${right}%`, backgroundColor: colors.light }]} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 16 },
  legend: { flexDirection: "row", justifyContent: "space-between" },
  key: { flexDirection: "row", alignItems: "center", gap: 7 },
  keyDot: { width: 10, height: 10, borderRadius: 5 },
  block: { gap: 16 },
  line: {},
  stat: { gap: 12 },
  numbers: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  bars: { flexDirection: "row", gap: 4 },
  bar: { height: 8, borderRadius: 4 },
  tall: { height: 14, borderRadius: 7 },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.up, overflow: "hidden" },
  trackLeft: { alignItems: "flex-end" },
});
