import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ShareSheet } from "@/components/result/ShareSheet";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { FRIENDS, GROUP_NAME, type Friend } from "@/lib/data";
import { hour } from "@/lib/dates";
import { scoreline } from "@/lib/rules/points";
import { duel } from "@/lib/rules/ranking";
import { count, points } from "@/lib/words";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { todayMatch, useFan } from "@/state/fan";
import { useNextStep } from "@/state/nextStep";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";
import { RankRow } from "./RankRow";

const CREW = [{ name: "Bia", tone: "white" }, { name: "Você", tone: "red" }, { name: "Renan", tone: "grey" }] as const;
const INVITE = `Bora disputar quem acerta mais no jogo do Belo? Entra na ${GROUP_NAME}, lá na Central do Belo. O código é SOMBRA.`;

/** O ranking só da turma. Quem acabou de chegar ainda não tem uma. */
export function Friends() {
  const { isNew } = useFan();
  const [peek, setPeek] = useState(false);
  const [inviting, setInviting] = useState(false);
  const share = <ShareSheet open={inviting} onClose={() => setInviting(false)} title="Convidar amigos" message={INVITE} />;

  if (isNew && !peek) {
    return (
      <>
        <Card style={styles.empty}>
          <View style={styles.crew} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden>
            {CREW.map((friend, i) => (
              <View key={friend.name} style={[styles.crewOne, { marginLeft: i ? -14 : 0, zIndex: i === 1 ? 2 : 1 }]}>
                <Avatar name={friend.name} size={i === 1 ? 84 : 66} tone={friend.tone} />
              </View>
            ))}
          </View>
          <View style={styles.emptyText}>
            <T size={22} weight={700} align="center">
              Com a turma é mais gostoso
            </T>
            <T size={15} color={colors.text2} align="center" leading={1.4}>
              Um ranking só de vocês, para ver quem entende mais do Belo.
            </T>
          </View>
          <View style={styles.steps}>
            {["Mande o convite para os amigos", "Cada um palpita sem ver o dos outros", "Depois do jogo, vocês veem quem ganhou"].map((text, i) => (
              <View key={text}>
                {i > 0 && <Hairline style={styles.stepLine} />}
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <T size={14} weight={700} maxFontSizeMultiplier={1}>
                      {i + 1}
                    </T>
                  </View>
                  <T size={15} weight={500} leading={1.35} style={styles.grow}>
                    {text}
                  </T>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.emptyActions}>
            <Button label="Convidar amigos" onPress={() => setInviting(true)} />
            <Button label="Ver uma turma de exemplo" tone="up" onPress={() => setPeek(true)} />
          </View>
        </Card>
        {share}
      </>
    );
  }
  return (
    <>
      <Group onInvite={() => setInviting(true)} />
      {share}
    </>
  );
}

function Group({ onInvite }: { onInvite: () => void }) {
  const fan = useFan();
  const moment = useStore(app, (s) => s.moment);
  const guess = useStore(app, (s) => s.guess);
  const nudged = useStore(app, (s) => s.nudged);
  const step = useNextStep();
  const [rivalName, setRivalName] = useState(FRIENDS[0].name);
  const rival = FRIENDS.find((f) => f.name === rivalName)!;
  const total = (f: Friend) => f.points + (fan.finished ? f.today : 0);
  const ready = FRIENDS.filter((f) => f.ready).length + (guess ? 1 : 0);
  const rows = [...FRIENDS.map((f) => ({ friend: f as Friend | null, points: total(f) })), { friend: null, points: fan.points }].sort((a, b) => b.points - a.points);

  const detail = (f: Friend | null): string => {
    if (fan.finished) return f ? `Fez ${points(f.today)} no último jogo` : fan.played ? `Fez ${points(fan.today?.total ?? 0)} no último jogo` : "Não palpitou";
    const said = f ? f.guess : guess;
    if (moment === "aovivo") return said ? `Disse ${scoreline(said.belo, said.rival)}` : "Não palpitou";
    if (!f) return guess ? `Seu palpite é ${scoreline(guess.belo, guess.rival)}` : "Falta o palpite";
    return f.ready ? `Palpite lacrado até ${hour(todayMatch.date)}` : "Falta o palpite";
  };
  const action = (f: Friend | null) => {
    if (moment !== "antes") return undefined;
    if (!f) return guess || !step ? undefined : <Button label="Palpitar" height={44} onPress={step.go} />;
    if (f.ready) return undefined;
    const done = nudged.includes(f.name);
    return (
      <Button
        label={done ? "Cutucado" : "Cutucar"}
        tone="up"
        height={44}
        disabled={done}
        accessibilityHint={`Manda um lembrete para ${f.name}`}
        onPress={() => {
          actions.nudge(f.name);
          showToast({ icon: "hand", title: `Você cutucou ${f.name}`, text: "Chega um lembrete no celular para dar o palpite de hoje." });
        }}
      />
    );
  };

  return (
    <>
      <Duel rival={rival} />
      <Card style={styles.list}>
        <View style={styles.listHead}>
          <CardTitle aside={fan.finished ? undefined : `${ready} de ${FRIENDS.length + 1} já palpitaram`}>{GROUP_NAME}</CardTitle>
          <T size={14} color={colors.text3} leading={1.35}>
            Toque em alguém para comparar com você.
          </T>
        </View>
        {rows.map(({ friend, points: sum }, i) => (
          <RankRow
            key={friend?.name ?? "me"}
            position={i + 1}
            name={friend?.name ?? fan.name}
            points={sum}
            me={!friend}
            detail={detail(friend)}
            action={action(friend)}
            selected={friend?.name === rivalName}
            hint={friend ? "Compara com você" : undefined}
            onPress={friend ? () => setRivalName(friend.name) : undefined}
          />
        ))}
      </Card>
      <Button label="Convidar amigos" icon="people" tone="card" onPress={onInvite} />
    </>
  );
}

/** Você contra uma pessoa da turma, com quem venceu mais rodadas. */
function Duel({ rival }: { rival: Friend }) {
  const { small } = useColumn();
  const fan = useFan();
  const mine = fan.rounds.map((r) => r.total);
  // Quem entrou agora só compara os jogos desde que entrou.
  const past = fan.isNew ? [] : rival.rounds;
  const theirs = fan.finished && fan.played ? [...past, rival.today] : past;
  const won = duel(mine, theirs);
  const theirPoints = rival.points + (fan.finished ? rival.today : 0);
  const size = (n: number) => (small ? 92 : 116) * (n > 99 ? 0.74 : 1);
  const wins = (n: number) => (mine.length === 0 ? "Nenhum jogo ainda" : n === 0 ? "Nenhuma rodada" : `Venceu ${count(n, "rodada", "rodadas")}`);
  return (
    <View style={styles.duel}>
      <View style={[styles.side, { backgroundColor: colors.red }]} accessible accessibilityLabel={`Você tem ${points(fan.points)}. ${wins(won.me)}.`}>
        <View style={styles.sideTop}>
          <Avatar name={fan.name} size={32} tone="black" />
          <T size={17} weight={700}>
            Você
          </T>
        </View>
        <Big size={size(fan.points)}>{fan.points}</Big>
        <T size={14} weight={600}>
          {wins(won.me)}
        </T>
      </View>
      <View style={[styles.side, styles.sideRight]} accessible accessibilityLabel={`${rival.name} tem ${points(theirPoints)}. ${wins(won.them)}.`}>
        <View style={styles.sideTop}>
          <T size={17} weight={700} color={colors.ink} numberOfLines={1} style={styles.shrink}>
            {rival.name}
          </T>
          <Avatar name={rival.name} size={32} tone="grey" />
        </View>
        <Big size={size(theirPoints)} color={colors.ink}>
          {theirPoints}
        </Big>
        <T size={14} weight={600} color={colors.ink} align="right">
          {mine.length === 0 ? count(rival.rounds.length, "jogo jogado", "jogos jogados") : wins(won.them)}
        </T>
      </View>
      <View style={styles.versus} pointerEvents="none">
        <Icon name="close" size={21} stroke={2.6} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  crew: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  crewOne: { borderRadius: 60, borderWidth: 4, borderColor: colors.card },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  empty: { alignItems: "center", gap: 20, paddingTop: 26 },
  emptyText: { gap: 6 },
  steps: { alignSelf: "stretch", backgroundColor: colors.up, borderRadius: 22, paddingHorizontal: 14 },
  step: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 58, paddingVertical: 8 },
  stepLine: { marginLeft: 42 },
  stepNumber: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  emptyActions: { alignSelf: "stretch", gap: 10 },
  list: { gap: 0, paddingTop: 16, paddingBottom: 12 },
  listHead: { gap: 3, paddingBottom: 8 },
  duel: { flexDirection: "row", gap: 6 },
  side: { flex: 1, borderRadius: 34, padding: 16, gap: 20, justifyContent: "space-between" },
  sideRight: { backgroundColor: colors.light, alignItems: "flex-end" },
  sideTop: { flexDirection: "row", alignItems: "center", gap: 9, maxWidth: "100%" },
  versus: { position: "absolute", left: "50%", top: "50%", marginLeft: -24, marginTop: -24, width: 48, height: 48, borderRadius: 24, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
});
