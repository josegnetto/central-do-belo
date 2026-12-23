import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Count } from "@/components/ui/Count";
import { Ring } from "@/components/ui/Ring";
import { T } from "@/components/ui/Text";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import { scoreParts } from "@/lib/scoreParts";
import { points } from "@/lib/words";
import { app } from "@/state/app";
import { useFan } from "@/state/fan";
import { useLiveMatch } from "@/state/match";
import { colors } from "@/theme/colors";
import { PointTiles } from "./PointTiles";
import { useStore } from "@/state/createStore";

/** De onde estão saindo os pontos, enquanto o jogo rola e logo depois. */
export function LivePointsCard() {
  const { facts, score, ended } = useLiveMatch();
  const guess = useStore(app, (s) => s.guess);
  const moment = useStore(app, (s) => s.moment);
  const seen = useStore(app, (s) => s.resultSeen);
  const { played } = useFan();

  if (!played) {
    return (
      <Card style={styles.card}>
        <CardTitle>Você ficou de fora deste jogo</CardTitle>
        <T size={15} color={colors.text2} leading={1.4}>
          Os palpites fecham quando a bola rola. No próximo dá para entrar, e o ranking da rodada começa do zero.
        </T>
      </Card>
    );
  }
  if (moment === "depois" && !seen) {
    return (
      <Card style={styles.card}>
        <CardTitle>Seus pontos já saíram</CardTitle>
        <T size={15} color={colors.text2} leading={1.4}>
          Veja quanto você fez, quem você passou e onde está agora no ranking.
        </T>
        <Button label="Ver meus pontos" onPress={() => router.push("/depois-do-jogo")} />
      </Card>
    );
  }
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Ring size={64} stroke={6} progress={score.total / MAX_PER_MATCH}>
          <Count size={26} value={score.total} />
        </Ring>
        <View style={styles.text}>
          <CardTitle>{ended ? "Seus pontos no jogo" : "Se acabar agora"}</CardTitle>
          <T size={14} color={colors.text2} leading={1.35}>
            {ended ? `Você fez ${score.total} de ${MAX_PER_MATCH}` : `Você faz ${points(score.total)}. Muda a cada gol.`}
          </T>
        </View>
      </View>
      <PointTiles parts={scoreParts(score, guess, facts, !ended)} reveal bg="#212125" />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 16 },
  head: { flexDirection: "row", alignItems: "center", gap: 14 },
  text: { flex: 1, gap: 2 },
});
