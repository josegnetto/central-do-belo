import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Scoreboard } from "@/components/match/Scoreboard";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/ui/Confetti";
import { Count } from "@/components/ui/Count";
import { T } from "@/components/ui/Text";
import { useTween } from "@/hooks/useTween";
import { useRoom } from "@/hooks/useRoom";
import { haptics } from "@/lib/haptics";
import type { Guess } from "@/lib/rules/points";
import { warmupMatch, WARMUP_RIVAL } from "@/lib/warmup";
import { colors } from "@/theme/colors";
import { Lesson } from "./Lesson";
import { PointsMeter, type MeterState } from "./PointsMeter";

/** O jogo de treino acelerado. Os pontos acendem na hora em que valem. */
export function MatchStep({ guess, starters, onNext }: { guess: Guess; starters: readonly number[]; onNext: () => void }) {
  const { tall, short, free } = useRoom();
  const beats = useMemo(() => warmupMatch(guess, starters), [guess, starters]);
  // Fase par: o lance está na tela. Fase ímpar: o relógio corre até o próximo.
  const [phase, setPhase] = useState(0);
  const index = Math.floor(phase / 2);
  const running = phase % 2 === 1;
  const beat = beats[index];
  const ended = index === beats.length - 1;
  const run = beats[index + 1]?.run ?? 0;
  const minute = useTween(running ? beats[index + 1].minute : beat.minute, { duration: run || beat.run });

  useEffect(() => {
    if (ended) return;
    const timer = setTimeout(() => setPhase((p) => p + 1), running ? run : beat.hold);
    return () => clearTimeout(timer);
  }, [phase, ended, running, run, beat.hold]);

  useEffect(() => {
    if (ended) haptics.win();
    else if (index > 0) haptics.thud();
  }, [index, ended]);

  const { score } = beat;
  const states: MeterState[] = [score.winner, score.exact, score.first, score.starters].map((got) => (got > 0 ? "ganho" : "valendo"));
  return (
    <>
      <Lesson
        side
        say={beat.text}
        mood={beat.mood}
        footer={
          ended ? (
            <Button label="Próximo" onPress={onNext} />
          ) : (
            <Button label="Pular para o fim" tone="up" onPress={() => setPhase((beats.length - 1) * 2)} />
          )
        }
      >
        <Scoreboard
          belo={beat.facts.belo}
          rival={beat.facts.rival}
          rivalCode={WARMUP_RIVAL}
          goals={beat.goals}
          center={ended ? "Fim" : `${Math.round(minute)}'`}
          progress={ended ? undefined : minute / 90}
          size={!tall ? "small" : free >= 800 ? "big" : "medium"}
        />
        <View style={styles.points}>
          <View style={styles.total}>
            <T size={short ? 16 : 18} weight={600} style={styles.label}>
              {ended ? "Você fez" : "Se acabar agora, você faz"}
            </T>
            <Count size={short ? 54 : 64} value={score.total} duration={450} style={styles.count} />
          </View>
          <PointsMeter states={states} height={free < 800 ? 42 : 54} labels />
        </View>
      </Lesson>
      {ended && <Confetti />}
    </>
  );
}

const styles = StyleSheet.create({
  points: { backgroundColor: colors.card, borderRadius: 28, padding: 18, gap: 16 },
  label: { flex: 1 },
  count: { flexShrink: 0 },
  total: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 46 },
});
