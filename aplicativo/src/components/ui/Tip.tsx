import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "@/theme/colors";
import { Icon, type IconName } from "./Icon";
import { T } from "./Text";

/** Recado curto do app: um desenho, uma frase e, se precisar, o que fazer. */
export function Tip({ icon, children, action }: { icon: IconName; children: string; action?: ReactNode }) {
  return (
    <View style={styles.tip}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Icon name={icon} size={22} filled={icon === "cup" || icon === "fire"} />
        </View>
        <T size={16} weight={500} leading={1.4} style={styles.text} accessibilityLiveRegion="polite">
          {children}
        </T>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  tip: { backgroundColor: colors.card, borderRadius: 30, padding: 16, gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  icon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  text: { flex: 1 },
});
