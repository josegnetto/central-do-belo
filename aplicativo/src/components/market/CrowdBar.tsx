import { StyleSheet, View } from "react-native";
import { useTween } from "@/hooks/useTween";
import { T } from "@/components/ui/Text";
import type { MarketVote } from "@/lib/types";
import { colors } from "@/theme/colors";

/** Quanto da torcida pensa igual a você. */
export function CrowdBar({ vote, answer }: { vote: MarketVote; answer: boolean }) {
  const share = answer ? vote.crowdYes : 100 - vote.crowdYes;
  const width = useTween(share, { from: 0, duration: 800 });
  return (
    <View style={styles.box}>
      <T size={15} weight={600}>
        {`${share}% da torcida pensa como você`}
      </T>
      <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants">
        <View style={[styles.bar, { width: `${width}%`, backgroundColor: colors.hot }]} />
        <View style={[styles.bar, styles.rest]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, gap: 9 },
  row: { flexDirection: "row", gap: 4 },
  bar: { height: 10, borderRadius: 5 },
  rest: { flex: 1, backgroundColor: colors.bar },
});
