import { StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { colors } from "@/theme/colors";

export interface StreakStep {
  state: "feito" | "agora" | "falta" | "folga" | "premio" | "ganhou";
  label?: string;
}

/** Jogos seguidos em bolinhas ligadas por uma linha. A última é o prêmio. */
export function StreakRow({ steps, size = 40 }: { steps: StreakStep[]; size?: number }) {
  return (
    <View style={styles.row}>
      {steps.map((step, i) => {
        const lit = step.state === "feito" || step.state === "ganhou";
        const reached = (at: number) => ["feito", "folga", "ganhou"].includes(steps[at]?.state);
        // Cada bolinha desenha só as suas duas metades da linha, para nenhuma passar por cima da vizinha.
        const top = size / 2 - 1.5;
        return (
          <View key={i} style={styles.cell}>
            {i > 0 && <View style={[styles.link, { top, left: 0, right: "50%", backgroundColor: reached(i) ? colors.red : colors.up }]} />}
            {i < steps.length - 1 && <View style={[styles.link, { top, left: "50%", right: 0, backgroundColor: reached(i + 1) ? colors.red : colors.up }]} />}
            <View
              style={[
                styles.dot,
                { width: size, height: size, borderRadius: size / 2 },
                lit ? { backgroundColor: colors.red } : step.state === "folga" || step.state === "agora" ? { backgroundColor: colors.white } : styles.empty,
              ]}
            >
              {step.state === "feito" && (
                <Pop>
                  <Icon name="check" size={size * 0.48} stroke={2.4} />
                </Pop>
              )}
              {step.state === "agora" && <Icon name="ball" size={size * 0.52} color={colors.ink} />}
              {step.state === "folga" && (
                <Pop>
                  <Icon name="shield" size={size * 0.52} color={colors.red} filled />
                </Pop>
              )}
              {step.state === "premio" && (
                <Big size={size * 0.44} color={colors.text2}>
                  +5
                </Big>
              )}
              {step.state === "ganhou" && (
                <Pop from={0.2}>
                  <Big size={size * 0.46}>+5</Big>
                </Pop>
              )}
            </View>
            {step.label && (
              <T size={12} weight={500} color={step.state === "falta" ? colors.text3 : colors.white} align="center" numberOfLines={1} maxFontSizeMultiplier={1.1}>
                {step.label}
              </T>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  cell: { flex: 1, alignItems: "center", gap: 7 },
  link: { position: "absolute", height: 3 },
  dot: { alignItems: "center", justifyContent: "center" },
  empty: { backgroundColor: colors.card, borderWidth: 2, borderStyle: "dashed", borderColor: colors.dash },
});
