import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { StarSays } from "@/components/guide/StarSays";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { MATCHES, TEAMS, TOTAL_FANS } from "@/lib/data";
import { hour } from "@/lib/dates";
import { MAX_PER_MATCH, STARTERS } from "@/lib/rules/points";
import type { PlayedRound } from "@/lib/types";
import { count, ordinal, points } from "@/lib/words";
import { matchesAt, todayMatch, useFan } from "@/state/fan";
import { useNextStep } from "@/state/nextStep";
import { colors } from "@/theme/colors";
import { RankRow } from "./RankRow";

/** Altura de cada ponto na barra. */
const SCALE = 5;
const FULL = MAX_PER_MATCH * SCALE;
const HERE = "hoje";

/** Um jogo por vez. */
export function Rounds({ wanted }: { wanted?: number }) {
  const fan = useFan();
  const [picked, setPicked] = useState<number | typeof HERE | null>(null);
  const last = fan.rounds[fan.rounds.length - 1];
  const current = picked ?? wanted ?? last?.round ?? HERE;
  const round = fan.rounds.find((r) => r.round === current);
  const todayRound = todayMatch.round!;
  const upcoming = fan.finished ? todayRound + 1 : todayRound;
  // Barras fantasmas mostram que ainda cabe jogo ali.
  const ghosts = Array.from({ length: Math.max(1, 4 - fan.rounds.length) }, (_, i) => upcoming + i);

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.head}>
          <CardTitle aside={fan.rounds.length ? `${fan.points} no total` : undefined}>Seus pontos por rodada</CardTitle>
          <T size={14} color={colors.text3} leading={1.35}>
            {fan.rounds.length ? "Cada barra é um jogo. Toque para ver." : "Cada jogo vira uma barra. A primeira sai hoje."}
          </T>
        </View>
        <View style={styles.chart}>
          {fan.rounds.map((r) => {
            const on = r.round === current;
            const height = Math.max(10, r.total * SCALE);
            const inside = height >= 46;
            return (
              <Press
                key={r.round}
                feel="tick"
                onPress={() => setPicked(r.round)}
                accessibilityLabel={`${r.round}ª rodada, ${points(r.total)}`}
                accessibilityState={{ selected: on }}
                style={styles.column}
              >
                {!inside && <Big size={34}>{r.total}</Big>}
                <View style={[styles.bar, { height, backgroundColor: on ? colors.red : colors.bar }]}>{inside && <Big size={34}>{r.total}</Big>}</View>
                <T size={14} weight={600} color={on ? colors.white : colors.text2}>
                  {`${r.round}ª`}
                </T>
              </Press>
            );
          })}
          {ghosts.map((n, i) => {
            const isToday = !fan.finished && i === 0;
            const label = isToday ? "Hoje" : `${n}ª`;
            const ghost = (
              <>
                <View style={[styles.bar, styles.ghost, !isToday && styles.faint, isToday && current === HERE && styles.ghostOn]}>
                  {i === 0 && (
                    <>
                      <T size={13} weight={500} color={colors.text2}>
                        até
                      </T>
                      <Big size={34}>{MAX_PER_MATCH}</Big>
                    </>
                  )}
                </View>
                <T size={14} weight={600} color={isToday ? colors.white : colors.text3}>
                  {label}
                </T>
              </>
            );
            return isToday ? (
              <Press key={n} feel="tick" onPress={() => setPicked(HERE)} accessibilityLabel={`Hoje, vale até ${MAX_PER_MATCH} pontos`} accessibilityState={{ selected: current === HERE }} style={styles.column}>
                {ghost}
              </Press>
            ) : (
              <View key={n} style={styles.column} accessible accessibilityLabel={`${n}ª rodada, ainda não chegou`}>
                {ghost}
              </View>
            );
          })}
        </View>
      </Card>
      {round ? <Detail round={round} rounds={fan.rounds} name={fan.name} /> : <Today />}
    </>
  );
}

