import { StyleSheet, View } from "react-native";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { POINTS, STARTERS } from "@/lib/rules/points";
import { colors } from "@/theme/colors";

/** vazio: falta palpitar. valendo: palpite dado. ganho: ponto na conta. zero: não veio. */
export type MeterState = "vazio" | "valendo" | "ganho" | "zero";

const PARTS: { worth: number; label: string; tight?: string; said: string }[] = [
  { worth: POINTS.winner, label: "Quem\nganha", said: "Quem ganha" },
  { worth: POINTS.exact, label: "Placar\nexato", said: "Placar exato" },
  { worth: POINTS.first, label: "Primeiro\ngol", tight: "1º\ngol", said: "Primeiro gol" },
  { worth: STARTERS * POINTS.starter, label: "Os 11\ndo time", said: "Os 11 do time" },
];
const SAID = { vazio: "falta palpitar", valendo: "valendo", ganho: "ganhou", zero: "não veio" };

/** Os 26 pontos de um jogo em quatro blocos, cada um do tamanho do que vale. */
export function PointsMeter({ states, height = 40, labels, got }: { states: readonly MeterState[]; height?: number; labels?: boolean; /** Quanto entrou em cada bloco, quando não foi tudo. */ got?: readonly number[] }) {
  const { small } = useColumn();
  return (
    <View style={styles.row}>
      {PARTS.map((part, i) => {
        const state = states[i];
        return (
          <View key={part.said} style={[styles.part, { flex: part.worth }]} accessible accessibilityLabel={`${part.said}, ${part.worth} pontos, ${SAID[state]}`}>
            <View style={[styles.block, styles[state], { height, borderRadius: height * 0.34 }]}>
              <Pop key={state} from={state === "vazio" ? 1 : 0.5}>
                <Big size={height * 0.62} color={state === "vazio" || state === "zero" ? colors.text2 : state === "valendo" ? colors.ink : colors.white}>
                  {state === "ganho" ? `+${got?.[i] ?? part.worth}` : state === "zero" ? 0 : part.worth}
                </Big>
              </Pop>
            </View>
            {labels && (
              <T size={12.5} weight={500} color={state === "vazio" ? colors.text2 : colors.white} align="center" leading={1.2} maxFontSizeMultiplier={1.05}>
                {(small && part.tight) || part.label}
              </T>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 5 },
  part: { gap: 7 },
  block: { alignItems: "center", justifyContent: "center" },
  vazio: { borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.dash },
  valendo: { backgroundColor: colors.white },
  ganho: { backgroundColor: colors.red },
  zero: { backgroundColor: colors.glassUp },
});
