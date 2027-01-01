import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Count } from "@/components/ui/Count";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { SAMPLE_FAN } from "@/lib/data";
import { ordinal, points } from "@/lib/words";
import { useFan } from "@/state/fan";
import { colors } from "@/theme/colors";

/** Quem é a pessoa na torcida: nome, nome de usuário e os três números dela. */
export function FanCard() {
  const fan = useFan();
  const stats = [
    { value: fan.points, label: fan.points === 1 ? "ponto" : "pontos", said: points(fan.points) },
    { value: fan.position, label: "no ranking", said: fan.position === null ? "Ainda fora do ranking" : `${ordinal(fan.position)} no ranking` },
    { value: fan.streak.count, label: fan.streak.count === 1 ? "jogo seguido" : "seguidos", said: `${fan.streak.count} jogos seguidos com palpite` },
  ];
  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <Ring size={124} stroke={4} progress={1} duration={900}>
          <Avatar name={fan.name} size={104} tone="deep" />
        </Ring>
        <View style={styles.names}>
          <T size={28} weight={700} align="center" accessibilityRole="header" numberOfLines={1}>
            {fan.name}
          </T>
          <T size={16} weight={600} color={colors.hot} align="center" numberOfLines={1}>
            {`@${fan.username}`}
          </T>
          <T size={14.5} color={colors.text3} align="center" style={styles.since}>
            {`Na torcida desde ${SAMPLE_FAN.since}`}
          </T>
        </View>
        <Button label="Editar perfil" tone="card" height={44} onPress={() => router.push("/conta")} />
      </View>
      <View style={styles.stats}>
        {stats.map((stat, i) => (
          <View key={stat.label} style={[styles.stat, i > 0 && styles.divided]} accessible accessibilityLabel={stat.said}>
            {stat.value === null ? (
              <Big size={44} color="#7b7b83">
                -
              </Big>
            ) : (
              <Count size={44} value={stat.value} suffix={stat.label === "no ranking" ? "º" : ""} />
            )}
            <T size={13.5} color={colors.text2} align="center" maxFontSizeMultiplier={1.15}>
              {stat.label}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 22, paddingTop: 6 },
  head: { alignItems: "center", gap: 14 },
  names: { gap: 2, alignSelf: "stretch" },
  since: { paddingTop: 4 },
  stats: { flexDirection: "row", paddingVertical: 20, backgroundColor: colors.card, borderRadius: 30 },
  stat: { flex: 1, alignItems: "center", gap: 10, paddingHorizontal: 4 },
  divided: { borderLeftWidth: 1, borderLeftColor: colors.hairline },
});
