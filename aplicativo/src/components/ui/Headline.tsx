import { View } from "react-native";
import { fitSize } from "@/theme/bebas";
import { Big } from "./Text";

interface Props {
  lines: readonly string[];
  width: number;
  max: number;
  color?: string;
  align?: "left" | "center";
  /** O que o leitor de tela diz, quando a quebra atrapalha. */
  said?: string;
}
/** O acento de uma maiúscula sobe acima da linha: a de cima precisa abrir espaço. */
const gapAbove = (line: string) => (/[áàâãéêíóôõú]/i.test(line) ? 0.27 : 0.17);

/** Título grande e estreito, do tamanho que couber na largura. */
export function Headline({ lines, width, max, color, align = "left", said }: Props) {
  const size = fitSize(lines, width, max);
  return (
    <View accessible accessibilityRole="header" accessibilityLiveRegion="polite" accessibilityLabel={said ?? lines.join(" ")}>
      {lines.map((line, i) => (
        <View key={i} style={i > 0 && { marginTop: size * gapAbove(line) }}>
          <Big size={size} color={color} align={align}>
            {line}
          </Big>
        </View>
      ))}
    </View>
  );
}
/** Altura que o título vai ocupar, para quem divide a tela em volta dele. */
export const headlineHeight = (lines: readonly string[], width: number, max: number) => {
  const size = fitSize(lines, width, max);
  return lines.reduce((sum, line, i) => sum + size * (0.7 + (i > 0 ? gapAbove(line) : 0)), 0);
};
