import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LiveDot } from "@/components/match/LiveDot";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { useCountdown } from "@/hooks/useClock";
import { TEAMS } from "@/lib/data";
import { dayMonth, hour, weekday } from "@/lib/dates";
import type { Match } from "@/lib/types";
import { points } from "@/lib/words";
import { actions, app } from "@/state/app";
import { nextMatch, todayMatch, useFan } from "@/state/fan";
import { useLiveMatch } from "@/state/match";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";
import { useStore } from "@/state/createStore";

/** Cartão vermelho do jogo. Muda com a hora: antes, ao vivo, depois e sem jogo. */
export function MatchHero() {
  const moment = useStore(app, (s) => s.moment);
  if (moment === "aovivo") return <LiveHero />;
  if (moment === "depois") return <FinishedHero />;
  if (moment === "semjogo") return <NextHero match={nextMatch(true)} />;
  return <BeforeHero match={todayMatch} />;
}

function Shell({ left, right, children, footer }: { left: React.ReactNode; right?: React.ReactNode; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={styles.star} pointerEvents="none">
        <Star size={330} tone="onRed" />
      </View>
      <View style={styles.top}>
        {typeof left === "string" ? (
          <T size={16} weight={600}>
            {left}
          </T>
        ) : (
          left
        )}
        {typeof right === "string" ? (
          <T size={16} weight={600}>
            {right}
          </T>
        ) : (
          right
        )}
      </View>
      {children}
      <View style={styles.footer}>{footer}</View>
    </View>
  );
}

const Label = ({ text, value }: { text: string; value: string }) => (
  <View style={styles.label}>
    <T size={14} weight={500}>
      {text}
    </T>
    <Big size={38}>{value}</Big>
  </View>
);

/** Nomes dos times, um por linha, o mais alto que couber. */
function Fixture({ match }: { match: Match }) {
  const { inner } = useColumn();
  const names = match.home ? ["Belo", TEAMS[match.rival].short] : [TEAMS[match.rival].short, "Belo"];
  const width = inner - 44;
  const size = Math.min(fitSize(names[0], width, 122), fitSize(names[1], width - 46, 122));
  return (
    <View style={{ gap: size * 0.15 }} accessible accessibilityRole="header" accessibilityLabel={`${names[0]} contra ${names[1]}`}>
      <Big size={size}>{names[0]}</Big>
      <View style={styles.versus}>
        <Icon name="close" size={size * 0.28} stroke={3.4} />
        <Big size={size}>{names[1]}</Big>
      </View>
    </View>
  );
}

/** Placar em duas linhas, nome de um lado e gols do outro. */
function ScoreLines({ belo, rival }: { belo: number; rival: number }) {
  const { inner } = useColumn();
  const names = ["Belo", TEAMS[todayMatch.rival].short];
  const size = fitSize(names, inner - 44 - 70, 108);
  return (
    <View style={{ gap: size * 0.17 }} accessible accessibilityLabel={`Belo ${belo}, ${names[1]} ${rival}`}>
      {[belo, rival].map((goals, i) => (
        <View key={names[i]} style={styles.scoreLine}>
          <Big size={size}>{names[i]}</Big>
          <Big size={size}>{goals}</Big>
        </View>
      ))}
    </View>
  );
}

function BeforeHero({ match }: { match: Match }) {
  const left = useCountdown(match.date);
  const guess = useStore(app, (s) => s.guess);
  return (
    <Shell
      left={`Hoje, ${hour(match.date)}`}
      right={guess ? `Fecha em ${left}` : `${match.round}ª rodada`}
      footer={
        guess ? (
          <>
            <View style={styles.label}>
              <View style={styles.sealed}>
                <Icon name="lock" size={16} stroke={2.2} />
                <T size={14} weight={500}>
                  Seu palpite
                </T>
              </View>
              <Big size={38}>{`${guess.belo} × ${guess.rival}`}</Big>
            </View>
            <Button label="Trocar" tone="deep" onPress={() => router.push("/palpite")} />
          </>
        ) : (
          <>
            <Label text="Começa em" value={left} />
            <Button label="Dar palpite" style={styles.cta} onPress={() => router.push("/palpite")} />
          </>
        )
      }
    >
      <Fixture match={match} />
    </Shell>
  );
}

function LiveHero() {
  const { period, facts, score, minute, ended } = useLiveMatch();
  const { played } = useFan();
  return (
    <Shell
      left={
        <View style={styles.live}>
          <LiveDot color={colors.white} />
          <T size={16} weight={600}>
            {ended ? period : `Ao vivo, ${period}`}
          </T>
        </View>
      }
      right={`${minute}'`}
      footer={
        <>
          {played ? <Label text={ended ? "Você fez" : "Se acabar agora"} value={points(score.total)} /> : <Label text="Sem palpite" value="0 pontos" />}
          <Button label={ended ? "Ver pontos" : "Acompanhar"} style={styles.cta} onPress={() => router.push("/ao-vivo")} />
        </>
      }
    >
      <ScoreLines belo={facts.belo} rival={facts.rival} />
    </Shell>
  );
}

function FinishedHero() {
  const { facts } = useLiveMatch();
  const { today, played } = useFan();
  const seen = useStore(app, (s) => s.resultSeen);
  return (
    <Shell
      left="Fim de jogo"
      right={`${todayMatch.round}ª rodada`}
      footer={
        <>
          {!played ? (
            <Label text="Você não palpitou" value="0 pontos" />
          ) : seen ? (
            <Label text="Você fez" value={points(today?.total ?? 0)} />
          ) : (
            <Label text="Já saíram" value="Seus pontos" />
          )}
          <Button label={seen || !played ? "Ver o jogo" : "Descobrir"} style={styles.cta} onPress={() => router.push("/depois-do-jogo")} />
        </>
      }
    >
      <ScoreLines belo={facts.belo} rival={facts.rival} />
    </Shell>
  );
}

function NextHero({ match }: { match: Match }) {
  const on = useStore(app, (s) => s.reminders.includes(match.id));
  return (
    <Shell
      left={`${weekday(match.date)}, ${dayMonth(match.date)}`}
      right={hour(match.date)}
      footer={
        <>
          <Label text="Palpites abrem" value="Domingo" />
          <Button label={on ? "Aviso ligado" : "Me avise"} icon={on ? "check" : "bell"} tone={on ? "deep" : "white"} onPress={() => actions.toggleReminder(match.id)} />
        </>
      }
    >
      <Fixture match={match} />
    </Shell>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.red, borderRadius: 36, paddingVertical: 20, paddingHorizontal: 22, gap: 26, overflow: "hidden" },
  star: { position: "absolute", right: -112, top: -34 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  versus: { flexDirection: "row", alignItems: "center", gap: 10 },
  scoreLine: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footer: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  label: { gap: 9 },
  sealed: { flexDirection: "row", alignItems: "center", gap: 6 },
  live: { flexDirection: "row", alignItems: "center", gap: 8 },
  cta: { paddingHorizontal: 24 },
});
