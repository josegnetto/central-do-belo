import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { MARKET_VOTES } from "@/lib/data";
import { MARKET_POINTS } from "@/lib/rules/points";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";
import { CrowdBar } from "./CrowdBar";
import { VoteArt } from "./VoteArt";

/** Uma negociação por vez. O jogador troca de camisa conforme a resposta. */
export function VoteDeck() {
  const { inner } = useColumn();
  const votes = useStore(app, (s) => s.votes);
  const [index, setIndex] = useState(() => Math.max(0, MARKET_VOTES.findIndex((v) => app.get().votes[v.id] === undefined)));
  const vote = MARKET_VOTES[index];
  const answer = votes[vote.id];
  const nextIndex = [1, 2].map((step) => (index + step) % MARKET_VOTES.length).find((i) => votes[MARKET_VOTES[i].id] === undefined);
  const art = Math.min(214, inner * 0.58);
  const room = inner - 40 - art * 0.62;
  const size = fitSize([vote.first, vote.last], room, 54);
  const question = fitSize(vote.question, room + 26, 92);
  // Embaixo o jogador ocupa mais largura: o texto para antes do ombro.
  const detail = inner - art + 14 - 28;

  return (
    <View style={styles.card}>
      <View style={styles.stage}>
        <View style={styles.star} pointerEvents="none">
          <Star size={300} tone="onRed" />
        </View>
        <View style={styles.bars}>
          {MARKET_VOTES.map((v, i) => (
            <Press
              key={v.id}
              feel="tick"
              onPress={() => setIndex(i)}
              accessibilityLabel={`${v.first} ${v.last}${votes[v.id] === undefined ? "" : ", já respondido"}`}
              accessibilityState={{ selected: i === index }}
              hitSlop={{ top: 8, bottom: 8 }}
              style={styles.barTouch}
            >
              <View style={[styles.bar, i === index ? styles.barOn : votes[v.id] !== undefined && styles.barDone]} />
            </Press>
          ))}
        </View>
        <Reveal key={`art-${vote.id}`} y={26} style={styles.art}>
          <VoteArt vote={vote} answer={answer} width={art} onRed />
        </Reveal>
        <View style={styles.text}>
          <T size={15} weight={600}>
            {`Vale ${MARKET_POINTS} pontos`}
          </T>
          <View style={{ gap: size * 0.15 }} accessible accessibilityRole="header" accessibilityLabel={`${vote.first} ${vote.last} ${vote.question}`}>
            <Big size={size}>{vote.first}</Big>
            <Big size={size}>{vote.last}</Big>
            <Big size={question}>{vote.question}</Big>
          </View>
          <T size={15} weight={600} leading={1.3} style={{ width: detail }}>
            {vote.detail}
          </T>
        </View>
      </View>
      <View style={styles.foot}>
        {answer === undefined ? (
          <>
            <View style={styles.buttons}>
              <Button label={vote.yes} height={58} style={styles.half} onPress={() => actions.vote(vote.id, true)} />
              <Button label={vote.no} height={58} tone="up" style={styles.half} onPress={() => actions.vote(vote.id, false)} />
            </View>
            <T size={14} color={colors.text3} align="center" leading={1.35}>
              Os pontos entram quando o clube confirmar.
            </T>
          </>
        ) : (
          <View style={styles.after}>
            <CrowdBar vote={vote} answer={answer} />
            {nextIndex !== undefined ? (
              <Button label="Próximo" height={48} onPress={() => setIndex(nextIndex)} />
            ) : (
              <Button label="Mudar" tone="up" height={48} accessibilityHint="Responde de novo" onPress={() => actions.unvote(vote.id)} />
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 36, overflow: "hidden", backgroundColor: colors.card },
  stage: { height: 312, backgroundColor: colors.red, overflow: "hidden" },
  star: { position: "absolute", right: -92, top: 18 },
  bars: { flexDirection: "row", gap: 6, paddingHorizontal: 20, paddingTop: 12 },
  barTouch: { flex: 1, height: 28, justifyContent: "center" },
  bar: { height: 5, borderRadius: 2.5, backgroundColor: "#8f1b14" },
  barOn: { backgroundColor: colors.white },
  barDone: { backgroundColor: "rgba(255,255,255,0.55)" },
  art: { position: "absolute", right: -14, bottom: -2 },
  text: { flex: 1, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 18, justifyContent: "space-between" },
  foot: { padding: 16, gap: 11 },
  buttons: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  after: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 58 },
});
