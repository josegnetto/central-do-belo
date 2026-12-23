import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { StreakRow } from "@/components/guide/StreakRow";
import { Target } from "@/components/guide/Target";
import { Button, RoundButton } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { useCountdown } from "@/hooks/useClock";
import { useColumn } from "@/hooks/useColumn";
import { MATCHES, TEAMS, TODAY_ID } from "@/lib/data";
import { clock, dayMonth, dayShort, hour, local, monthGrid, monthName, monthShort, weekday } from "@/lib/dates";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import type { Match } from "@/lib/types";
import { points } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { fixtureName, matchesAt, nextMatch, useFan } from "@/state/fan";
import { explain } from "@/state/info";
import { useLiveMatch } from "@/state/match";
import { remind } from "@/state/nextStep";
import { roundOf, streakPlan } from "@/state/streakPlan";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

const WEEK = ["D", "S", "T", "Q", "Q", "S", "S"];
const WEEK_NAMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
/** Meses com jogo, na ordem. */
const MONTHS = [...new Set(MATCHES.map((m) => m.date.slice(0, 7)))].map((key) => ({ year: Number(key.slice(0, 4)), month: Number(key.slice(5)) - 1 }));

export function Calendar() {
  const fan = useFan();
  const matches = matchesAt(fan.finished);
  const [picked, setPicked] = useState<string | null>(null);
  const selected = matches.find((m) => m.id === (picked ?? (fan.matchday ? TODAY_ID : nextMatch(true).id)))!;
  const { year, month } = local(selected.date);
  const [page, setPage] = useState(() => MONTHS.findIndex((m) => m.year === year && m.month === month));

  return (
    <>
      <DayCard match={selected} />
      <Target id="mes">
        <Month page={page} onPage={setPage} matches={matches} selected={selected.id} onSelect={setPicked} />
      </Target>
      <StreakCard />
      <Upcoming matches={matches.filter((m) => !m.score && m.id !== selected.id && m.id !== TODAY_ID)} />
    </>
  );
}

/** O jogo do dia escolhido e o que dá para fazer nele. */
function DayCard({ match }: { match: Match }) {
  const { inner } = useColumn();
  const fan = useFan();
  const moment = useStore(app, (s) => s.moment);
  const guess = useStore(app, (s) => s.guess);
  const reminded = useStore(app, (s) => s.reminders.includes(match.id));
  const closes = useCountdown(match.date);
  const liveMatch = useLiveMatch();
  const today = match.id === TODAY_ID;
  const playing = today && moment === "aovivo";
  const rival = TEAMS[match.rival].short;
  const score = playing ? liveMatch.facts : match.score;
  const middle = score ? (match.home ? `${score.belo} × ${score.rival}` : `${score.rival} × ${score.belo}`) : "×";
  const [first, second] = match.home ? ["Belo", rival] : [rival, "Belo"];
  const line = `${first} ${middle} ${second}`;
  const size = fitSize(line, inner - 40, 66);
  const round = roundOf(fan, match.id);
  const day = today && fan.matchday ? "Hoje" : `${weekday(match.date)}, ${dayMonth(match.date)}`;

  const [label, value, action] = playing
    ? [liveMatch.ended ? "Você fez" : "Se acabar agora", points(liveMatch.score.total), <Button key="a" label="Acompanhar" onPress={() => router.push("/ao-vivo")} />]
    : match.score
      ? round
        ? ["Você fez", points(round.total), <Button key="r" label="Ver a rodada" onPress={() => router.push({ pathname: "/torcida", params: { aba: "rodada", rodada: String(round.round) } })} />]
        : [match.competition === "Amistoso" ? "Amistoso" : fan.isNew && !today ? "Antes de você chegar" : "Você não palpitou", match.competition === "Amistoso" ? "Não vale ponto" : "0 pontos", null]
      : today
        ? guess
          ? ["Seu palpite", `${guess.belo} × ${guess.rival}`, <Button key="t" label="Trocar" tone="deep" onPress={() => router.push("/palpite")} />]
          : ["Palpites fecham em", closes, <Button key="p" label={`Palpitar, vale ${MAX_PER_MATCH}`} onPress={() => router.push("/palpite")} />]
        : [
            "Palpites abrem dia",
            dayShort(new Date(Date.parse(match.date) - 86_400_000).toISOString()),
            <Button key="m" label={reminded ? "Aviso ligado" : "Me avise"} icon={reminded ? "check" : "bell"} tone={reminded ? "deep" : "white"} onPress={() => remind(match.id, reminded, fixtureName(match))} />,
          ];

  return (
    <View style={styles.day}>
      <View style={styles.dayTop}>
        <T size={15} weight={600}>
          {playing ? `Ao vivo, ${liveMatch.period}` : match.score ? day : `${day}, ${hour(match.date)}`}
        </T>
        <T size={15} weight={600} numberOfLines={1} style={styles.shrink}>
          {match.venue}
        </T>
      </View>
      <Big size={size} accessibilityRole="header" accessibilityLabel={line.replace("×", "contra")}>
        {line}
      </Big>
      <View style={styles.dayFoot}>
        <View style={styles.dayLabel}>
          <T size={14} weight={500}>
            {label}
          </T>
          <Big size={38}>{value}</Big>
        </View>
        {action}
      </View>
    </View>
  );
}

