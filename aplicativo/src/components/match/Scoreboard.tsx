import { StyleSheet, View } from "react-native";
import { Crest } from "@/components/brand/Crest";
import { Ring } from "@/components/ui/Ring";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { TEAMS } from "@/lib/data";
import type { Goal } from "@/lib/types";
import { colors } from "@/theme/colors";
import { scorers } from "./ScorePanels";

interface Props {
  belo: number;
  rival: number;
  rivalCode: string;
  goals?: Goal[];
  /** O que vai na bolinha do meio: minuto ou "Fim". */
  center: string;
  /** Quanto do jogo já passou, de 0 a 1. Sem isso a bolinha não tem anel. */
  progress?: number;
  size?: "big" | "medium";
}

/** Placar em dois cartões, com o relógio no meio. */
export function Scoreboard({ belo, rival, rivalCode, goals = [], center, progress, size = "big" }: Props) {
  const { small: narrow } = useColumn();
  const digit = (size === "big" ? 188 : 150) * (narrow ? 0.84 : 1);
  const middle = progress === undefined ? 60 : 104;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Belo ${belo}, ${TEAMS[rivalCode].short} ${rival}. ${center}. ${goals.map((g) => `Gol de ${g.player}, ${g.minute} minutos`).join(". ")}`}
    >
      <View style={[styles.side, { backgroundColor: colors.red }]}>
        <View style={styles.team}>
          <Crest code="BOT" size={34} />
          <T size={18} weight={700}>
            Belo
          </T>
        </View>
        <Pop key={belo} from={0.8} style={styles.left}>
          <Big size={digit}>{belo}</Big>
        </Pop>
        <View style={styles.names}>
          {scorers(goals.filter((g) => g.team === "belo")).map((line) => (
            <T key={line} size={14} weight={600}>
              {line}
            </T>
          ))}
        </View>
      </View>
      <View style={[styles.side, styles.sideRight]}>
        <View style={styles.team}>
          <T size={18} weight={700} color={colors.ink} numberOfLines={1} style={styles.shrink}>
            {TEAMS[rivalCode].short}
          </T>
          <Crest code={rivalCode} size={34} />
        </View>
        <Pop key={rival} from={0.8} style={styles.right}>
          <Big size={digit} color={colors.ink}>
            {rival}
          </Big>
        </Pop>
        <View style={[styles.names, styles.right]}>
          {scorers(goals.filter((g) => g.team === "rival")).map((line) => (
            <T key={line} size={14} weight={600} color={colors.ink} align="right">
              {line}
            </T>
          ))}
        </View>
      </View>
      <View style={[styles.middle, { width: middle, height: middle, borderRadius: middle / 2, marginLeft: -middle / 2, marginTop: -middle / 2 }]}>
        {progress === undefined ? (
          <T size={15} weight={700} maxFontSizeMultiplier={1}>
            {center}
          </T>
        ) : (
          <Ring size={86} stroke={6} progress={progress} fromZero={false}>
            <Big size={32}>{center}</Big>
          </Ring>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 6 },
  side: { flex: 1, borderRadius: 34, padding: 17, gap: 20 },
  sideRight: { backgroundColor: colors.light, alignItems: "flex-end" },
  team: { flexDirection: "row", alignItems: "center", gap: 9, maxWidth: "100%" },
  shrink: { flexShrink: 1 },
  left: { alignItems: "flex-start" },
  right: { alignItems: "flex-end" },
  names: { gap: 2, minHeight: 38, justifyContent: "flex-end", flexGrow: 1 },
  middle: { position: "absolute", left: "50%", top: "50%", backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
});