/** O que ainda vai acontecer na rodada de hoje. */
function Today() {
  const step = useNextStep();
  return (
    <>
      <StarSays mood="olha" action={step ? <Button label={step.label} height={44} onPress={step.go} /> : undefined}>
        {`A rodada de hoje começa às ${hour(todayMatch.date)}, com todo mundo no zero. Quem fizer mais pontos neste jogo lidera a lista.`}
      </StarSays>
    </>
  );
}

function Detail({ round, rounds, name }: { round: PlayedRound; rounds: PlayedRound[]; name: string }) {
  const match = matchesAt(true).find((m) => m.id === round.matchId) ?? MATCHES[0];
  const best = rounds.length > 1 && rounds.every((r) => r.total <= round.total);
  const missing = round.leaders[0].points - round.total;
  const [title, text] = [
    best ? "Sua melhor rodada até aqui" : `Na frente de ${TOTAL_FANS - round.position} torcedores`,
    missing <= 0
      ? "Ninguém fez mais pontos do que você neste jogo."
      : missing <= STARTERS - round.starters
        ? `Com mais ${count(missing, "titular", "titulares")}, você empatava com os líderes.`
        : `Faltaram ${points(missing)} para alcançar os líderes.`,
  ];
  const parts = [
    [round.winner + round.exact, "Placar"],
    [round.first, "1º gol"],
    [round.starters, "Time"],
  ] as const;
  const listed = round.leaders.filter((l) => l.points > round.total || round.position > 3);
  const me = <RankRow key="me" position={round.position} name={name} points={round.total} me />;

  return (
    <>
      <Card style={styles.detail}>
        <View style={styles.detailRow}>
          <View style={styles.detailLeft} accessible accessibilityLabel={`Você ficou em ${ordinal(round.position)} na ${round.round}ª rodada`}>
            <T size={15} weight={500} color={colors.text2}>
              {`Belo ${match.score!.belo} a ${match.score!.rival} ${TEAMS[match.rival].short}`}
            </T>
            <Big size={70}>{ordinal(round.position)}</Big>
          </View>
          <View style={styles.parts}>
            {parts.map(([value, label]) => (
              <View key={label} style={styles.part} accessible accessibilityLabel={`${label}, ${points(value)}`}>
                <Big size={32} color={value ? colors.white : "#7b7b83"}>
                  {value ? `+${value}` : "0"}
                </Big>
                <T size={13} weight={500} color={colors.text2} maxFontSizeMultiplier={1.1}>
                  {label}
                </T>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.note}>
          <T size={16} weight={700}>
            {title}
          </T>
          <T size={14} color={colors.text2} leading={1.4}>
            {text}
          </T>
        </View>
      </Card>
      <Card style={styles.list}>
        <View style={styles.listHead}>
          <CardTitle aside={`${round.round}ª rodada`}>Melhores do jogo</CardTitle>
        </View>
        {listed.slice(0, round.position <= 3 ? round.position - 1 : 3).map((leader, i) => (
          <RankRow key={leader.name} position={i + 1} name={leader.name} points={leader.points} />
        ))}
        {round.position > 4 && <View style={styles.dots}>{[0, 1, 2].map((i) => <View key={i} style={styles.dot} />)}</View>}
        {me}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: 20 },
  head: { gap: 3 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  column: { flex: 1, alignItems: "center", justifyContent: "flex-end", gap: 9, minHeight: FULL + 28 },
  bar: { alignSelf: "stretch", borderRadius: 20, alignItems: "center", paddingTop: 14 },
  ghost: { height: FULL, backgroundColor: "transparent", borderWidth: 2, borderStyle: "dashed", borderColor: colors.dash, paddingTop: 0, justifyContent: "center", gap: 7 },
  ghostOn: { borderColor: colors.hot },
  faint: { borderColor: "rgba(255,255,255,0.18)" },
  detail: { gap: 18 },
  detailRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 10 },
  detailLeft: { gap: 14 },
  parts: { flexDirection: "row", gap: 14 },
  part: { alignItems: "center", gap: 9 },
  note: { backgroundColor: "#3a1d1c", borderRadius: 22, paddingHorizontal: 16, paddingVertical: 14, gap: 3 },
  list: { gap: 0, paddingTop: 16, paddingBottom: 12 },
  listHead: { paddingBottom: 6 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 5, paddingVertical: 8 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text3 },
});
