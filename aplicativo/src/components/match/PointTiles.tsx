import { StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import type { ScorePart } from "@/lib/scoreParts";
import { points } from "@/lib/words";
import { colors } from "@/theme/colors";

/** As quatro contas do jogo, duas por linha. O que valeu acende. */
export function PointTiles({ parts, reveal, bg = colors.card }: { parts: ScorePart[]; reveal?: boolean; bg?: string }) {
  return (
    <View style={styles.grid}>
      {parts.map((part, i) => {
        const on = part.got > 0;
        return (
          <View
            key={part.id}
            style={[styles.tile, { backgroundColor: bg }]}
            accessible
            accessibilityLabel={`${part.title}: ${points(part.got)} de ${part.max}. ${part.detail}.`}
          >
            <View style={styles.top}>
              <Pop key={reveal ? `${part.id}-${part.got}` : part.id} delay={reveal ? 200 + i * 90 : 0} from={0.6}>
                <Big size={36} color={on ? colors.white : "#7b7b83"}>
                  {on ? `+${part.got}` : "0"}
                </Big>
              </Pop>
              <View style={[styles.mark, on ? styles.markOn : styles.markOff]}>
                <Icon name={on ? "check" : "minus"} size={15} color={on ? colors.white : colors.text3} stroke={2.8} />
              </View>
            </View>
            <View style={styles.text}>
              <T size={15} weight={600} color={on ? colors.white : colors.text2}>
                {part.title}
              </T>
              <T size={13} color={colors.text3} leading={1.32}>
                {part.detail}
              </T>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { flexGrow: 1, flexBasis: "46%", borderRadius: 24, padding: 15, gap: 12 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  mark: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  markOn: { backgroundColor: colors.red },
  markOff: { backgroundColor: colors.up },
  text: { gap: 2 },
});
