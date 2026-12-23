import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Crest } from "@/components/brand/Crest";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Glass } from "@/components/ui/Glass";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Icon } from "@/components/ui/Icon";
import { Drop } from "@/components/ui/Reveal";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { Wheel } from "@/components/ui/Wheel";
import { useColumn } from "@/hooks/useColumn";
import { actions, app } from "@/state/app";
import { todayMatch } from "@/state/fan";
import { colors } from "@/theme/colors";

const TITLE = ["O Belo na palma", "da sua mão"];
/** Os lances da abertura: quando acontecem e como fica o placar. */
const PLAYS = [
  { after: 1100, belo: 1, rival: 0 },
  { after: 2600, belo: 1, rival: 1 },
  { after: 3900, belo: 2, rival: 1 },
];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { column, inner, height } = useColumn();
  const low = height - insets.top - insets.bottom < 680;
  const max = Math.min(62, height * 0.084);
  // O placar fica com o que sobra do texto e dos botões.
  const words = 30 + (low ? 0 : 58) + headlineHeight(TITLE, inner - 8, max) + 20 + 50 + 26 + 54 * 2 + 10 + Math.max(insets.bottom, 18) + 6;
  const board = Math.max(190, Math.min(520, height - words));

  return (
    <ScrollView style={styles.fill} contentContainerStyle={[styles.page, { paddingBottom: Math.max(insets.bottom, 18) + 6 }]} showsVerticalScrollIndicator={false}>
      <LiveBoard width={column} height={board} top={insets.top} low={low} />
      <View style={styles.copy}>
        {!low && <Logo height={38} />}
        <Headline lines={TITLE} width={inner - 8} max={max} align="center" />
        <T size={17} color={colors.text2} align="center" leading={1.4} style={styles.lead}>
          Dê palpites, some pontos a cada jogo e suba no ranking da torcida.
        </T>
      </View>
      <View style={styles.actions}>
        <Button label="Começar" onPress={() => router.push(app.get().warmupDone ? "/conta" : "/aquecimento")} />
        <Button
          label="Já tenho conta"
          tone="up"
          onPress={() => {
            actions.enterAsSample();
            router.replace("/inicio");
          }}
        />
      </View>
    </ScrollView>
  );
}

/** Um jogo do Belo acontecendo: o placar anda e os avisos de vidro caem por cima. Uma vez só. */
function LiveBoard({ width, height, top, low }: { width: number; height: number; top: number; low: boolean }) {
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(-1);
  useEffect(() => {
    if (reduced) return;
    const timers = PLAYS.map((p, i) => setTimeout(() => setPlay(i), p.after));
    return () => timers.forEach(clearTimeout);
  }, [reduced]);
  const step = reduced ? PLAYS.length - 1 : play;
  const { belo, rival } = PLAYS[step] ?? { belo: 0, rival: 0 };
  const digit = Math.min((height - top - 104) / 0.8, ((width / 2) * 0.76) / 0.4);
  const team = { paddingTop: top + 22 };
  return (
    <View style={{ height, marginBottom: 30 }} accessible accessibilityLabel="Exemplo de jogo ao vivo no app: gol do Belo e o seu acerto na escalação">
      <View style={styles.board}>
        <View style={[styles.side, team, { backgroundColor: colors.red, borderBottomRightRadius: 34, borderBottomLeftRadius: 44 }]}>
          <Crest code="BOT" size={38} />
          <Wheel value={belo} size={digit} color={colors.white} />
        </View>
        <View style={[styles.side, team, { backgroundColor: colors.light, borderBottomLeftRadius: 34, borderBottomRightRadius: 44 }]}>
          <Crest code={todayMatch.rival} size={38} />
          <Wheel value={rival} size={digit} color={colors.ink} />
        </View>
      </View>
      {step >= 0 && (
        <Drop style={[styles.notice, { left: 12, bottom: low ? 34 : 62 }]}>
          <Glass radius={32} style={styles.glass}>
            <View style={styles.ball}>
              <Icon name="ball" size={20} />
            </View>
            <View>
              <T size={15.5} weight={700}>
                Gol do Belo!
              </T>
              <T size={13.5} color={colors.text2}>
                Pedrinho, aos 23&apos;
              </T>
            </View>
          </Glass>
        </Drop>
      )}
      {step >= 2 && !low && (
        <Drop delay={420} style={[styles.notice, { right: 12, bottom: -24 }]}>
          <Glass radius={34} style={styles.glass}>
            <Ring size={48} stroke={5} progress={10 / 11} delay={700}>
              <Big size={20}>10</Big>
            </Ring>
            <View>
              <T size={15.5} weight={700}>
                Você acertou
              </T>
              <T size={13.5} color={colors.text2}>
                10 dos 11 titulares
              </T>
            </View>
          </Glass>
        </Drop>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  page: { flexGrow: 1, justifyContent: "space-between" },
  board: { flex: 1, flexDirection: "row", gap: 4 },
  side: { flex: 1, alignItems: "center", justifyContent: "space-between", paddingBottom: 30, gap: 12 },
  notice: { position: "absolute" },
  glass: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64, paddingLeft: 10, paddingRight: 22 },
  ball: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  copy: { alignItems: "center", gap: 20, paddingHorizontal: 20 },
  lead: { maxWidth: 330 },
  actions: { paddingHorizontal: 20, paddingTop: 26, gap: 10 },
});
