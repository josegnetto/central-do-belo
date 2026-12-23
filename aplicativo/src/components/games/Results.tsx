import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Crest } from "@/components/brand/Crest";
import { Scoreboard } from "@/components/match/Scoreboard";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { dayMonth } from "@/lib/dates";
import { outcome } from "@/lib/rules/points";
import type { Match } from "@/lib/types";
import { points } from "@/lib/words";
import { fixtureName, matchesAt, useFan } from "@/state/fan";
import { roundOf } from "@/state/streakPlan";
import { colors } from "@/theme/colors";

const NAMES = { 1: "Vitória", 0: "Empate", [-1]: "Derrota" } as const;
const resultOfMatch = (m: Match) => outcome(m.score!.belo, m.score!.rival);

export function Results() {
  const fan = useFan();
  const played = matchesAt(fan.finished).filter((m) => m.score);
  const [last, ...others] = [...played].reverse();
  const league = played.filter((m) => m.competition === "Paraibano");
  const total = (r: number) => league.filter((m) => resultOfMatch(m) === r).length;
  const goals = league.reduce((sum, m) => sum + m.score!.belo, 0);
  const tally = [
    [total(1), total(1) === 1 ? "Vitória" : "Vitórias"],
    [total(0), total(0) === 1 ? "Empate" : "Empates"],
    [total(-1), total(-1) === 1 ? "Derrota" : "Derrotas"],
    [goals, "Gols"],
  ] as const;

  return (
    <>
      <Scoreboard belo={last.score!.belo} rival={last.score!.rival} rivalCode={last.rival} goals={last.goals} center="Fim" size="medium" />
      <Card style={styles.card}>
        <CardTitle aside={`${league.length} jogos`}>Campanha no Paraibano</CardTitle>
        <View style={styles.tally}>
          {tally.map(([value, label]) => (
            <View key={label} style={styles.tallyItem} accessible accessibilityLabel={`${value} ${label}`}>
              <Big size={52}>{value}</Big>
              <T size={14} weight={500} color={colors.text2} maxFontSizeMultiplier={1.15}>
                {label}
              </T>
            </View>
          ))}
        </View>
      </Card>
      <Card style={styles.list}>
        {others.map((match, i) => {
          const result = resultOfMatch(match);
          const round = roundOf(fan, match.id);
          const score = match.home ? `${match.score!.belo}-${match.score!.rival}` : `${match.score!.rival}-${match.score!.belo}`;
          const when = `${match.round ? `${match.round}ª rodada` : "Amistoso"}, ${dayMonth(match.date)}`;
          const content = (
            <>
              <Crest code={match.rival} size={42} />
              <View style={styles.text}>
                <T size={16} weight={600} leading={1.25}>
                  {fixtureName(match)}
                </T>
                <T size={13.5} color={colors.text3}>
                  {when}
                </T>
                {round && (
                  <T size={13.5} weight={600} color={colors.pink}>
                    {`Você fez ${points(round.total)}`}
                  </T>
                )}
              </View>
              <View style={styles.score}>
                <Big size={32}>{score}</Big>
                <T size={13} weight={600} color={result === 1 ? colors.hot : colors.text3}>
                  {NAMES[result]}
                </T>
              </View>
              {round && <Icon name="next" size={16} color={colors.text3} />}
            </>
          );
          const label = `${fixtureName(match)}, ${score.replace("-", " a ")}, ${NAMES[result]}. ${when}.${round ? ` Você fez ${points(round.total)}.` : ""}`;
          return (
            <View key={match.id}>
              {i > 0 && <Hairline style={styles.line} />}
              {round ? (
                <Press sink={0.98} onPress={() => router.push({ pathname: "/torcida", params: { aba: "rodada", rodada: String(round.round) } })} accessibilityLabel={label} accessibilityHint="Abre a rodada" style={styles.row}>
                  {content}
                </Press>
              ) : (
                <View style={styles.row} accessible accessibilityLabel={label}>
                  {content}
                </View>
              )}
            </View>
          );
        })}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: 18 },
  tally: { flexDirection: "row" },
  tallyItem: { flex: 1, gap: 11 },
  list: { gap: 0, paddingVertical: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 76, paddingVertical: 8 },
  text: { flex: 1, gap: 2 },
  score: { alignItems: "flex-end", gap: 8 },
  line: { marginLeft: 54 },
});
