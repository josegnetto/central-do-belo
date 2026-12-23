import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Shirt } from "@/components/brand/Shirt";
import { ScorerPicker } from "@/components/guess/ScorerPicker";
import { Pitch } from "@/components/lineup/Pitch";
import { ScoreStepper, type DraftScore } from "@/components/match/ScoreStepper";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { useRoom } from "@/hooks/useRoom";
import { SQUAD } from "@/lib/data";
import { placePlayer } from "@/lib/rules/lineup";
import { describeResult, MAX_PER_MATCH, outcome } from "@/lib/rules/points";
import { WARMUP_RIVAL, type WarmupTeam } from "@/lib/warmup";
import { colors } from "@/theme/colors";
import { Lesson } from "./Lesson";
import { PointsMeter, type MeterState } from "./PointsMeter";

const short = (shirt: number) => SQUAD.find((p) => p.number === shirt)!.short;

/** Pé das três perguntas: quanto já está valendo e o botão de seguir. */
function GuessFooter({ states, inPlay, children }: { states: readonly MeterState[]; inPlay: number; children: ReactNode }) {
  return (
    <>
      <View style={styles.meter}>
        <View style={styles.meterHead}>
          <T size={14} weight={500} color={colors.text2}>
            Você está disputando
          </T>
          <T size={14} weight={600}>
            {`${inPlay} de ${MAX_PER_MATCH} pontos`}
          </T>
        </View>
        <PointsMeter states={states} height={34} />
      </View>
      {children}
    </>
  );
}

export function ScoreStep({ value, onChange, onNext }: { value: DraftScore; onChange: (v: DraftScore) => void; onNext: () => void }) {
  const { free, tall } = useRoom();
  const { belo, rival } = value;
  const ready = belo !== null && rival !== null && belo > 0;
  const kind = ready ? outcome(belo, rival) : null;
  const say =
    belo === null || rival === null
      ? "Este é um jogo de treino. Quanto você acha que vai ser?"
      : belo === 0
        ? "No treino o Belo sempre marca. Põe pelo menos 1 gol para ele."
        : `${kind === 1 ? "Gostei!" : kind === 0 ? "Empate, pode ser!" : "Palpite corajoso!"} Acertar quem ganha vale 5. Cravar o placar, mais 5.`;
  const state: MeterState = ready ? "valendo" : "vazio";
  return (
    <Lesson
      say={say}
      mood={ready ? "feliz" : belo === 0 ? "baixo" : "olha"}
      footer={
        <GuessFooter states={[state, state, "vazio", "vazio"]} inPlay={ready ? 10 : 0}>
          <Button label={ready ? "Próximo" : belo === 0 ? "Falta o gol do Belo" : "Toque no + para pôr gol"} disabled={!ready} onPress={onNext} />
        </GuessFooter>
      }
    >
      <ScoreStepper value={value} onChange={onChange} rival={WARMUP_RIVAL} size={tall ? Math.min(210, free * 0.25) : 150} />
    </Lesson>
  );
}

export function ScorerStep({ value, onChange, onNext }: { value: number | null; onChange: (shirt: number) => void; onNext: () => void }) {
  const { free, tall } = useRoom();
  return (
    <Lesson
      say={value === null ? "E quem faz o primeiro gol do Belo? Toque numa camisa." : `${short(value)}! Se abrir o placar para o Belo, são mais 5 pontos.`}
      mood={value === null ? "olha" : "feliz"}
      footer={
        <GuessFooter states={["valendo", "valendo", value === null ? "vazio" : "valendo", "vazio"]} inPlay={value === null ? 10 : 15}>
          <Button label={value === null ? "Escolha uma camisa" : "Próximo"} disabled={value === null} onPress={onNext} />
        </GuessFooter>
      }
    >
      <ScorerPicker value={value} onChange={onChange} card={tall ? Math.min(150, free * 0.17) : undefined} />
    </Lesson>
  );
}

export function TeamStep({ team, value, onChange, onNext }: { team: WarmupTeam; value: number | null; onChange: (shirt: number) => void; onNext: () => void }) {
  const { inner } = useColumn();
  const { free } = useRoom();
  const lineup = value === null ? team.lineup : placePlayer(team.lineup, team.gap, value);
  // O que sobra entre a fala e o pé vira campo.
  const height = Math.max(218, Math.min(470, free - 62 - 90 - 158 - 46));
  return (
    <Lesson
      side
      say={value === null ? "Agora monte o time que começa jogando. Só falta um: quem entra?" : "Time fechado! Cada um que começar jogando vale 1 ponto. São até 11."}
      mood={value === null ? "olha" : "feliz"}
      footer={
        value === null ? (
          <View style={styles.options}>
            {team.options.map((shirt) => (
              <Press key={shirt} onPress={() => onChange(shirt)} accessibilityLabel={`Pôr ${short(shirt)} no time`} style={styles.option}>
                <Shirt width={58} label={shirt} />
                <T size={15} weight={600} numberOfLines={1} maxFontSizeMultiplier={1.1}>
                  {short(shirt)}
                </T>
              </Press>
            ))}
          </View>
        ) : (
          <GuessFooter states={["valendo", "valendo", "valendo", "valendo"]} inPlay={MAX_PER_MATCH}>
            <Button label="Começar o jogo" icon="play" onPress={onNext} />
          </GuessFooter>
        )
      }
    >
      <Pitch lineup={lineup} width={inner} height={height} selected={team.gap} marked={value === null ? [] : [value]} compact={height < 300} />
    </Lesson>
  );
}

/** "vitória por 2 a 1", para o resumo do fim. */
export const describe = (score: DraftScore) => describeResult(score.belo ?? 0, score.rival ?? 0);

const styles = StyleSheet.create({
  meter: { gap: 9 },
  meterHead: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  options: { flexDirection: "row", gap: 10 },
  option: { flex: 1, minHeight: 112, borderRadius: 26, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", gap: 9, paddingVertical: 14, paddingHorizontal: 6 },
});
