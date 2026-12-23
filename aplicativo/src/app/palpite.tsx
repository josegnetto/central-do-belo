import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { StarGuide } from "@/components/brand/StarGuide";
import { DemoStrip } from "@/components/home/DemoStrip";
import { Question } from "@/components/guess/Question";
import { ScorerPicker } from "@/components/guess/ScorerPicker";
import { Ticket } from "@/components/guess/Ticket";
import { MiniPitch } from "@/components/lineup/Pitch";
import { ScoreStepper, type DraftScore } from "@/components/match/ScoreStepper";
import { Button } from "@/components/ui/Button";
import { Card, Hairline } from "@/components/ui/Card";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { goBack, PushScreen } from "@/components/ui/Screen";
import { Big, T } from "@/components/ui/Text";
import { useCountdown } from "@/hooks/useClock";
import { CROWD_SCORES, TEAMS } from "@/lib/data";
import { hour } from "@/lib/dates";
import { haptics } from "@/lib/haptics";
import { countPicks } from "@/lib/rules/lineup";
import { describeResult, EXACT_SCORE_TOTAL, outcome, POINTS, scoreline, STARTERS, type Guess } from "@/lib/rules/points";
import { count } from "@/lib/words";
import { actions, app } from "@/state/app";
import { todayMatch } from "@/state/fan";
import { explain } from "@/state/info";
import { colors } from "@/theme/colors";
import { useStore } from "@/state/createStore";

const RIVAL = TEAMS[todayMatch.rival].short;
const OTHER = { 1: "Se o Belo vencer por outro placar", 0: "Se empatar com outro placar", [-1]: "Se o Belo perder por outro placar" } as const;

export default function GuessScreen() {
  const saved = useStore(app, (s) => s.guess);
  const lineup = useStore(app, (s) => s.lineup);
  const closes = useCountdown(todayMatch.date);
  const [score, setScore] = useState<DraftScore>({ belo: saved?.belo ?? null, rival: saved?.rival ?? null });
  const [scorer, setScorer] = useState<number | null>(typeof saved?.first === "number" ? saved.first : null);
  const [sealed, setSealed] = useState(false);

  if (sealed && saved) return <Sealed guess={saved} onEdit={() => setSealed(false)} />;

  const hasScore = score.belo !== null && score.rival !== null;
  const first: Guess["first"] | null = score.belo === 0 ? "ninguem" : scorer;
  const ready = hasScore && first !== null;
  const picks = countPicks(lineup);

  const confirm = () => {
    if (score.belo === null || score.rival === null || first === null) return;
    actions.sealGuess({ belo: score.belo, rival: score.rival, first });
    setSealed(true);
  };

  return (
    <PushScreen
      title="Seu palpite"
      subtitle={`Fecha em ${closes}`}
      gap={20}
      footer={
        <Button
          label={!hasScore ? "Escolha o placar" : first === null ? "Falta o primeiro gol" : `Confirmar ${describeResult(score.belo!, score.rival!)}`}
          disabled={!ready}
          onPress={confirm}
        />
      }
    >
      <Question number={1} title="Quanto vai ser?" worth="Até 10 pontos" done={hasScore}>
        <ScoreStepper value={score} onChange={setScore} rival={todayMatch.rival} />
        {hasScore ? (
          <Reveal>
            <Card padding={0} style={styles.worth}>
              <Worth text={`Se der ${scoreline(score.belo!, score.rival!)}`} value={EXACT_SCORE_TOTAL} strong />
              <Hairline style={styles.line} />
              <Worth text={OTHER[outcome(score.belo!, score.rival!)]} value={POINTS.winner} />
            </Card>
          </Reveal>
        ) : (
          <T size={15} color={colors.text2} align="center" leading={1.4}>
            Toque no + para dar gols a cada time.
          </T>
        )}
        <View style={styles.crowd}>
          <T size={15} weight={600} color={colors.text2}>
            A torcida está indo de
          </T>
          <View style={styles.crowdRow}>
            {CROWD_SCORES.map((c) => {
              const on = c.belo === score.belo && c.rival === score.rival;
              return (
                <Press
                  key={`${c.belo}${c.rival}`}
                  feel="tick"
                  onPress={() => setScore({ belo: c.belo, rival: c.rival })}
                  accessibilityLabel={`${scoreline(c.belo, c.rival)}, ${c.share}% da torcida`}
                  accessibilityState={{ selected: on }}
                  style={[styles.crowdItem, on && styles.crowdOn]}
                >
                  <Big size={30}>{`${c.belo}-${c.rival}`}</Big>
                  <T size={13} weight={600} color={colors.text2} maxFontSizeMultiplier={1.1}>{`${c.share}%`}</T>
                </Press>
              );
            })}
          </View>
        </View>
      </Question>

      <Question number={2} title="Quem faz o primeiro gol?" worth="5 pontos, só vale gol do Belo" done={first !== null} topic="primeirogol">
        {score.belo === 0 ? (
          <Card style={styles.nobody}>
            <T size={16} weight={600}>
              Ninguém, porque você disse Belo 0
            </T>
            <T size={14} color={colors.text2} leading={1.4}>
              Se o Belo passar em branco, os 5 pontos são seus do mesmo jeito.
            </T>
          </Card>
        ) : (
          <ScorerPicker value={scorer} onChange={setScorer} />
        )}
      </Question>

      <Question number={3} title="Quem começa jogando?" worth="1 ponto por acerto, até 11" done={picks === STARTERS}>
        <Card padding={14} style={styles.team}>
          <MiniPitch lineup={lineup} size={52} />
          <View style={styles.teamText}>
            <T size={16} weight={600}>
              {picks === STARTERS ? `Seu time, ${lineup!.formation}` : picks > 0 ? count(STARTERS - picks, "jogador ainda falta", "jogadores ainda faltam") : "Você ainda não montou"}
            </T>
            <T size={14} color={colors.text3} leading={1.35}>
              {picks === STARTERS ? "Já enviado" : "Dá para fazer depois do placar"}
            </T>
          </View>
          <Button label={picks === STARTERS ? "Editar" : "Montar"} tone="up" height={44} onPress={() => router.push("/escalacao")} />
        </Card>
      </Question>
    </PushScreen>
  );
}

