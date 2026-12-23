import { Redirect } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DemoStrip } from "@/components/home/DemoStrip";
import { PointTiles } from "@/components/match/PointTiles";
import { Ratings } from "@/components/result/Ratings";
import { finalScore, ResultHero } from "@/components/result/ResultHero";
import { ShareSheet } from "@/components/result/ShareSheet";
import { Tally } from "@/components/result/Tally";
import { Avatar } from "@/components/ui/Avatar";
import { Button, Pill } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Count } from "@/components/ui/Count";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { Bar, Ring } from "@/components/ui/Ring";
import { PushScreen } from "@/components/ui/Screen";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { TOTAL_FANS } from "@/lib/data";
import { dayMonth, local } from "@/lib/dates";
import { MAX_PER_MATCH, missedChances, scoreline, STARTERS, describeResult, type MissedChance } from "@/lib/rules/points";
import { BOX_SIZE, boxProgress } from "@/lib/rules/ranking";
import { STREAK_BONUS, untilBonus } from "@/lib/rules/streak";
import { scoreParts, scorerName } from "@/lib/scoreParts";
import { count, places, points } from "@/lib/words";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { fixtureName, nextMatch, target, useFan } from "@/state/fan";
import { explain } from "@/state/info";
import { useLiveMatch } from "@/state/match";
import { resultOf } from "@/state/result";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

export default function AfterMatch() {
  const state = useStore(app, (s) => s);
  const fan = useFan();
  const { facts, score } = useLiveMatch();
  const [fresh, setFresh] = useState(false);
  const [sharing, setSharing] = useState(false);

  if (!fan.finished || !fan.today) return <Redirect href="/inicio" />;
  const title = finalScore(facts.belo, facts.rival);
  if (fan.played && !state.resultSeen) {
    return (
      <Tally
        title={title}
        onDone={() => {
          setFresh(true);
          actions.seeResult();
        }}
      />
    );
  }

  const result = resultOf(state);
  const next = nextMatch(true);
  const reminded = state.reminders.includes(next.id);
  const remind = () => {
    actions.toggleReminder(next.id);
    if (!reminded) showToast({ icon: "bell", title: "Aviso ligado", text: `A gente chama quando abrirem os palpites de ${fixtureName(next)}.` });
  };
  const won = result.kind === "passou" || result.kind === "estreia" || result.kind === "empatou";
  const duel = "rival" in result ? result.rival : null;
  const message =
    result.kind === "estreia"
      ? `Estreei no ranking da torcida do Belo em ${result.position}º, com ${points(score.total)} em ${title}.`
      : duel
        ? `${result.kind === "empatou" ? "Empatei com você" : "Passei você"} na Central do Belo: ${fan.points} a ${duel.points}. Fiz ${score.total} de ${MAX_PER_MATCH} pontos em ${title}.`
        : "";

  return (
    <>
      <PushScreen
        title={title}
        footer={
          won ? (
            <Button label={duel ? `Mostrar para ${duel.name}` : "Mostrar minha estreia"} onPress={() => setSharing(true)} />
          ) : (
            <Button
              label={reminded ? `Aviso ligado para dia ${local(next.date).day}` : result.kind === "faltou" ? "Quero a revanche" : "Me avise do próximo jogo"}
              icon={reminded ? "check" : undefined}
              tone={reminded ? "up" : "white"}
              onPress={remind}
            />
          )
        }
      >
        <Reveal>
          <ResultHero result={result} />
        </Reveal>
        {result.kind === "faltou" && <Escaped rival={result.rival.name} chances={missedChances(score, result.gap)} />}
        <Position />
        {fan.position !== null && <BoxCard />}
        {fan.played && (
          <View style={styles.section}>
            <T size={19} weight={700} accessibilityRole="header" style={styles.sectionTitle}>
              De onde vieram seus pontos
            </T>
            <PointTiles parts={scoreParts(score, state.guess, facts)} />
          </View>
        )}
        <NextCard reminded={reminded} onRemind={remind} />
        <Ratings />
        <DemoStrip />
      </PushScreen>
      {fresh && won && <Confetti />}
      <ShareSheet open={sharing} onClose={() => setSharing(false)} title={duel ? `Mostrar para ${duel.name}` : "Mostrar minha estreia"} message={message} />
    </>
  );
}

