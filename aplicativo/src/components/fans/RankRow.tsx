import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Avatar } from "@/components/ui/Avatar";
import { Press } from "@/components/ui/Press";
import { T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { points as pointsText } from "@/lib/words";
import { colors } from "@/theme/colors";

interface Props {
  position: number;
  name: string;
  points: number;
  me?: boolean;
  detail?: string;
  /** Botão antes dos pontos. */
  action?: ReactNode;
  onPress?: () => void;
  selected?: boolean;
  hint?: string;
}

/** Uma linha de ranking. A sua fica vermelha. */
export function RankRow({ position, name, points, me, detail, action, onPress, selected, hint }: Props) {
  const { small } = useColumn();
  const who = me ? "Você" : name;
  const label = `${position}º, ${who}, ${pointsText(points)}${detail ? `. ${detail}` : ""}`;
  const content = (
    <>
      <T size={15} weight={600} color={me ? colors.white : colors.text3} style={position > 99 ? styles.wide : styles.position} maxFontSizeMultiplier={1.1}>
        {position}
      </T>
      <Avatar name={name} size={38} tone={me ? "deep" : selected ? "white" : "up"} />
      <View style={styles.text}>
        <T size={16} weight={600} numberOfLines={1}>
          {who}
        </T>
        {detail && (
          <T size={13} color={me ? colors.white : colors.text3} numberOfLines={2} leading={1.25}>
            {detail}
          </T>
        )}
      </View>
    </>
  );
  return (
    <View style={me && styles.me}>
      <View style={styles.row}>
        {onPress ? (
          <Press
            sink={0.98}
            feel="tick"
            onPress={onPress}
            accessibilityLabel={label}
            accessibilityHint={hint}
            accessibilityState={{ selected: !!selected }}
            style={styles.main}
          >
            {content}
          </Press>
        ) : (
          <View style={styles.main} accessible accessibilityLabel={label}>
            {content}
          </View>
        )}
        {!small && action}
        <T size={15} weight={600} accessible={false} importantForAccessibility="no" style={styles.points} maxFontSizeMultiplier={1.15}>
          {`${points} pts`}
        </T>
      </View>
      {/* No celular mais estreito o botão desce, para o nome caber. */}
      {small && action ? <View style={styles.below}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 60 },
  me: { backgroundColor: colors.red, borderRadius: 20, marginHorizontal: -10, paddingHorizontal: 10 },
  main: { flex: 1, flexDirection: "row", alignItems: "center", gap: 11, minHeight: 60 },
  position: { width: 20 },
  wide: { width: 30 },
  text: { flex: 1, gap: 1 },
  points: { flexShrink: 0 },
  below: { paddingLeft: 80, paddingBottom: 12, alignItems: "flex-start" },
});
