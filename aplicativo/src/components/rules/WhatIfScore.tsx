import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Press } from "@/components/ui/Press";
import { Count } from "@/components/ui/Count";
import { Pop } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/Icon";
import { Big, T } from "@/components/ui/Text";
import { scoreline, scoreMatch, type Guess } from "@/lib/rules/points";
import { colors } from "@/theme/colors";

const GUESS: Guess = { belo: 2, rival: 1, first: 11 };
const ENDINGS = [
  { belo: 2, rival: 1, text: "Placar cravado. Valem as duas contas." },
  { belo: 3, rival: 1, text: "O Belo venceu, como você disse. Só o placar foi outro." },
  { belo: 1, rival: 1, text: "Deu empate e você disse vitória. Ninguém perde ponto, só não ganha." },
  { belo: 0, rival: 1, text: "O Belo perdeu e você disse vitória. No próximo tem mais 26." },
];

/** "E se terminar…": a pessoa muda o placar final e vê os pontos mudarem. */
export function WhatIfScore() {
  const [index, setIndex] = useState(0);
  const end = ENDINGS[index];
  const score = scoreMatch(GUESS, null, { belo: end.belo, rival: end.rival, first: "ninguem", starters: [] });
  const lines = [
    { label: "Quem ganha", got: score.winner },
    { label: "Placar exato", got: score.exact },
  ];
  return (
    <View style={styles.box}>
      <T size={15} color={colors.text2} leading={1.4}>
        Você disse Belo 2 a 1. E se terminar…
      </T>
      <View style={styles.row}>
        {ENDINGS.map((e, i) => {
          const on = i === index;
          return (
            <Press key={i} feel="tick" onPress={() => setIndex(i)} accessibilityLabel={scoreline(e.belo, e.rival)} accessibilityState={{ selected: on }} style={[styles.chip, on && styles.chipOn]}>
              <Big size={30} color={on ? colors.ink : colors.white}>{`${e.belo}-${e.rival}`}</Big>
            </Press>
          );
        })}
      </View>
      <View style={styles.result}>
        <View style={styles.lines}>
          {lines.map((line) => (
            <View key={line.label} style={styles.line} accessible accessibilityLabel={`${line.label}, ${line.got} pontos`}>
              <Pop key={line.got} from={0.6}>
                <View style={[styles.mark, line.got > 0 && styles.markOn]}>
                  <Icon name={line.got > 0 ? "check" : "minus"} size={15} stroke={2.8} color={line.got > 0 ? colors.white : colors.text3} />
                </View>
              </Pop>
              <T size={15} weight={600} color={line.got > 0 ? colors.white : colors.text3}>
                {line.label}
              </T>
            </View>
          ))}
        </View>
        <Count size={76} value={score.total} prefix="+" duration={350} />
      </View>
      <T size={15} color={colors.text2} leading={1.4} style={styles.text} accessibilityLiveRegion="polite">
        {end.text}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 14 },
  row: { flexDirection: "row", gap: 8 },
  chip: { flex: 1, height: 54, borderRadius: 20, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  chipOn: { backgroundColor: colors.white },
  result: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.up, borderRadius: 24, paddingHorizontal: 18, minHeight: 96 },
  lines: { gap: 10 },
  line: { flexDirection: "row", alignItems: "center", gap: 10 },
  mark: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.selected, alignItems: "center", justifyContent: "center" },
  markOn: { backgroundColor: colors.red },
  text: { minHeight: 42 },
});