/** Pontos do jogo e o lugar novo no ranking. */
function Position() {
  const { small } = useColumn();
  const { today, position, before, played, isNew } = useFan();
  const total = today?.total ?? 0;
  const climbed = position !== null && before.position !== null ? before.position - position : 0;
  const ring = small ? 104 : 124;
  return (
    <Card style={styles.position}>
      <Ring size={ring} stroke={9} progress={total / MAX_PER_MATCH} delay={200}>
        <Count size={small ? 40 : 48} value={total} delay={200} />
        <T size={13} weight={500} color={colors.text3} style={styles.of}>
          {`de ${MAX_PER_MATCH}`}
        </T>
      </Ring>
      <View style={styles.positionText}>
        {position === null ? (
          <>
            <T size={18} weight={700} leading={1.3}>
              Você ainda não entrou no ranking
            </T>
            <T size={14} color={colors.text2} leading={1.4}>
              Basta 1 ponto para aparecer nele.
            </T>
          </>
        ) : (
          <>
            <T size={16} weight={500}>
              {!played ? "Você continua em" : isNew ? "Você entrou em" : "Agora você está em"}
            </T>
            <Count size={small ? 62 : 74} value={position} from={before.position ?? undefined} suffix="º" delay={300} duration={1000} />
            {climbed > 0 ? <Pill icon="up">{places(climbed)}</Pill> : <Pill tone="up">{`${TOTAL_FANS} na disputa`}</Pill>}
          </>
        )}
      </View>
    </Card>
  );
}

/** Quanto falta para os 100 primeiros. Quem chegou agora vê quantos já deixou para trás. */
function BoxCard() {
  const { position, before, isNew, played } = useFan();
  if (position === null) return null;
  const inside = position <= BOX_SIZE;
  const from = before.position ?? TOTAL_FANS + 1;
  const left = position - BOX_SIZE;
  return (
    <Press sink={0.98} onPress={() => explain("camarote")} accessibilityLabel="O que é o Camarote" style={styles.box}>
      <T size={19} weight={700}>
        {inside ? "Você está no Camarote!" : isNew ? `Você já passou ${from - position} torcedores` : `Faltam ${places(left)} para o Camarote`}
      </T>
      <Bar progress={boxProgress(from, position)} />
      <View style={styles.boxFoot}>
        <T size={15} color={colors.text2} leading={1.35} style={styles.grow}>
          {inside
            ? "É o lugar dos 100 primeiros. Agora é segurar no próximo jogo."
            : isNew
              ? `Os 100 primeiros ficam no Camarote. Faltam ${places(left)}.`
              : played
                ? `Antes do jogo faltavam ${places(from - BOX_SIZE)}.`
                : "É onde ficam os 100 primeiros da torcida."}
        </T>
        <Icon name="question" size={20} color={colors.text3} />
      </View>
    </Press>
  );
}

const VERDICT = { Passava: colors.pink, Empatava: colors.pink, "Não bastava": colors.text3 };

