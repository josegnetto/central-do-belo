import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Avatar } from "@/components/ui/Avatar";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { TEAMS } from "@/lib/data";
import { hour } from "@/lib/dates";
import { count, ordinal, points } from "@/lib/words";
import { todayMatch, useFan } from "@/state/fan";
import type { Result } from "@/state/result";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

interface Look {
  light?: boolean;
  lines: string[];
  /** Linha em vermelho no cartão claro. */
  accent?: number;
  max: number;
  foot: React.ReactNode;
  label: string;
}

/** O que aconteceu, em letra grande. */
export function ResultHero({ result }: { result: Result }) {
  const { inner } = useColumn();
  const fan = useFan();
  const { light, lines, accent, max, foot, label } = look(result, fan);
  const size = fitSize(lines, inner - 44, max);
  return (
    <View style={[styles.card, light && styles.light]}>
      {!light && (
        <View style={styles.star} pointerEvents="none">
          <Star size={330} tone="onRed" />
        </View>
      )}
      <View style={{ gap: size * 0.15 }} accessible accessibilityRole="header" accessibilityLabel={label}>
        {lines.map((line, i) => (
          <Big key={line} size={size} color={!light ? colors.white : i === accent ? colors.red : colors.ink}>
            {line}
          </Big>
        ))}
      </View>
      {foot}
    </View>
  );
}

function look(result: Result, fan: ReturnType<typeof useFan>): Look {
  const total = fan.today?.total ?? 0;
  if (result.kind === "fora") {
    return {
      light: true,
      lines: ["Você ficou", "de fora"],
      max: 92,
      label: "Você ficou de fora",
      foot: (
        <T size={16} color={colors.ink2} leading={1.4}>
          {`Os palpites fecharam às ${hour(todayMatch.date)}. Seus pontos continuam os mesmos, e no próximo jogo são mais 26.`}
        </T>
      ),
    };
  }
  if (result.kind === "branco") {
    return {
      light: true,
      lines: ["Passou", "em branco"],
      max: 92,
      label: "Passou em branco",
      foot: (
        <T size={16} color={colors.ink2} leading={1.4}>
          Nenhum acerto desta vez, acontece com todo mundo. Você entra no ranking com o primeiro ponto.
        </T>
      ),
    };
  }
  if (result.kind === "estreia") {
    return {
      lines: ["Você", "estreou", `em ${ordinal(result.position)}`],
      max: 92,
      label: `Você estreou em ${ordinal(result.position)}`,
      foot: (
        <View style={styles.debut}>
          <Avatar name={fan.name} size={44} tone="black" />
          <T size={16} weight={600} style={styles.grow}>
            {`${points(total)} no primeiro jogo`}
          </T>
        </View>
      ),
    };
  }
  const { kind, rival, gap } = result;
  const text = kind === "passou" ? `${points(gap)} na frente` : kind === "empatou" ? "Tudo igual" : `${rival.name} segurou`;
  const duel = <Duel me={fan.name} mine={fan.points} rival={rival.name} theirs={rival.points} text={text} light={kind !== "passou"} />;
  if (kind === "passou") return { lines: ["Você", "passou", rival.name], max: 92, label: `Você passou ${rival.name}`, foot: duel };
  if (kind === "empatou") return { light: true, lines: ["Empatou", `com ${rival.name}`], accent: 1, max: 100, label: `Você empatou com ${rival.name}`, foot: duel };
  return { light: true, lines: [gap === 1 ? "Faltou" : "Faltaram", count(gap, "ponto", "pontos")], accent: 1, max: 112, label: `${gap === 1 ? "Faltou" : "Faltaram"} ${points(gap)} para alcançar ${rival.name}`, foot: duel };
}

function Duel({ me, mine, rival, theirs, text, light }: { me: string; mine: number; rival: string; theirs: number; text: string; light?: boolean }) {
  const { small } = useColumn();
  const ink = light ? colors.ink : colors.white;
  const avatar = small ? 38 : 44;
  return (
    <View style={styles.duel} accessible accessibilityLabel={`Você ${mine}, ${rival} ${theirs}. ${text}.`}>
      <Avatar name={me} size={avatar} tone="black" />
      <Big size={small ? 38 : 44} color={ink}>
        {mine}
      </Big>
      <T size={small ? 13 : 14} weight={600} color={ink} align="center" style={styles.grow}>
        {text}
      </T>
      <Big size={small ? 38 : 44} color={ink}>
        {theirs}
      </Big>
      <Avatar name={rival} size={avatar} tone={light ? "red" : "white"} />
    </View>
  );
}

/** Nome do jogo com o placar, para o alto da página. */
export const finalScore = (belo: number, rival: number) => `Belo ${belo} a ${rival} ${TEAMS[todayMatch.rival].short}`;

const styles = StyleSheet.create({
  card: { backgroundColor: colors.red, borderRadius: 36, paddingHorizontal: 22, paddingTop: 28, paddingBottom: 22, gap: 32, overflow: "hidden" },
  light: { backgroundColor: colors.light },
  star: { position: "absolute", right: -118, top: -44 },
  debut: { flexDirection: "row", alignItems: "center", gap: 12 },
  duel: { flexDirection: "row", alignItems: "center", gap: 9 },
  grow: { flex: 1 },
});
