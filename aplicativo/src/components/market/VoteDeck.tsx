import { useState } from "react";
import { Platform, StyleSheet, View, type HostInstance } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Star } from "@/components/brand/Star";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { MARKET_VOTES } from "@/lib/data";
import { MARKET_POINTS } from "@/lib/rules/points";
import type { MarketVote } from "@/lib/types";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";
import { CrowdBar } from "./CrowdBar";
import { VoteArt } from "./VoteArt";

/** No navegador, tira do teclado a negociação que está fora da vista. */
const hush = (quiet: boolean) => (box: HostInstance | null) => {
  if (Platform.OS === "web" && box) (box as unknown as HTMLElement).inert = quiet;
};

/** Uma negociação por vez, passando para o lado. O jogador troca de camisa conforme a resposta. */
export function VoteDeck() {
  const { inner } = useColumn();
  const reduced = useReducedMotion();
  const votes = useStore(app, (s) => s.votes);
  const [index, setIndex] = useState(() => Math.max(0, MARKET_VOTES.findIndex((v) => app.get().votes[v.id] === undefined)));
  const last = MARKET_VOTES.length - 1;
  const pos = useSharedValue(index);
  const from = useSharedValue(index);
  const show = (to: number) => {
    setIndex(to);
    pos.set(reduced ? to : withSpring(to, { duration: 460, dampingRatio: 1 }));
  };

  const pan = usePanGesture({
    // @ts-expect-error aceito, mas não declarado (ver Tabbed)
    touchAction: "pan-y",
    // As abas da página também passam no dedo e esperam 16. Aqui responde antes.
    activeOffsetX: [-10, 10],
    failOffsetY: [-12, 12],
    onActivate: () => {
      from.set(Math.round(pos.get()));
    },
    onUpdate: (event) => {
      const next = from.get() - event.translationX / inner;
      const over = next < 0 ? next : next > last ? next - last : 0;
      pos.set(next - over * 0.72);
    },
    onDeactivate: (event) => {
      const moved = pos.get() - from.get();
      const flick = Math.abs(event.velocityX) > 380 ? -Math.sign(event.velocityX) : 0;
      const step = flick !== 0 && Math.sign(moved) === flick ? flick : Math.abs(moved) > 0.38 ? Math.sign(moved) : 0;
      const to = Math.min(last, Math.max(0, from.get() + step));
      pos.set(withSpring(to, { duration: 400, dampingRatio: 1, velocity: -event.velocityX / inner }));
      scheduleOnRN(setIndex, to);
    },
  });

  const row = useAnimatedStyle(() => ({ transform: [{ translateX: -pos.get() * inner }] }));
  // A estrela do fundo anda menos que os jogadores.
  const star = useAnimatedStyle(() => ({ transform: [{ translateX: -pos.get() * 26 }] }));
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View style={styles.card}>
        <View style={styles.stage} pointerEvents="none">
          <Animated.View style={[styles.star, star]}>
            <Star size={300} tone="onRed" />
          </Animated.View>
        </View>
        <Animated.View style={[styles.row, { width: inner * MARKET_VOTES.length }, row]}>
          {MARKET_VOTES.map((vote, i) => {
            const next = [1, 2].map((step) => (i + step) % MARKET_VOTES.length).find((n) => votes[MARKET_VOTES[n].id] === undefined);
            return (
              <View
                key={vote.id}
                ref={hush(i !== index)}
                style={{ width: inner }}
                aria-hidden={i !== index}
                accessibilityElementsHidden={i !== index}
                importantForAccessibility={i === index ? "auto" : "no-hide-descendants"}
              >
                <Page vote={vote} at={i} pos={pos} answer={votes[vote.id]} onNext={next === undefined ? undefined : () => show(next)} />
              </View>
            );
          })}
        </Animated.View>
        <View style={styles.bars}>
          {MARKET_VOTES.map((v, i) => (
            <Press
              key={v.id}
              feel="tick"
              onPress={() => show(i)}
              accessibilityLabel={`${v.first} ${v.last}${votes[v.id] === undefined ? "" : ", já respondido"}`}
              accessibilityState={{ selected: i === index }}
              hitSlop={{ top: 8, bottom: 8 }}
              style={styles.barTouch}
            >
              <View style={[styles.bar, i === index ? styles.barOn : votes[v.id] !== undefined && styles.barDone]} />
            </Press>
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}

interface PageProps {
  vote: MarketVote;
  at: number;
  pos: SharedValue<number>;
  answer: boolean | undefined;
  /** Sem próxima, já respondeu todas. */
  onNext?: () => void;
}

function Page({ vote, at, pos, answer, onNext }: PageProps) {
  const { inner } = useColumn();
  const art = Math.min(214, inner * 0.58);
  const room = inner - 40 - art * 0.62;
  const size = fitSize([vote.first, vote.last], room, 54);
  const question = fitSize(vote.question, room + 26, 92);
  // Embaixo o jogador ocupa mais largura: o texto para antes do ombro.
  const detail = inner - art + 14 - 28;
  // Na passagem, o jogador chega um pouco depois do texto.
  const late = useAnimatedStyle(() => ({ transform: [{ translateX: (at - pos.get()) * 70 }] }));
  return (
    <>
      <View style={styles.scene}>
        <Animated.View style={[styles.art, late]}>
          <VoteArt vote={vote} answer={answer} width={art} onRed />
        </Animated.View>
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
          <View style={styles.buttons}>
            <Button label={vote.yes} height={58} style={styles.half} onPress={() => actions.vote(vote.id, true)} />
            <Button label={vote.no} height={58} tone="up" style={styles.half} onPress={() => actions.vote(vote.id, false)} />
          </View>
        ) : (
          <View style={styles.after}>
            <CrowdBar vote={vote} answer={answer} />
            {onNext ? (
              <Button label="Próximo" height={48} onPress={onNext} />
            ) : (
              <Button label="Mudar" tone="up" height={48} accessibilityHint="Responde de novo" onPress={() => actions.unvote(vote.id)} />
            )}
          </View>
        )}
        <T size={14} color={colors.text3} align="center" leading={1.35}>
          Os pontos entram quando o clube confirmar.
        </T>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 36, overflow: "hidden", backgroundColor: colors.card },
  stage: { position: "absolute", left: 0, right: 0, top: 0, height: 312, backgroundColor: colors.red, overflow: "hidden" },
  row: { flexDirection: "row" },
  scene: { height: 312, overflow: "hidden", paddingTop: 40 },
  star: { position: "absolute", right: -92, top: 18 },
  bars: { position: "absolute", left: 20, right: 20, top: 12, flexDirection: "row", gap: 6 },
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