/** O que teria mudado a disputa. */
function Escaped({ rival, chances }: { rival: string; chances: MissedChance[] }) {
  const { facts, score } = useLiveMatch();
  const guess = useStore(app, (s) => s.guess);
  const said = guess ? `Você disse ${scoreline(guess.belo, guess.rival)}` : "Você não palpitou o placar";
  const words: Record<MissedChance["kind"], [string, string]> = {
    starter: ["Mais um titular", score.starters ? `Você acertou ${score.starters} dos ${STARTERS}` : "Você não montou o time"],
    first: [`Primeiro gol de ${scorerName(facts.first)}`, guess ? `Você marcou ${scorerName(guess.first)}` : "Você não palpitou"],
    winner: ["Vitória do Belo", guess ? `Você disse ${describeResult(guess.belo, guess.rival)}` : said],
    exact: [`Placar de ${scoreline(facts.belo, facts.rival)}`, said],
  };
  return (
    <Card style={styles.escaped}>
      <View style={styles.escapedHead}>
        <CardTitle>{`Onde ${rival} escapou`}</CardTitle>
        <T size={14} color={colors.text3}>
          O que um acerto a mais mudava
        </T>
      </View>
      {chances.map((chance) => (
        <View key={chance.kind}>
          <Hairline />
          <View style={styles.chance} accessible accessibilityLabel={`${words[chance.kind][0]}, mais ${points(chance.points)}. ${words[chance.kind][1]}. ${chance.verdict}.`}>
            <View style={styles.chancePoints}>
              <Big size={34}>{`+${chance.points}`}</Big>
            </View>
            <View style={styles.grow}>
              <T size={16} weight={600}>
                {words[chance.kind][0]}
              </T>
              <T size={13.5} color={colors.text3}>
                {words[chance.kind][1]}
              </T>
            </View>
            <T size={14} weight={600} color={VERDICT[chance.verdict]}>
              {chance.verdict}
            </T>
          </View>
        </View>
      ))}
    </Card>
  );
}

/** Quem vem agora na frente e a sequência de jogos. */
function NextCard({ reminded, onRemind }: { reminded: boolean; onRemind: () => void }) {
  const fan = useFan();
  const rival = target(fan);
  const next = nextMatch(true);
  const left = untilBonus(fan.streak.count);
  const day = local(next.date).day;
  const saved = !fan.played && fan.streak.count > 0;
  return (
    <Card padding={0}>
      {rival && (
        <>
          <View style={styles.nextRow}>
            <Avatar name={rival.name} size={48} />
            <View style={styles.grow}>
              <T size={14} weight={600} color={colors.pink}>
                Próximo alvo
              </T>
              <T size={17} weight={600}>
                {`${rival.name}, ${points(rival.points - fan.points)} na frente`}
              </T>
            </View>
          </View>
          <Hairline style={styles.nextLine} />
        </>
      )}
      <View style={styles.nextRow}>
        <Press onPress={() => explain("sequencia")} accessibilityLabel="Entender a sequência" hitSlop={6} style={styles.fire}>
          <Icon name="fire" size={26} color={fan.streak.count ? colors.hot : colors.text3} />
        </Press>
        <View style={styles.grow}>
          <T size={16} weight={600}>
            {fan.streak.count === 0 ? "Comece uma sequência" : count(fan.streak.count, "jogo seguido", "jogos seguidos")}
          </T>
          <T size={13.5} color={colors.text3} leading={1.35}>
            {saved
              ? "Sua folga segurou a sequência"
              : left === 1
                ? `Palpite dia ${day} e ganhe +${STREAK_BONUS}`
                : `Mais ${left} e você ganha +${STREAK_BONUS}`}
          </T>
        </View>
        <Button
          label={reminded ? "Avisar" : "Me avise"}
          icon={reminded ? "check" : undefined}
          tone="up"
          height={44}
          accessibilityHint={`${fixtureName(next)}, ${dayMonth(next.date)}`}
          onPress={onRemind}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  section: { gap: 12, paddingTop: 6 },
  sectionTitle: { paddingHorizontal: 4 },
  position: { flexDirection: "row", alignItems: "center", gap: 22 },
  positionText: { flex: 1, gap: 14 },
  of: { marginTop: 7 },
  box: { backgroundColor: colors.card, borderRadius: 28, padding: 18, gap: 14 },
  boxFoot: { flexDirection: "row", alignItems: "center", gap: 10 },
  escaped: { gap: 0, paddingBottom: 4 },
  escapedHead: { gap: 2, paddingBottom: 16 },
  chance: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 68 },
  chancePoints: { width: 44 },
  nextRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingVertical: 15 },
  nextLine: { marginHorizontal: 18 },
  fire: { width: 32, height: 44, alignItems: "center", justifyContent: "center" },
});
