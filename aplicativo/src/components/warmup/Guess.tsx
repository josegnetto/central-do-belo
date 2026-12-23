import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { Shirt } from "@/components/brand/Shirt";
import { ScorerTiles } from "@/components/guess/ScorerTiles";
import { Pitch } from "@/components/lineup/Pitch";
import { ScorePanels, type DraftScore } from "@/components/match/ScorePanels";
import { useSpot, useStory } from "@/components/stories/room";
import { Button } from "@/components/ui/Button";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Press } from "@/components/ui/Press";
import { T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { SQUAD } from "@/lib/data";
import { placePlayer } from "@/lib/rules/lineup";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import { WARMUP_RIVAL, type WarmupTeam } from "@/lib/warmup";
import { colors } from "@/theme/colors";
import { PointsMeter, type MeterState } from "./PointsMeter";

const short = (shirt: number) => SQUAD.find((p) => p.number === shirt)!.short;
const SIDE = 20;

/** Placa do pé das três perguntas: quanto já está valendo e o que falta fazer. */
export function GuessDock({ states, inPlay, children }: { states: readonly MeterState[]; inPlay: number; children?: ReactNode }) {
  const { small } = useColumn();
  const size = small ? 13.5 : 14.5;
  return (
    <View style={styles.dock}>
      <View style={styles.meter}>
        <View style={styles.meterHead}>
          <T size={size} weight={500} color={colors.text2} maxFontSizeMultiplier={1.1}>
            Você está disputando
          </T>
          <T size={size} weight={700} maxFontSizeMultiplier={1.1}>
            {`${inPlay} de ${MAX_PER_MATCH} pontos`}
          </T>
        </View>
        <PointsMeter states={states} height={34} />
      </View>
      {children}
    </View>
  );
}

const ASK = ["Quanto vai ser?"];
export const scoreReady = ({ belo, rival }: DraftScore) => belo !== null && rival !== null && belo > 0;

export function ScorePage({ value, onChange }: { value: DraftScore; onChange: (v: DraftScore) => void }) {
  const { width, height, top, bottom } = useStory();
  const inner = width - SIDE * 2;
  const max = height < 700 ? 58 : 80;
  const note = width < 350 ? 42 : 22;
  const start = top + headlineHeight(ASK, inner, max) + 12 + note + 20;
  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Headline lines={ASK} width={inner} max={max} />
        <T size={15.5} color={colors.text2} leading={1.35} maxFontSizeMultiplier={1.1}>
          É treino! Toque num lado para pôr gol.
        </T>
      </View>
      <ScorePanels value={value} onChange={onChange} rival={WARMUP_RIVAL} width={width} height={height - start} covered={bottom} />
    </>
  );
}

export function ScoreDock({ value }: { value: DraftScore }) {
  const { next } = useSpot();
  const ready = scoreReady(value);
  const state: MeterState = ready ? "valendo" : "vazio";
  return (
    <GuessDock states={[state, state, "vazio", "vazio"]} inPlay={ready ? 10 : 0}>
      <Button label={ready ? "Próximo" : value.belo === 0 ? "No treino, o Belo sempre marca" : "Dê seu palpite"} disabled={!ready} onPress={next} />
    </GuessDock>
  );
}

const FIRST = ["Quem abre", "o placar?"];
export function ScorerPage({ value, onChange }: { value: number | null; onChange: (shirt: number) => void }) {
  const { width, height, top, bottom } = useStory();
  const inner = width - SIDE * 2;
  const max = height * 0.115;
  const start = top + headlineHeight(FIRST, inner, max) + 24;
  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Headline lines={FIRST} width={inner} max={max} />
      </View>
      <View style={styles.tiles}>
        <ScorerTiles value={value} onChange={onChange} height={height - start - bottom} />
      </View>
    </>
  );
}

export function ScorerDock({ value }: { value: number | null }) {
  return <GuessDock states={["valendo", "valendo", value === null ? "vazio" : "valendo", "vazio"]} inPlay={value === null ? 10 : 15} />;
}

const LAST = ["Falta um.", "Quem entra?"];
export function TeamPage({ team, value }: { team: WarmupTeam; value: number | null }) {
  const { width, height, top, bottom } = useStory();
  const inner = width - SIDE * 2;
  const max = height * 0.1;
  // Em celular baixo, uma linha só: o campo precisa do espaço.
  const lines = height < 620 ? LAST.slice(1) : LAST;
  const lineup = value === null ? team.lineup : placePlayer(team.lineup, team.gap, value);
  const start = top + headlineHeight(lines, inner, max) + 14;
  const field = height - start - bottom;
  return (
    <>
      <PitchLines width={width} height={height} middle={start + field * 0.46} />
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Headline lines={lines} width={inner} max={max} />
      </View>
      <Pitch bare lineup={lineup} width={width} height={field} selected={team.gap} marked={value === null ? [] : [value]} compact={field < 330} />
    </>
  );
}

/** Riscos do campo na página inteira, em cor cheia. */
export function PitchLines({ width, height, middle }: { width: number; height: number; middle: number }) {
  const box = width * 0.6;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Line x1={0} x2={width} y1={middle} y2={middle} stroke={colors.pitchLine} strokeWidth={2} />
      <Circle cx={width / 2} cy={middle} r={width * 0.19} stroke={colors.pitchLine} strokeWidth={2} fill="none" />
      <Path d={`M${(width - box) / 2} 0v${height * 0.09}a18 18 0 0 0 18 18h${box - 36}a18 18 0 0 0 18 -18v${-height * 0.09}`} stroke={colors.pitchLine} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function TeamDock({ team, value, onChange }: { team: WarmupTeam; value: number | null; onChange: (shirt: number) => void }) {
  return (
    <GuessDock states={["valendo", "valendo", "valendo", value === null ? "vazio" : "valendo"]} inPlay={value === null ? 15 : MAX_PER_MATCH}>
      <View style={styles.options}>
        {team.options.map((shirt) => {
          const on = shirt === value;
          return (
            <Press key={shirt} feel="tick" onPress={() => onChange(shirt)} accessibilityLabel={`Pôr ${short(shirt)} no time`} accessibilityState={{ selected: on }} style={[styles.option, on && styles.optionOn]}>
              <Shirt width={54} label={shirt} />
              <T size={14.5} weight={600} color={on ? colors.ink : colors.white} numberOfLines={1} maxFontSizeMultiplier={1.1}>
                {short(shirt)}
              </T>
            </Press>
          );
        })}
      </View>
    </GuessDock>
  );
}

const styles = StyleSheet.create({
  dock: { gap: 13 },
  meter: { gap: 9, paddingHorizontal: 4, paddingTop: 3 },
  meterHead: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  head: { paddingHorizontal: SIDE, gap: 12 },
  tiles: { paddingHorizontal: 12 },
  options: { flexDirection: "row", gap: 8 },
  option: { flex: 1, borderRadius: 24, backgroundColor: colors.glassUp, alignItems: "center", justifyContent: "center", gap: 7, paddingTop: 11, paddingBottom: 9, paddingHorizontal: 4 },
  optionOn: { backgroundColor: colors.white },
});
