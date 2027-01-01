import { StyleSheet, View } from "react-native";
import { colors } from "@/theme/colors";
import { Icon, type IconName } from "./Icon";
import { Press } from "./Press";
import { T } from "./Text";

/** Linha que leva a outra página ou faz uma ação. */
export function LinkRow({ icon, label, detail, onPress, go = true }: { icon: IconName; label: string; detail?: string; onPress: () => void; go?: boolean }) {
  return (
    <Press sink={0.98} onPress={onPress} accessibilityLabel={detail ? `${label}. ${detail}` : label} style={styles.row}>
      <View style={styles.icon}>
        <Icon name={icon} size={20} color={colors.hot} />
      </View>
      <View style={styles.text}>
        <T size={16} weight={600}>
          {label}
        </T>
        {detail && (
          <T size={13.5} color={colors.text3} leading={1.3}>
            {detail}
          </T>
        )}
      </View>
      {go && <Icon name="next" size={18} color={colors.text3} />}
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 66 },
  icon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 1 },
});
