import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { StarGuide, type Mood } from "@/components/brand/StarGuide";
import { T } from "@/components/ui/Text";
import { colors } from "@/theme/colors";

/** A estrela explicando alguma coisa, com o texto num balão ao lado. */
export function StarSays({ children, mood, size = 64, action }: { children: ReactNode; mood?: Mood; size?: number; action?: ReactNode }) {
  return (
    <View style={styles.row}>
      <StarGuide size={size} mood={mood} />
      <View style={styles.bubble}>
        <View style={styles.tip} />
        {typeof children === "string" ? (
          <T size={15.5} weight={500} leading={1.38}>
            {children}
          </T>
        ) : (
          children
        )}
        {action}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  bubble: { flex: 1, backgroundColor: colors.card, borderRadius: 22, paddingVertical: 13, paddingHorizontal: 16, gap: 12, minHeight: 56, justifyContent: "center" },
  tip: { position: "absolute", left: -5, top: "50%", marginTop: -7, width: 14, height: 14, borderRadius: 3, backgroundColor: colors.card, transform: [{ rotate: "45deg" }] },
});
