import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Avatar } from "@/components/ui/Avatar";
import { Pill } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { TOTAL_FANS } from "@/lib/data";
import { BOX_SIZE } from "@/lib/rules/ranking";
import { ordinal, points } from "@/lib/words";
import { target, useFan } from "@/state/fan";
import { colors } from "@/theme/colors";

/** Quem dá para passar e em que lugar a pessoa está. */
export function ChaseCards() {
  const { inner } = useColumn();
  const fan = useFan();
  const rival = target(fan);
  const open = () => router.push("/torcida");

  if (fan.position === null || !rival) {
    return (
      <Press sink={0.98} onPress={open} style={styles.wide} accessibilityLabel="Ver o ranking da torcida">
        <View style={styles.wideIcon}>
          <Icon name="cup" size={24} filled />
        </View>
        <View style={styles.wideText}>
          <T size={17} weight={700}>
            Você entra no ranking com o primeiro ponto
          </T>
          <T size={14} color={colors.text2} leading={1.35}>
            {`Já são ${TOTAL_FANS} torcedores na disputa.`}
          </T>
        </View>
        <Icon name="next" size={20} color={colors.text3} />
      </Press>
    );
  }

  const gap = rival.points - fan.points;
  const climbed = fan.before.position !== null ? fan.before.position - fan.position : 0;
  return (
    <View style={styles.pair}>
      <Press sink={0.97} onPress={open} style={styles.card} accessibilityLabel={`${rival.name} está logo na sua frente com ${points(rival.points)}. Faça ${points(gap + 1)} a mais e passe.`}>
        <View style={styles.row}>
          <T size={14} weight={600} color={colors.text2} numberOfLines={1} style={styles.shrink}>
            {inner < 340 ? "À frente" : "Na sua frente"}
          </T>
          <Avatar name={rival.name} size={32} tone="white" />
        </View>
        <View style={styles.numberRow}>
          <Big size={54}>{rival.points}</Big>
          <T size={14} weight={600} color={colors.text3}>
            pts
          </T>
        </View>
        <T size={16} weight={600} numberOfLines={1}>
          {rival.name}
        </T>
        <Pill>{gap === 0 ? "Empate, faça 1" : `Faça ${gap + 1} e passe`}</Pill>
      </Press>
      <Press sink={0.97} onPress={open} style={styles.card} accessibilityLabel={`Você está em ${ordinal(fan.position)} no ranking, com ${points(fan.points)}.`}>
        <View style={styles.row}>
          <T size={14} weight={600} color={colors.text2}>
            Seu lugar
          </T>
          <Avatar name={fan.name} size={32} tone="red" />
        </View>
        <Big size={54}>{ordinal(fan.position)}</Big>
        <T size={16} weight={600}>
          {points(fan.points)}
        </T>
        {climbed > 0 ? (
          <Pill icon="up">{`${climbed} no último jogo`}</Pill>
        ) : (
          <Pill>{fan.position > BOX_SIZE ? `${fan.position - BOX_SIZE} até o Camarote` : "No Camarote"}</Pill>
        )}
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  wideIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  pair: { flexDirection: "row", gap: 12 },
  card: { flex: 1, backgroundColor: colors.card, borderRadius: 28, padding: 16, gap: 12 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 32 },
  numberRow: { flexDirection: "row", alignItems: "flex-end", gap: 5 },
  shrink: { flexShrink: 1 },
  wide: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: colors.card, borderRadius: 28, padding: 16 },
  wideText: { flex: 1, gap: 4 },
});
