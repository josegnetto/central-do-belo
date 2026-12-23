import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { Mood } from "@/components/brand/StarGuide";
import { StreakRow, type StreakStep as Dot } from "@/components/guide/StreakRow";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/ui/Confetti";
import { Icon } from "@/components/ui/Icon";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { useRoom } from "@/hooks/useRoom";
import { haptics } from "@/lib/haptics";
import { STREAK_BONUS, STREAK_GOAL, streakOf, type RoundPlayed } from "@/lib/rules/streak";
import { count } from "@/lib/words";
import { colors } from "@/theme/colors";
import { Lesson } from "./Lesson";

const GAMES = STREAK_GOAL + 1;
/** O jogo que a pessoa "esquece", para ver a folga trabalhar. */
const FORGOTTEN = 3;

/** A sequência, jogo a jogo. No quarto a pessoa esquece e a folga segura. */
export function StreakStep({ last, onNext }: { last?: boolean; onNext: () => void }) {
  const { small } = useColumn();
  const { free } = useRoom();
  const [games, setGames] = useState<RoundPlayed[]>([]);
  const [saved, setSaved] = useState(false);
  const at = games.length;
  const forgetting = at === FORGOTTEN && !saved;
  const done = at === GAMES;
  const streak = streakOf(games);

  // Esquecer acontece sozinho, como na vida: o jogo passa e a folga entra.
  useEffect(() => {
    if (at !== FORGOTTEN) return;
    const timer = setTimeout(() => {
      setSaved(true);
      setGames((g) => [...g, "faltou"]);
      haptics.thud();
    }, 1900);
    return () => clearTimeout(timer);
  }, [at]);

  useEffect(() => {
    if (done) haptics.win();
  }, [done]);

  const [say, mood]: [string, Mood] = done
    ? [`${STREAK_GOAL} jogos com palpite, ${STREAK_BONUS} pontos extras! E a folga volta para você.`, "feliz"]
    : forgetting
      ? ["Opa, passou o 4º jogo e você esqueceu de palpitar!", "surpresa"]
      : at === FORGOTTEN + 1
        ? ["Tudo certo! A folga segurou sua sequência. Ela salva você uma vez.", "pisca"]
        : at === GAMES - 1
          ? ["Só mais um para ganhar o bônus!", "feliz"]
          : at === 0
            ? [`Quem não para também ganha. Palpite em ${STREAK_GOAL} jogos seguidos.`, "olha"]
            : [at === 1 ? "O foguinho acendeu! Ele fica no alto do app." : "Isso! Continue assim.", "feliz"];

  const dots: Dot[] = Array.from({ length: GAMES }, (_, i) => ({
    label: `${i + 1}º`,
    state: i < at ? (games[i] === "palpitou" ? "feito" : "folga") : i === at ? "agora" : "falta",
  }));
  dots.push({ state: done ? "ganhou" : "premio", label: " " });

  return (
    <>
      <Lesson
        say={say}
        mood={mood}
        star={Math.min(236, free - 500)}
        footer={
          done ? (
            <Button label={last ? "Terminar" : "Próximo"} onPress={onNext} />
          ) : (
            <Button
              label={forgetting ? "Esqueceu…" : `Palpitar no ${at + 1}º jogo`}
              icon={forgetting ? undefined : "ball"}
              tone="red"
              disabled={forgetting}
              onPress={() => setGames((g) => [...g, "palpitou"])}
            />
          )
        }
      >
        <View style={styles.card}>
          <View style={styles.head}>
            <View style={styles.fire} accessible accessibilityLabel={`${count(streak.count, "jogo seguido", "jogos seguidos")} com palpite`}>
              <Icon name="fire" size={small ? 36 : 58} color={streak.count > 0 ? colors.hot : "#6b6b72"} />
              <Pop key={streak.count} from={0.6}>
                <Big size={small ? 58 : 96}>{streak.count}</Big>
              </Pop>
              <T size={small ? 14 : 17} weight={600} color={colors.text2} leading={1.25} maxFontSizeMultiplier={1.1}>
                {streak.count === 1 ? "jogo\nseguido" : "jogos\nseguidos"}
              </T>
            </View>
            <View style={[styles.shield, small && styles.shieldSmall]} accessible accessibilityLabel={streak.shield ? "1 folga guardada" : "Folga usada"}>
              <Icon name="shield" size={18} color={streak.shield ? colors.hot : colors.text3} filled={streak.shield} />
              <T size={14} weight={600} color={streak.shield ? colors.white : colors.text3} maxFontSizeMultiplier={1.1}>
                {streak.shield ? "1 folga" : "Usada"}
              </T>
            </View>
          </View>
          <StreakRow steps={dots} size={small ? 32 : 40} />
        </View>
      </Lesson>
      {done && <Confetti count={30} />}
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 30, paddingVertical: 24, paddingHorizontal: 14, gap: 28 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingHorizontal: 8 },
  fire: { flexDirection: "row", alignItems: "center", gap: 10 },
  shield: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.up, borderRadius: 18, height: 36, paddingHorizontal: 13 },
  shieldSmall: { paddingHorizontal: 10 },
});
