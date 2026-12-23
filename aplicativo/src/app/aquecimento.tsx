import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { BackHandler, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { DraftScore } from "@/components/match/ScoreStepper";
import { RoundButton } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { Bar } from "@/components/ui/Ring";
import { goBack } from "@/components/ui/Screen";
import { T } from "@/components/ui/Text";
import { DoneStep, IntroStep } from "@/components/warmup/Ends";
import { ScorerStep, ScoreStep, TeamStep } from "@/components/warmup/GuessSteps";
import { MatchStep } from "@/components/warmup/MatchStep";
import { RankStep } from "@/components/warmup/RankStep";
import { StreakStep } from "@/components/warmup/StreakStep";
import { useColumn } from "@/hooks/useColumn";
import { placePlayer } from "@/lib/rules/lineup";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import { warmupTeam } from "@/lib/warmup";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { colors } from "@/theme/colors";

const STEPS = ["inicio", "placar", "gol", "time", "jogo", "ranking", "sequencia", "fim"] as const;

/** Aquecimento: um jogo de treino que ensina palpite, pontos, ranking e sequência. */
export default function WarmupScreen() {
  const insets = useSafeAreaInsets();
  const { pad } = useColumn();
  const isNew = useStore(app, (s) => s.fan === "fora");
  const matchday = useStore(app, (s) => s.moment === "antes");
  const [at, setAt] = useState(0);
  const [score, setScore] = useState<DraftScore>({ belo: null, rival: null });
  const [scorer, setScorer] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const step = STEPS[at];
  const last = at === STEPS.length - 1;

  const team = useMemo(() => warmupTeam(scorer ?? 11), [scorer]);
  const lineup = useMemo(() => (pick === null ? team.lineup : placePlayer(team.lineup, team.gap, pick)), [team, pick]);
  const guess = useMemo(() => ({ belo: score.belo ?? 1, rival: score.rival ?? 0, first: scorer ?? 11 }), [score, scorer]);
  const starters = useMemo(() => lineup.picks.filter((n): n is number => n !== null), [lineup]);

  const next = () => setAt((i) => i + 1);
  const back = () => {
    if (at === 0) goBackOut();
    // Depois do jogo, voltar é jogar de novo desde o placar.
    else setAt((i) => (STEPS[i] === "ranking" ? 1 : i - 1));
  };
  const leave = () => {
    if (isNew) router.replace("/camisa");
    else goBack();
  };
  const finish = () => {
    actions.finishWarmup(lineup);
    if (isNew) router.push("/camisa");
    else goBack();
  };

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => sub.remove();
  });

  return (
    <View style={[styles.page, { paddingTop: insets.top + 10 }]}>
      <View style={[styles.head, { paddingHorizontal: pad }]}>
        <RoundButton icon={at === 0 ? "close" : "back"} label={at === 0 ? "Fechar" : "Voltar um passo"} onPress={back} />
        <View style={styles.progress} accessible accessibilityLabel={`Passo ${at + 1} de ${STEPS.length}`}>
          <Bar progress={at / (STEPS.length - 1)} height={8} duration={420} fromZero={false} />
        </View>
        {last ? (
          <View style={styles.skip} />
        ) : (
          <Press onPress={leave} accessibilityLabel="Pular o aquecimento" style={styles.skip}>
            <T size={15} weight={600} color={colors.text2} maxFontSizeMultiplier={1.15}>
              Pular
            </T>
          </Press>
        )}
      </View>
      <Reveal key={step} y={0} style={styles.fill}>
        {step === "inicio" && <IntroStep onNext={next} />}
        {step === "placar" && <ScoreStep value={score} onChange={setScore} onNext={next} />}
        {step === "gol" && (
          <ScorerStep
            value={scorer}
            onChange={(shirt) => {
              setScorer(shirt);
              setPick(null);
            }}
            onNext={next}
          />
        )}
        {step === "time" && <TeamStep team={team} value={pick} onChange={setPick} onNext={next} />}
        {step === "jogo" && <MatchStep guess={guess} starters={starters} onNext={next} />}
        {step === "ranking" && <RankStep total={MAX_PER_MATCH} onNext={next} />}
        {step === "sequencia" && <StreakStep onNext={next} />}
        {last && (
          <DoneStep
            note={isNew && matchday ? "E o time que você montou já vale para o jogo de hoje." : undefined}
            label={isNew ? "Vestir a camisa" : "Voltar ao app"}
            onNext={finish}
          />
        )}
      </Reveal>
    </View>
  );
}

/** Sai do aquecimento pela porta por onde entrou. */
function goBackOut() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingBottom: 8 },
  progress: { flex: 1 },
  skip: { minWidth: 44, height: 44, alignItems: "flex-end", justifyContent: "center" },
});