interface MonthProps {
  page: number;
  onPage: (page: number) => void;
  matches: Match[];
  selected: string;
  onSelect: (id: string) => void;
}

function Month({ page, onPage, matches, selected, onSelect }: MonthProps) {
  const fan = useFan();
  const { year, month } = MONTHS[page];
  const byDay = new Map(matches.filter((m) => local(m.date).year === year && local(m.date).month === month).map((m) => [local(m.date).day, m]));
  const total = [...byDay.values()].reduce((sum, m) => sum + (roundOf(fan, m.id)?.total ?? 0), 0);

  return (
    <Card style={styles.month}>
      <View style={styles.monthHead}>
        <T size={19} weight={700} accessibilityRole="header">
          {monthName(month)}
        </T>
        <View style={styles.arrows}>
          <RoundButton icon="back" label="Mês anterior" size={36} iconSize={18} disabled={page === 0} color={page === 0 ? "#5d5d64" : colors.white} onPress={() => onPage(page - 1)} />
          <RoundButton icon="next" label="Próximo mês" size={36} iconSize={18} disabled={page === MONTHS.length - 1} color={page === MONTHS.length - 1 ? "#5d5d64" : colors.white} onPress={() => onPage(page + 1)} />
        </View>
      </View>
      <View>
        <View style={styles.week}>
          {WEEK.map((letter, i) => (
            <T key={i} size={12} weight={600} color={colors.text3} align="center" style={styles.cell} accessibilityLabel={WEEK_NAMES[i]} maxFontSizeMultiplier={1.1}>
              {letter}
            </T>
          ))}
        </View>
        {monthGrid(year, month).map((days, w) => (
          <View key={w} style={styles.week}>
            {days.map((day, i) => {
              const match = byDay.get(day);
              if (!match) {
                return (
                  <View key={i} style={[styles.cell, styles.dayCell]}>
                    {day > 0 && (
                      <T size={15} color={colors.text3} maxFontSizeMultiplier={1.1}>
                        {day}
                      </T>
                    )}
                  </View>
                );
              }
              const on = match.id === selected;
              const today = match.id === TODAY_ID && fan.matchday;
              const round = roundOf(fan, match.id);
              return (
                <Press
                  key={i}
                  feel="tick"
                  onPress={() => onSelect(match.id)}
                  accessibilityLabel={`${today ? "Hoje, " : ""}${dayMonth(match.date)}, ${fixtureName(match)}${round ? `, você fez ${points(round.total)}` : ""}`}
                  accessibilityState={{ selected: on }}
                  style={[styles.cell, styles.dayCell]}
                >
                  <View style={[styles.dot, on ? styles.dotOn : today && styles.dotToday]}>
                    <T size={15} weight={700} maxFontSizeMultiplier={1}>
                      {day}
                    </T>
                    {round && (
                      <View style={styles.badge}>
                        <T size={11} weight={700} color={colors.ink} maxFontSizeMultiplier={1}>
                          {`+${round.total}`}
                        </T>
                      </View>
                    )}
                  </View>
                </Press>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <View style={styles.key}>
          <View style={styles.keyDot} />
          <T size={13} color={colors.text2}>
            Jogo do Belo
          </T>
        </View>
        {total > 0 && (
          <View style={styles.key}>
            <View style={[styles.badge, styles.keyBadge]}>
              <T size={11} weight={700} color={colors.ink} maxFontSizeMultiplier={1}>
                +1
              </T>
            </View>
            <T size={13} color={colors.text2}>
              {`Seus pontos, ${total} no mês`}
            </T>
          </View>
        )}
      </View>
    </Card>
  );
}

function StreakCard() {
  const fan = useFan();
  const guessed = useStore(app, (s) => s.guess !== null);
  const { steps, text } = streakPlan(fan, guessed);
  const { count, shield } = fan.streak;
  return (
    <Card style={styles.streak}>
      <CardTitle
        aside={
          <Press onPress={() => explain("folga")} accessibilityLabel={shield ? "1 folga guardada. O que é isso?" : "Folga já usada. O que é isso?"} hitSlop={8} style={styles.shield}>
            <Icon name="shield" size={17} color={shield ? colors.hot : colors.text3} filled={shield} />
            <T size={14} weight={500} color={colors.text2}>
              {shield ? "1 folga guardada" : "Folga usada"}
            </T>
          </Press>
        }
      >
        {count === 0 ? "Sua sequência" : count === 1 ? "1 jogo seguido" : `${count} jogos seguidos`}
      </CardTitle>
      <StreakRow steps={steps} size={46} />
      <T size={14} weight={500} color={colors.text2} leading={1.35}>
        {text}
      </T>
    </Card>
  );
}

function Upcoming({ matches }: { matches: Match[] }) {
  const reminders = useStore(app, (s) => s.reminders);
  return (
    <Card style={styles.next}>
      <View style={styles.nextHead}>
        <CardTitle>Depois vem</CardTitle>
      </View>
      {matches.map((match, i) => {
        const on = reminders.includes(match.id);
        return (
          <View key={match.id}>
            {i > 0 && <Hairline style={styles.nextLine} />}
            <View style={styles.nextRow}>
              <View style={styles.date} accessible accessibilityLabel={dayMonth(match.date)}>
                <T size={12} weight={600} color={colors.hot} maxFontSizeMultiplier={1.1}>
                  {monthShort(match.date)}
                </T>
                <Big size={30}>{local(match.date).day}</Big>
              </View>
              <View style={styles.grow}>
                <T size={16} weight={600} leading={1.25}>
                  {fixtureName(match)}
                </T>
                <T size={13.5} color={colors.text3}>
                  {`${weekday(match.date)}, ${clock(match.date)}, ${match.venue}`}
                </T>
              </View>
              <RoundButton
                icon={on ? "check" : "bell"}
                label={on ? `Desligar aviso de ${fixtureName(match)}` : `Me avise de ${fixtureName(match)}`}
                bg={on ? colors.red : colors.up}
                iconSize={20}
                onPress={() => remind(match.id, on, fixtureName(match))}
              />
            </View>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  day: { backgroundColor: colors.red, borderRadius: 34, padding: 20, gap: 20 },
  dayTop: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  dayFoot: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap", minHeight: 54 },
  dayLabel: { gap: 9 },
  month: { gap: 10 },
  monthHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  arrows: { flexDirection: "row", gap: 8 },
  week: { flexDirection: "row" },
  cell: { flex: 1, textAlign: "center" },
  dayCell: { height: 46, alignItems: "center", justifyContent: "center" },
  dot: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#4d2422", alignItems: "center", justifyContent: "center" },
  dotOn: { backgroundColor: colors.red },
  dotToday: { borderWidth: 2, borderColor: colors.hot },
  badge: { position: "absolute", top: -6, right: -10, minWidth: 24, height: 18, borderRadius: 9, backgroundColor: colors.white, paddingHorizontal: 5, alignItems: "center", justifyContent: "center" },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 6, paddingTop: 2 },
  key: { flexDirection: "row", alignItems: "center", gap: 7 },
  keyDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: "#4d2422" },
  keyBadge: { position: "relative", top: 0, right: 0 },
  streak: { gap: 16 },
  shield: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 28 },
  next: { gap: 0, paddingTop: 16, paddingBottom: 6 },
  nextHead: { paddingBottom: 4 },
  nextRow: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 68, paddingVertical: 8 },
  nextLine: { marginLeft: 54 },
  date: { width: 40, alignItems: "center", gap: 6 },
});
