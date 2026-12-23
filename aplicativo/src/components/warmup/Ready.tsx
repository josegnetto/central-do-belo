import { StyleSheet, View } from "react-native";
import { useSpot, useStory } from "@/components/stories/room";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/ui/Confetti";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Pop, Reveal } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { EXACT_SCORE_TOTAL, POINTS, STARTERS } from "@/lib/rules/points";
import { STREAK_BONUS, STREAK_GOAL } from "@/lib/rules/streak";
import { bebasWidth, fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

const LINES = ["Aquecimento", "feito!"];
const RECAP: { icon: IconName; title: string; text: string; value: string }[] = [
  { icon: "ball", title: "Dê seu palpite", text: "Placar e primeiro gol", value: String(EXACT_SCORE_TOTAL + POINTS.first) },
  { icon: "people", title: "Monte seu time", text: "1 ponto por titular certo", value: String(STARTERS) },
  { icon: "fire", title: "Não pare", text: `${STREAK_GOAL} jogos seguidos`, value: `+${STREAK_BONUS}` },
];

/** Última página: o selo ganho e o resumo do que vale ponto. */
export function ReadyPage({ note }: { note?: string }) {
  const { width, height, top, bottom, active } = useStory();
  const inner = width - 40;
  const max = height * 0.13;
  const words = headlineHeight(LINES, inner, max);
  const open = height - top - bottom - words - 16 - 74;
  const row = Math.min(110, (open - 16 - 16) / RECAP.length);
  // O selo entra na segunda linha do título, depois do ponto de exclamação.
  const size = fitSize(LINES, inner, max);
  const medal = size * 0.94;
  return (
    <>
      <View style={[styles.page, { paddingTop: top, paddingBottom: bottom }]}>
        <View style={styles.words}>
          <Headline lines={LINES} width={inner} max={max} />
          <T size={17} weight={500} leading={1.38} maxFontSizeMultiplier={1.1}>
            {`Seu primeiro selo já está no perfil.${note ? ` ${note}` : ""}`}
          </T>
          {active && (
            <Pop delay={200} from={0.2} style={[styles.medal, { width: medal, height: medal, borderRadius: medal / 2, left: 20 + bebasWidth(LINES[1], size) + 16, top: size * 1.22 - medal / 2 }]}>
              <Icon name="cup" size={medal * 0.42} color={colors.red} filled />
            </Pop>
          )}
        </View>
        <View style={styles.recap}>
          {RECAP.map((item, i) => (
            <Reveal key={item.title} delay={120 + i * 90}>
              <View style={[styles.row, { height: row }]} accessible accessibilityLabel={`${item.title}. ${item.text}. ${item.value} pontos`}>
                <View style={styles.icon}>
                  <Icon name={item.icon} size={22} filled={item.icon === "fire"} />
                </View>
                <View style={styles.text}>
                  <T size={17} weight={700} maxFontSizeMultiplier={1.15}>
                    {item.title}
                  </T>
                  <T size={14.5} weight={500} maxFontSizeMultiplier={1.15}>
                    {item.text}
                  </T>
                </View>
                <Big size={Math.min(56, row * 0.62)}>{item.value}</Big>
              </View>
            </Reveal>
          ))}
        </View>
      </View>
      {active && <Confetti />}
    </>
  );
}

export function ReadyDock({ label, onPress }: { label: string; onPress: () => void }) {
  const { id } = useSpot();
  return <Button label={label} disabled={id !== "pronto"} onPress={onPress} />;
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: "space-between", gap: 18 },
  words: { paddingHorizontal: 20, gap: 16 },
  medal: { position: "absolute", backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  recap: { paddingHorizontal: 12, gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 30, backgroundColor: colors.redDeep, paddingLeft: 16, paddingRight: 20 },
  icon: { width: 46, height: 46, borderRadius: 23, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 1 },
});
