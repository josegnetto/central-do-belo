import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { StarGuide, type Mood } from "@/components/brand/StarGuide";
import { Button } from "@/components/ui/Button";
import { Card, Hairline } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Pop } from "@/components/ui/Reveal";
import { Ring } from "@/components/ui/Ring";
import { goBack, PushScreen } from "@/components/ui/Screen";
import { Count } from "@/components/ui/Count";
import { Big, T } from "@/components/ui/Text";
import { haptics } from "@/lib/haptics";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import { scoreParts } from "@/lib/scoreParts";
import { points } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { useLiveMatch } from "@/state/match";
import { colors } from "@/theme/colors";

const GOOD = ["Boa!", "Essa entrou.", "Acertou!", "Mais uma!"];

/** A contagem: uma conta por vez, com a soma subindo. Aparece uma vez por jogo. */
export function Tally({ title, onDone }: { title: string; onDone: () => void }) {
  const { score, facts } = useLiveMatch();
  const guess = useStore(app, (s) => s.guess);
  const reduced = useReducedMotion();
  const parts = scoreParts(score, guess, facts);
  const [shown, setShown] = useState(reduced ? parts.length : 0);
  const done = shown >= parts.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(
      () => {
        haptics.tap();
        setShown((n) => n + 1);
      },
      shown === 0 ? 1300 : 1150,
    );
    return () => clearTimeout(timer);
  }, [done, shown]);
  useEffect(() => {
    if (done) haptics.win();
  }, [done]);

  const sum = parts.slice(0, shown).reduce((total, part) => total + part.got, 0);
  const last = parts[shown - 1];
  const [mood, text]: [Mood, string] = done
    ? sum === MAX_PER_MATCH
      ? ["surpresa", "26 de 26. Você acertou tudo!"]
      : sum >= 15
        ? ["feliz", `${points(sum)} em um jogo só. Mandou bem!`]
        : sum > 0
          ? ["pisca", `Mais ${points(sum)} para a sua conta.`]
          : ["baixo", "Hoje não veio nada. No próximo jogo são mais 26."]
    : !last
      ? ["olha", "Apito final! Vamos somar os seus pontos."]
      : last.got > 0
        ? ["feliz", GOOD[shown - 1]]
        : ["baixo", "Essa não veio. Segue o jogo."];

  return (
    <PushScreen
      title={title}
      back="close"
      onBack={goBack}
      gap={22}
      footer={done ? <Button label="Ver onde eu fiquei" onPress={onDone} /> : <Button label="Pular a contagem" tone="up" onPress={() => setShown(parts.length)} />}
    >
      <View style={styles.guide}>
        <StarGuide size={64} mood={mood} />
        <T size={18} weight={600} leading={1.3} style={styles.speech} accessibilityLiveRegion="polite">
          {text}
        </T>
      </View>
      <View style={styles.ring}>
        <Ring size={184} stroke={13} progress={sum / MAX_PER_MATCH} duration={600}>
          <Count size={74} value={sum} duration={500} />
          <T size={16} weight={500} color={colors.text3} style={styles.of}>
            {`de ${MAX_PER_MATCH}`}
          </T>
        </Ring>
      </View>
      <Card padding={6} style={styles.list}>
        {parts.map((part, i) => {
          const open = i < shown;
          const on = open && part.got > 0;
          return (
            <View key={part.id}>
              {i > 0 && <Hairline style={styles.line} />}
              <View style={styles.row} accessible accessibilityLabel={open ? `${part.title}, ${points(part.got)}. ${part.detail}` : `${part.title}, vale até ${points(part.max)}`}>
                <View style={[styles.mark, on && styles.markOn]}>
                  {open && (
                    <Pop from={0.5}>
                      <Icon name={on ? "check" : "minus"} size={17} stroke={2.7} color={on ? colors.white : colors.text3} />
                    </Pop>
                  )}
                </View>
                <View style={styles.text}>
                  <T size={16} weight={600} color={open ? colors.white : colors.text3}>
                    {part.title}
                  </T>
                  <T size={13.5} color={colors.text3}>
                    {open ? part.detail : `Vale até ${points(part.max)}`}
                  </T>
                </View>
                {open && (
                  <Pop from={0.4}>
                    <Big size={36} color={on ? colors.white : "#7b7b83"}>
                      {on ? `+${part.got}` : "0"}
                    </Big>
                  </Pop>
                )}
              </View>
            </View>
          );
        })}
      </Card>
    </PushScreen>
  );
}

const styles = StyleSheet.create({
  guide: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 68 },
  speech: { flex: 1 },
  ring: { alignItems: "center", paddingVertical: 4 },
  of: { marginTop: 10 },
  list: { paddingHorizontal: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 68 },
  mark: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  markOn: { backgroundColor: colors.red },
  text: { flex: 1, gap: 1 },
  line: { marginLeft: 44 },
});
