import { StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { T } from "@/components/ui/Text";
import type { Movement } from "@/lib/types";
import { colors } from "@/theme/colors";

/** Uma negociação: seta para dentro é chegada, para fora é saída. */
export function MovementRow({ item }: { item: Movement }) {
  const arrives = item.way === "chega";
  const official = item.status === "Oficial";
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${arrives ? "Chegada" : "Saída"}: ${item.name}, ${item.detail}. ${item.status}.`}
    >
      <View style={[styles.icon, { backgroundColor: official ? colors.red : colors.up }]}>
        <Icon name={arrives ? "in" : "out"} size={19} stroke={2.2} />
      </View>
      <View style={styles.text}>
        <T size={16} weight={600} numberOfLines={1}>
          {item.name}
        </T>
        <T size={13.5} color={colors.text3} leading={1.3}>
          {item.detail}
        </T>
      </View>
      <T size={14} weight={official ? 600 : 500} color={official ? colors.pink : colors.text2}>
        {item.status}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 2 },
});
