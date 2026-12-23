import { StyleSheet, View } from "react-native";
import { Card, Hairline } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import type { MatchEvent } from "@/lib/types";
import { colors } from "@/theme/colors";

/** Lances do jogo, o mais novo em cima. */
export function Events({ events }: { events: MatchEvent[] }) {
  if (events.length === 0) {
    return (
      <Card style={styles.empty}>
        <Icon name="ball" size={34} />
        <T size={15} color={colors.text2} align="center" leading={1.4}>
          A bola está rolando. Os gols, cartões e trocas aparecem aqui.
        </T>
      </Card>
    );
  }
  return (
    <Card padding={6} style={styles.card}>
      {[...events].reverse().map((event, i) => (
        <Reveal key={`${event.minute}-${event.title}`} y={-10}>
          {i > 0 && <Hairline style={styles.line} />}
          <View style={styles.row} accessible accessibilityLabel={`${event.minute} minutos. ${event.title}. ${event.detail}`}>
            <T size={15} weight={600} color={colors.text2} style={styles.minute}>
              {`${event.minute}'`}
            </T>
            <View style={[styles.icon, { backgroundColor: event.kind === "gol" && event.team === "belo" ? colors.red : colors.up }]}>
              <Icon name={event.kind === "gol" ? "ball" : event.kind === "troca" ? "swap" : "yellow"} size={18} />
            </View>
            <View style={styles.text}>
              <T size={16} weight={600}>
                {event.title}
              </T>
              <T size={13.5} color={colors.text3}>
                {event.detail}
              </T>
            </View>
          </View>
        </Reveal>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 16 },
  empty: { alignItems: "center", gap: 14, paddingVertical: 28 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 62 },
  minute: { width: 34 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 2 },
  line: { marginLeft: 94 },
});
