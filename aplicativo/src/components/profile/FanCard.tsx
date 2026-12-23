import { StyleSheet, View } from "react-native";
import { PlayerArt } from "@/components/brand/PlayerArt";
import { Star } from "@/components/brand/Star";
import { Count } from "@/components/ui/Count";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { SAMPLE_FAN } from "@/lib/data";
import { ordinal, points } from "@/lib/words";
import { useFan } from "@/state/fan";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

/** A carteirinha: a camisa da pessoa, o nome e os números dela. */
export function FanCard() {
  const { inner } = useColumn();
  const fan = useFan();
  const art = Math.min(190, inner * 0.52);
  const [first, ...rest] = fan.name.trim().split(/\s+/);
  const lines = rest.length ? [first, rest[rest.length - 1]] : [first];
  const size = fitSize(lines, inner - 20 - art * 0.78, 58);
  const stats = [
    { value: fan.points, label: fan.points === 1 ? "ponto" : "pontos", said: points(fan.points) },
    { value: fan.position, label: "no ranking", said: fan.position === null ? "Ainda fora do ranking" : `${ordinal(fan.position)} no ranking` },
    { value: fan.streak.count, label: fan.streak.count === 1 ? "jogo seguido" : "seguidos", said: `${fan.streak.count} jogos seguidos com palpite` },
  ];
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.star} pointerEvents="none">
          <Star size={280} tone="onRed" />
        </View>
        <View style={styles.art}>
          <PlayerArt width={art} name={fan.shirtName} number={fan.number} shirt={colors.ink} collar={colors.red} ink="#ffffff" star />
        </View>
        <View style={styles.text}>
          <View style={{ gap: size * 0.16 }} accessible accessibilityRole="header" accessibilityLabel={fan.name}>
            {lines.map((line, i) => (
              <Big key={i} size={size}>
                {line}
              </Big>
            ))}
          </View>
          <T size={14} weight={600} leading={1.35}>
            {`Na torcida desde\n${SAMPLE_FAN.since}`}
          </T>
        </View>
      </View>
      <View style={styles.stats}>
        {stats.map((stat, i) => (
          <View key={stat.label} style={[styles.stat, i > 0 && styles.divided]} accessible accessibilityLabel={stat.said}>
            {stat.value === null ? (
              <Big size={40} color="#7b7b83">
                -
              </Big>
            ) : (
              <Count size={40} value={stat.value} suffix={stat.label === "no ranking" ? "º" : ""} />
            )}
            <T size={13} color={colors.text2} align="center" maxFontSizeMultiplier={1.15}>
              {stat.label}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 36, overflow: "hidden", backgroundColor: colors.card },
  top: { height: 206, backgroundColor: colors.red, overflow: "hidden" },
  star: { position: "absolute", right: -78, top: -22 },
  art: { position: "absolute", right: -4, bottom: -2 },
  text: { flex: 1, padding: 20, justifyContent: "space-between" },
  stats: { flexDirection: "row", paddingVertical: 18 },
  stat: { flex: 1, alignItems: "center", gap: 10, paddingHorizontal: 4 },
  divided: { borderLeftWidth: 1, borderLeftColor: colors.hairline },
});
