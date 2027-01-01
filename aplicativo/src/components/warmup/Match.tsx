import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { ScorePanels } from "@/components/match/ScorePanels";
import { useSpot, useStory } from "@/components/stories/room";
import { Confetti } from "@/components/ui/Confetti";
import { Count } from "@/components/ui/Count";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import { useTween } from "@/hooks/useTween";
import { haptics } from "@/lib/haptics";
import { WARMUP_RIVAL, type Beat } from "@/lib/warmup";
import { colors } from "@/theme/colors";
import { PointsMeter, type MeterState } from "./PointsMeter";

/** O relógio corre antes de cada lance: devolve o último que já aconteceu. */
function useArrived(beats: readonly Beat[], beat: number): number {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(beat);
  const run = beats[beat]?.run ?? 0;
  useEffect(() => {
    if (shown === beat) return;
    const timer = setTimeout(() => setShown(beat), beat > shown && !reduced ? run : 0);
    return () => clearTimeout(timer);
  }, [beat, run, shown, reduced]);
  return Math.min(shown, beats.length - 1);
}

/** O jogo de treino acelerado. O placar é a tela inteira. */
export function MatchPage({ beats }: { beats: readonly Beat[] }) {
  const { width, height, top, bottom, beat, active } = useStory();
  const shown = useArrived(beats, beat);
  const now = beats[shown];
  const minute = useTween(beats[Math.min(beat, beats.length - 1)].minute, { duration: beats[beat]?.run || 1 });
  const ended = shown === beats.length - 1;
  // Três linhas de texto, sempre: o placar não pode pular.
  const line = width < 360 ? 18 : 21;
  const start = top + line * 1.3 * 3 + 20;

  useEffect(() => {
    if (!active || shown === 0) return;
    if (ended) haptics.win();
    else haptics.thud();
  }, [active, shown, ended]);

  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Reveal key={shown} y={8}>
          <T size={line} weight={700} leading={1.3} numberOfLines={3} maxFontSizeMultiplier={1} accessibilityLiveRegion="polite">
            {now.text}
          </T>
        </Reveal>
      </View>
      <ScorePanels
        value={{ belo: now.facts.belo, rival: now.facts.rival }}
        rival={WARMUP_RIVAL}
        width={width}
        height={height - start}
        covered={bottom}
        clock={{ label: ended ? "Fim" : `${Math.round(minute)}'`, progress: ended ? 1 : minute / 90 }}
        goals={now.goals}
      />
      {ended && active && <Confetti />}
    </>
  );
}

export function MatchDock({ beats }: { beats: readonly Beat[] }) {
  const { id, beat } = useSpot();
  const shown = useArrived(beats, id === "jogo" ? beat : 0);
  const { score } = beats[shown];
  const ended = shown === beats.length - 1;
  const states: MeterState[] = [score.winner, score.exact, score.first, score.starters].map((got) => (got > 0 ? "ganho" : "valendo"));
  return (
    <View style={styles.dock}>
      <View style={styles.total}>
        <T size={16.5} weight={600} style={styles.label} maxFontSizeMultiplier={1.15}>
          {ended ? "Você fez" : "Se acabar agora,\nvocê faz"}
        </T>
        <Count size={46} value={score.total} duration={450} suffix=" pts" />
      </View>
      <PointsMeter states={states} height={38} labels />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20 },
  dock: { gap: 13, paddingHorizontal: 4, paddingTop: 5 },
  total: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 44 },
  label: { flex: 1, color: colors.white },
});
