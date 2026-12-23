import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/brand/Logo";
import { StarGuide } from "@/components/brand/StarGuide";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { actions, app } from "@/state/app";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

const TITLE = ["O Belo na palma", "da sua mão"];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { column, inner, height } = useColumn();
  // Em celular baixo a estrela encolhe e fica sozinha, para os botões continuarem na tela.
  const low = height < 640;
  const star = Math.round(low ? 128 : Math.max(170, Math.min(306, column * 0.785, height - 500)));
  const size = fitSize(TITLE, inner - 8, 60);

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 18) + 6 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={{ height: star + 6, alignItems: "center" }}>
          <StarGuide size={star} />
          {!low && (
            <>
              <Reveal delay={1500} style={[styles.float, { left: 20, top: 0 }]}>
                <View style={styles.ball}>
                  <Icon name="ball" size={20} />
                </View>
                <View style={styles.floatText}>
                  <T size={15} weight={600}>
                    Gol do Belo!
                  </T>
                  <T size={13} color={colors.text2}>
                    Pedrinho, aos 23&apos;
                  </T>
                </View>
              </Reveal>
              <Reveal delay={1720} style={[styles.float, { right: 20, bottom: star * 0.02 }]}>
                <Ring size={52} stroke={5} progress={10 / 11} delay={1900}>
                  <Big size={22}>10</Big>
                </Ring>
                <View style={styles.floatText}>
                  <T size={15} weight={600}>
                    Você acertou
                  </T>
                  <T size={13} color={colors.text2}>
                    10 dos 11 titulares
                  </T>
                </View>
              </Reveal>
            </>
          )}
        </View>

        <View style={styles.copy}>
          <Logo height={42} />
          <View style={[styles.title, { gap: size * 0.24 }]} accessible accessibilityRole="header" accessibilityLabel={TITLE.join(" ")}>
            {TITLE.map((line) => (
              <Big key={line} size={size} align="center">
                {line}
              </Big>
            ))}
          </View>
          <T size={17} color={colors.text2} align="center" leading={1.4} style={styles.lead}>
            Dê palpites, some pontos a cada jogo e suba no ranking da torcida.
          </T>
        </View>
      </View>

      <View style={styles.actions}>
        <Button label="Começar" onPress={() => router.push(app.get().warmupDone ? "/camisa" : "/aquecimento")} />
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

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  page: { flexGrow: 1, gap: 22 },
  // Estrela e texto formam um bloco só, no meio do espaço que sobra dos botões.
  hero: { flexGrow: 1, justifyContent: "center", gap: 26 },
  float: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#242428",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 28,
    paddingVertical: 11,
    paddingLeft: 13,
    paddingRight: 20,
  },
  floatText: { gap: 2 },
  ball: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  copy: { alignItems: "center", gap: 20, paddingHorizontal: 20 },
  title: { alignItems: "center" },
  lead: { maxWidth: 330 },
  actions: { paddingHorizontal: 20, gap: 10 },
});
