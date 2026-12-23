import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { POINTS, STARTERS } from "@/lib/rules/points";
import { points } from "@/lib/words";
import { colors } from "@/theme/colors";

const PARTS = [
  {
    worth: POINTS.winner,
    title: "Quem ganha",
    text: "Acertou se o Belo vence, empata ou perde.",
    example: "Disse 2 a 1 e deu 3 a 1? Vale, porque o Belo venceu.",
  },
  {
    worth: POINTS.exact,
    title: "Placar exato",
    text: "Acertou os gols dos dois times.",
    example: "Junta com os 5 de quem ganha: placar cravado dá 10.",
  },
  {
    worth: POINTS.first,
    title: "Primeiro gol",
    text: "Acertou quem faz o primeiro gol do Belo.",
    example: "Acha que o Belo não marca? Então seu palpite é “ninguém”.",
  },
  {
    worth: STARTERS * POINTS.starter,
    title: "Os 11 do time",
    text: "1 ponto para cada jogador que você escalou e começou jogando.",
    example: "Acertou 9 dos 11? São 9 pontos.",
  },
];

/** Os 26 pontos do jogo, em blocos do tamanho do que valem. Tocar explica cada um. */
export function PointsBar() {
  const [index, setIndex] = useState(0);
  const part = PARTS[index];
  return (
    <View style={styles.box}>
      <View style={styles.row} accessibilityRole="tablist" accessibilityLabel="De onde vêm os pontos">
        {PARTS.map((p, i) => {
          const on = i === index;
          return (
            <Press
              key={p.title}
              feel="tick"
              onPress={() => setIndex(i)}
              accessibilityRole="tab"
              accessibilityLabel={`${p.title}, ${points(p.worth)}`}
              accessibilityState={{ selected: on }}
              style={[styles.part, { flex: p.worth, backgroundColor: on ? colors.red : colors.selected }]}
            >
              <Big size={44}>{p.worth}</Big>
            </Press>
          );
        })}
      </View>
      <Reveal key={index} y={6} style={styles.text}>
        <T size={18} weight={700} accessibilityLiveRegion="polite">
          {`${part.title}, ${points(part.worth)}`}
        </T>
        <T size={15} color={colors.text2} leading={1.4}>
          {part.text}
        </T>
        <T size={15} color={colors.pink} leading={1.4}>
          {part.example}
        </T>
      </Reveal>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 16 },
  row: { flexDirection: "row", gap: 5 },
  part: { height: 84, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  // Altura fixa para a página não pular ao trocar.
  text: { gap: 4, minHeight: 92 },
});
