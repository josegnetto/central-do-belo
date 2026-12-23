import { ScrollView, StyleSheet, View } from "react-native";
import { StarGuide } from "@/components/brand/StarGuide";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/ui/Confetti";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Pop, Reveal } from "@/components/ui/Reveal";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColumn } from "@/hooks/useColumn";
import { useRoom } from "@/hooks/useRoom";
import { EXACT_SCORE_TOTAL, POINTS, STARTERS } from "@/lib/rules/points";
import { STREAK_BONUS, STREAK_GOAL } from "@/lib/rules/streak";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

/** Primeira tela: quem fala e o que vem pela frente. */
export function IntroStep({ onNext }: { onNext: () => void }) {
  const insets = useSafeAreaInsets();
  const { pad, inner } = useColumn();
  const { free } = useRoom();
  const star = Math.round(Math.max(170, Math.min(300, inner * 0.8, free - 400)));
  const lines = ["Eu sou a", "Estrela do Belo"];
  const size = fitSize(lines, inner - 10, 76);
  return (
    <View style={styles.fill}>
      <ScrollView style={styles.fill} contentContainerStyle={[styles.body, styles.intro, { paddingHorizontal: pad }]} showsVerticalScrollIndicator={false}>
        <Pop from={0.5} style={styles.center}>
          <StarGuide size={star} mood="feliz" />
        </Pop>
        <Reveal delay={260} style={styles.copy}>
          <View style={[styles.center, { gap: size * 0.2 }]} accessible accessibilityRole="header" accessibilityLabel={lines.join(" ")}>
            {lines.map((line) => (
              <Big key={line} size={size} align="center">
                {line}
              </Big>
            ))}
          </View>
          <T size={18} color={colors.text2} align="center" leading={1.42} style={styles.lead}>
            Vamos jogar uma partida de treino? Em 1 minuto você aprende a palpitar e a ganhar pontos.
          </T>
        </Reveal>
      </ScrollView>
      <View style={[styles.footer, { paddingHorizontal: pad, paddingBottom: Math.max(insets.bottom, 18) }]}>
        <Button label="Bora jogar" onPress={onNext} />
      </View>
    </View>
  );
}

const RECAP: { icon: IconName; title: string; text: string; value: string }[] = [
  { icon: "ball", title: "Dê seu palpite", text: "Placar e primeiro gol", value: String(EXACT_SCORE_TOTAL + POINTS.first) },
  { icon: "people", title: "Monte seu time", text: "1 ponto por titular certo", value: String(STARTERS) },
  { icon: "fire", title: "Não pare", text: `${STREAK_GOAL} jogos seguidos`, value: `+${STREAK_BONUS}` },
];

/** Última tela: o selo ganho, o resumo e a porta de saída. */
export function DoneStep({ note, label, onNext }: { note?: string; label: string; onNext: () => void }) {
  const insets = useSafeAreaInsets();
  const { pad, inner } = useColumn();
  const { free, tall, short } = useRoom();
  const badge = tall ? Math.min(176, free * 0.22) : short ? 84 : 112;
  const size = fitSize("Aquecimento feito!", inner - 24, 60);
  return (
    <>
      <View style={styles.fill}>
        <ScrollView style={styles.fill} contentContainerStyle={[styles.body, short && styles.bodyShort, { paddingHorizontal: pad }]} showsVerticalScrollIndicator={false}>
          <Pop from={0.3} style={styles.center}>
            <Ring size={badge} stroke={6} progress={1} duration={900}>
              <View style={[styles.medal, { width: badge - 22, height: badge - 22, borderRadius: badge }]}>
                <Icon name="cup" size={badge * 0.4} filled />
              </View>
            </Ring>
          </Pop>
          <Reveal delay={200} style={styles.copy}>
            <Big size={size} align="center" accessibilityRole="header">
              Aquecimento feito!
            </Big>
            <T size={17} color={colors.text2} align="center" leading={1.4} style={styles.lead}>
              {`Seu primeiro selo já está no perfil.${note ? ` ${note}` : ""}`}
            </T>
          </Reveal>
          <Reveal delay={380} style={styles.recap}>
            {RECAP.map((item, i) => (
              <View key={item.title} style={[styles.row, short && styles.rowShort, i > 0 && styles.divided]} accessible accessibilityLabel={`${item.title}. ${item.text}. ${item.value} pontos`}>
                <View style={styles.icon}>
                  <Icon name={item.icon} size={21} color={item.icon === "ball" ? colors.white : colors.hot} />
                </View>
                <View style={styles.text}>
                  <T size={16} weight={600}>
                    {item.title}
                  </T>
                  <T size={14} color={colors.text3}>
                    {item.text}
                  </T>
                </View>
                <Big size={38}>{item.value}</Big>
              </View>
            ))}
          </Reveal>
        </ScrollView>
        <View style={[styles.footer, { paddingHorizontal: pad, paddingBottom: Math.max(insets.bottom, 18) }]}>
          <Button label={label} onPress={onNext} />
        </View>
      </View>
      <Confetti />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { flexGrow: 1, justifyContent: "space-evenly", gap: 22, paddingVertical: 8 },
  bodyShort: { gap: 14 },
  intro: { justifyContent: "center", gap: 30 },
  center: { alignItems: "center" },
  copy: { alignItems: "center", gap: 18 },
  lead: { maxWidth: 330 },
  footer: { paddingTop: 12 },
  medal: { backgroundColor: colors.badge, alignItems: "center", justifyContent: "center" },
  recap: { backgroundColor: colors.card, borderRadius: 28, paddingHorizontal: 18, paddingVertical: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 72 },
  rowShort: { minHeight: 60 },
  divided: { borderTopWidth: 1, borderTopColor: colors.hairline },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 1 },
});
