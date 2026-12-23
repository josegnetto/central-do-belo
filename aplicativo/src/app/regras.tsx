import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { StarSays } from "@/components/guide/StarSays";
import { PointsBar } from "@/components/rules/PointsBar";
import { WhatIfScore } from "@/components/rules/WhatIfScore";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { PushScreen } from "@/components/ui/Screen";
import { Big, T } from "@/components/ui/Text";
import { MARKET_POINTS } from "@/lib/rules/points";
import { STREAK_BONUS, STREAK_GOAL } from "@/lib/rules/streak";
import { explain, type Topic } from "@/state/info";
import { colors } from "@/theme/colors";

const EXTRAS: { icon: IconName; title: string; text: string; value: string; topic: Topic }[] = [
  { icon: "swap", title: "Mercado", text: "Por acerto, quando o clube confirma", value: `+${MARKET_POINTS}`, topic: "olheiro" },
  { icon: "fire", title: "Sequência", text: `A cada ${STREAK_GOAL} jogos seguidos com palpite`, value: `+${STREAK_BONUS}`, topic: "sequencia" },
];

const QUESTIONS = [
  { question: "Até quando dá para palpitar?", answer: "Até a bola rolar. Enquanto isso, você pode trocar quantas vezes quiser." },
  { question: "Preciso fazer tudo?", answer: "Não. O palpite do jogo e o time são separados, e cada um soma sozinho. Quem faz os dois tem mais chance de subir." },
  { question: "Perco ponto se errar?", answer: "Não. Quem erra soma zero naquela conta. Ninguém perde ponto que já ganhou." },
  { question: "Quando os pontos entram?", answer: "No apito final. Durante o jogo, o app mostra quanto você faria se acabasse naquele minuto." },
  { question: "E se eu esquecer um jogo?", answer: "Você não pontua nele, mas a folga guardada segura sua sequência uma vez. Ela volta quando você completa 5 jogos." },
  { question: "Tem prêmio?", answer: "Não tem prêmio em dinheiro. Vale o lugar no ranking, os selos do perfil e a gozação com os amigos." },
];

export default function RulesScreen() {
  return (
    <PushScreen title="Como ganho pontos" footer={<Button label="Treinar no aquecimento" onPress={() => router.push("/aquecimento")} />}>
      <StarSays mood="feliz">Cada jogo do Belo vale até 26 pontos. Toque nos blocos para ver de onde eles vêm.</StarSays>
      <Card>
        <PointsBar />
      </Card>
      <Card style={styles.card}>
        <CardTitle>Faça o teste</CardTitle>
        <WhatIfScore />
      </Card>
      <Card style={styles.extras}>
        <CardTitle>Fora do jogo também vale</CardTitle>
        <View>
          {EXTRAS.map((extra, i) => (
            <View key={extra.title}>
              {i > 0 && <Hairline style={styles.line} />}
              <Press sink={0.98} onPress={() => explain(extra.topic)} accessibilityLabel={`${extra.title}, ${extra.value} pontos. ${extra.text}`} style={styles.extra}>
                <View style={styles.icon}>
                  <Icon name={extra.icon} size={20} color={colors.hot} />
                </View>
                <View style={styles.grow}>
                  <T size={16} weight={600}>
                    {extra.title}
                  </T>
                  <T size={13.5} color={colors.text3} leading={1.3}>
                    {extra.text}
                  </T>
                </View>
                <Big size={36}>{extra.value}</Big>
              </Press>
            </View>
          ))}
        </View>
      </Card>
      <Press sink={0.98} onPress={() => explain("camarote")} accessibilityLabel="O Camarote é o lugar dos 100 primeiros. Saber mais" style={styles.box}>
        <View style={styles.boxIcon}>
          <Icon name="cup" size={26} filled />
        </View>
        <View style={styles.grow}>
          <T size={18} weight={700}>
            Para que servem os pontos?
          </T>
          <T size={15} leading={1.4}>
            Para subir no ranking da torcida. Os 100 primeiros ficam no Camarote.
          </T>
        </View>
      </Press>
      <Card style={styles.questions}>
        <CardTitle>Perguntas rápidas</CardTitle>
        <Accordion items={QUESTIONS} />
      </Card>
    </PushScreen>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, gap: 2 },
  card: { gap: 10 },
  extras: { gap: 4, paddingBottom: 6 },
  extra: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 70 },
  icon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  line: { marginLeft: 55 },
  box: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: colors.red, borderRadius: 28, padding: 18 },
  boxIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.redDeep, alignItems: "center", justifyContent: "center" },
  questions: { gap: 4, paddingBottom: 6 },
});
