import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { CrowdBar } from "@/components/market/CrowdBar";
import { MovementRow } from "@/components/market/MovementRow";
import { VoteArt } from "@/components/market/VoteArt";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { MARKET_VOTES, MOVEMENTS } from "@/lib/data";
import { actions, app } from "@/state/app";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";
import { useStore } from "@/state/createStore";

/** Uma pergunta do Mercado para responder sem sair do Início. */
export function MarketCard() {
  const { inner } = useColumn();
  const votes = useStore(app, (s) => s.votes);
  const [id, setId] = useState(() => (MARKET_VOTES.find((v) => app.get().votes[v.id] === undefined) ?? MARKET_VOTES[0]).id);
  const vote = MARKET_VOTES.find((v) => v.id === id)!;
  const answer = votes[id];
  const next = MARKET_VOTES.find((v) => votes[v.id] === undefined);
  const art = Math.min(168, inner * 0.45);
  const nameWidth = inner - 36 - 36 - art * 0.74;
  const size = fitSize([vote.first, vote.last], nameWidth, 46);

  return (
    <Card style={styles.card}>
      <CardTitle
        aside={
          <Press onPress={() => router.push("/mercado")} accessibilityLabel="Ver todo o Mercado" hitSlop={10} style={styles.link}>
            <T size={15} weight={600} color={colors.hot}>
              Ver tudo
            </T>
          </Press>
        }
      >
        Mercado
      </CardTitle>
      <View style={styles.stage}>
        <View style={styles.names}>
          <T size={13} weight={600} color={colors.text2}>
            Vale 5 pontos
          </T>
          <View style={{ gap: size * 0.17 }} accessible accessibilityLabel={`${vote.first} ${vote.last} ${vote.question}`}>
            <Big size={size}>{vote.first}</Big>
            <Big size={size}>{vote.last}</Big>
            <Big size={size * 1.6}>{vote.question}</Big>
          </View>
        </View>
        <View style={styles.art}>
          <VoteArt vote={vote} answer={answer} width={art} />
        </View>
      </View>
      {answer === undefined ? (
        <View style={styles.buttons}>
          <Button label={vote.yes} height={50} style={styles.half} onPress={() => actions.vote(id, true)} />
          <Button label={vote.no} height={50} tone="up" style={styles.half} onPress={() => actions.vote(id, false)} />
        </View>
      ) : (
        <View style={styles.after}>
          <CrowdBar vote={vote} answer={answer} />
          {next && <Button label="Próxima" height={44} onPress={() => setId(next.id)} />}
        </View>
      )}
      <Hairline />
      <View>
        {MOVEMENTS.filter((m) => ["viana", "italo"].includes(m.id)).map((m) => (
          <MovementRow key={m.id} item={m} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, paddingBottom: 10 },
  link: { minHeight: 28, justifyContent: "center" },
  stage: { height: 196, borderRadius: 24, backgroundColor: colors.up, overflow: "hidden", justifyContent: "flex-end" },
  names: { padding: 18, gap: 14 },
  art: { position: "absolute", right: -6, bottom: -4 },
  buttons: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  after: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 50 },
});