function Worth({ text, value, strong }: { text: string; value: number; strong?: boolean }) {
  return (
    <View style={styles.worthRow} accessible accessibilityLabel={`${text}, ${value} pontos`}>
      <T size={15} weight={strong ? 600 : 500} color={strong ? colors.white : colors.text2} style={styles.worthText}>
        {text}
      </T>
      <Big size={30} color={strong ? colors.white : colors.text2}>{`+${value}`}</Big>
    </View>
  );
}

/** Depois de confirmar: o bilhete carimbado e o que dá para fazer em seguida. */
function Sealed({ guess, onEdit }: { guess: Guess; onEdit: () => void }) {
  const lineup = useStore(app, (s) => s.lineup);
  const complete = countPicks(lineup) === STARTERS;
  return (
    <PushScreen
      title="Palpite lacrado"
      back="close"
      onBack={goBack}
      gap={20}
      footer={
        <View style={styles.sealedFooter}>
          {complete ? <Button label="Voltar ao Início" onPress={goBack} /> : <Button label="Montar meu time, vale 11" onPress={() => router.replace("/escalacao")} />}
          <Button label="Trocar palpite" tone="plain" height={44} onPress={onEdit} />
        </View>
      }
    >
      <Ticket guess={guess} lineup={lineup} rival={RIVAL} />
      <Reveal delay={900} style={styles.sealedText}>
        <StarGuide size={72} mood="feliz" />
        <View style={styles.sealedCopy}>
          <T size={18} weight={700}>
            {`Ninguém vê até ${hour(todayMatch.date)}`}
          </T>
          <T size={15} color={colors.text2} leading={1.4}>
            Até lá, você pode trocar. Depois que a bola rola, não muda mais.
          </T>
          <Press
            onPress={() => {
              haptics.tick();
              explain("lacrado");
            }}
            accessibilityLabel="Entender o palpite lacrado"
            hitSlop={8}
            style={styles.more}
          >
            <T size={15} weight={600} color={colors.hot}>
              Por que fica lacrado?
            </T>
          </Press>
        </View>
      </Reveal>
      <DemoStrip />
    </PushScreen>
  );
}

const styles = StyleSheet.create({
  worth: { borderRadius: 24 },
  worthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 18, minHeight: 52 },
  worthText: { flex: 1 },
  line: { marginHorizontal: 18 },
  crowd: { gap: 10, paddingTop: 4 },
  crowdRow: { flexDirection: "row", gap: 8 },
  crowdItem: { flex: 1, minHeight: 56, borderRadius: 22, backgroundColor: colors.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, borderWidth: 2, borderColor: "transparent" },
  crowdOn: { borderColor: colors.hot },
  nobody: { gap: 6 },
  team: { flexDirection: "row", alignItems: "center", gap: 12 },
  teamText: { flex: 1, gap: 1 },
  sealedFooter: { gap: 4 },
  sealedText: { flexDirection: "row", alignItems: "center", gap: 14 },
  sealedCopy: { flex: 1, gap: 4 },
  more: { minHeight: 32, justifyContent: "center", alignSelf: "flex-start" },
});
