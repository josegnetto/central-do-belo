import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { Flame } from "@/components/brand/Flame";
import { StreakRow, type StreakStep } from "@/components/guide/StreakRow";
import { useSpot, useStory } from "@/components/stories/room";
import { Confetti } from "@/components/ui/Confetti";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Icon } from "@/components/ui/Icon";
import { Pop, Reveal } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { haptics } from "@/lib/haptics";
import { STREAK_BONUS, STREAK_GOAL } from "@/lib/rules/streak";
import { colors } from "@/theme/colors";

const LAST = STREAK_GOAL + 1;
/** O jogo que a pessoa "esquece", para ver a folga trabalhar. */
const FORGOTTEN = 4;

interface Poster {
  game: number;
  /** Jogos seguidos depois deste: é o número dentro da chama. */
  count: number;
  color: string;
  ink: string;
  flame: string;
  text: string;
}
/** Um jogo por página. A chama cresce de uma para a outra. */
export const STREAK_POSTERS: Poster[] = [
  { game: 1, count: 1, color: colors.red, ink: colors.white, flame: colors.white, text: "Você palpitou e o foguinho acendeu." },
  { game: 2, count: 2, color: "#0b0b0d", ink: colors.white, flame: colors.red, text: "Palpitou de novo. Já são 2 seguidos." },
  { game: 3, count: 3, color: colors.redDeep, ink: colors.white, flame: colors.white, text: "Mais um. Já são 3 seguidos." },
  { game: 4, count: 3, color: "#0b0b0d", ink: colors.white, flame: colors.red, text: "Você esqueceu de palpitar." },
  { game: 5, count: 4, color: colors.red, ink: colors.white, flame: colors.white, text: "Palpitou. Falta só mais um!" },
  { game: 6, count: 5, color: colors.light, ink: colors.ink, flame: colors.red, text: "5 jogos com palpite, 5 pontos extras." },
];
export const STREAK_BEATS: Record<number, readonly number[]> = { 1: [3400], 2: [1900], 3: [1900], 4: [2000, 3600], 5: [2000], 6: [5000] };

export function StreakPage({ poster }: { poster: Poster }) {
  const { width, height, top, bottom, beat, active } = useStory();
  const { game, count, ink, flame } = poster;
  const forgot = game === FORGOTTEN && beat === 0;
  const saved = game === FORGOTTEN && beat > 0;
  const won = game === LAST;
  const inner = width - 40;
  const lines = saved ? ["Folga!"] : [`${game}º jogo`];
  const max = height * 0.15;
  const words = headlineHeight(lines, inner, max);
  const open = height - top - words - 16 - 56 - bottom - 20;
  const full = Math.min(width * 0.9, open / 1.2);
  const size = full * (0.65 + count * 0.07);

  useEffect(() => {
    if (!active) return;
    if (won) haptics.win();
    else haptics.thud();
  }, [active, won, saved]);

  return (
    <>
      <View style={[styles.head, { paddingTop: top }]}>
        <Reveal key={String(saved)} y={10} style={styles.words}>
          <Headline lines={lines} width={inner} max={max} color={ink} />
          <T size={19} weight={600} color={ink} leading={1.34} style={styles.text} maxFontSizeMultiplier={1.1}>
            {saved ? "Ela entra no lugar e segura a sua sequência uma vez." : poster.text}
          </T>
        </Reveal>
      </View>
      <View style={[styles.stage, { bottom: bottom + 10 }]}>
        <Alive on={active && !forgot} size={size}>
          <Flame size={size} color={forgot ? "#2c2c31" : flame} ink={forgot ? "#77777f" : poster.color === colors.light ? colors.white : poster.color}>
            {forgot ? "?" : String(count)}
          </Flame>
        </Alive>
        {saved && (
          <Pop from={0.2} style={[styles.shield, { marginLeft: size * 0.2, bottom: -4 }]}>
            <Icon name="shield" size={40} color={colors.red} filled />
          </Pop>
        )}
        {won && active && (
          <Pop delay={380} from={0.2} style={[styles.bonus, { marginLeft: Math.min(size * 0.26, width / 2 - 96 - 12) }]}>
            <Big size={54}>{`+${STREAK_BONUS}`}</Big>
          </Pop>
        )}
      </View>
      {won && active && <Confetti count={34} />}
    </>
  );
}

/** Balanço leve da chama, preso no pé. */
function Alive({ on, size, children }: { on: boolean; size: number; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!on || reduced) return;
    const ease = Easing.inOut(Easing.sin);
    t.set(withRepeat(withSequence(withTiming(1, { duration: 520, easing: ease }), withTiming(-1, { duration: 620, easing: ease }), withTiming(0, { duration: 420, easing: ease })), -1));
    return () => cancelAnimation(t);
  }, [on, reduced, t]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: size * 0.6 }, { rotate: `${t.get() * 2.2}deg` }, { scaleY: 1 + Math.abs(t.get()) * 0.03 }, { translateY: -size * 0.6 }],
  }));
  return <Animated.View style={[styles.alive, style]}>{children}</Animated.View>;
}

/** Placa do pé das seis páginas: a linha dos jogos vai acendendo. */
export function StreakDock({ first }: { first: number }) {
  const { at, beat } = useSpot();
  const index = Math.max(0, Math.min(LAST - 1, at - first));
  const game = index + 1;
  const reached = at >= first;
  const saved = game > FORGOTTEN || (game === FORGOTTEN && beat > 0);
  const won = game === LAST;
  const steps: StreakStep[] = Array.from({ length: LAST }, (_, i) => {
    const n = i + 1;
    if (n === FORGOTTEN) return { label: `${n}º`, state: saved ? "folga" : n === game ? "agora" : "falta" };
    return { label: `${n}º`, state: reached && n <= game ? "feito" : "falta" };
  });
  steps.push({ state: won ? "ganhou" : "premio", label: " " });
  const text = won
    ? "E a folga volta para você."
    : game === FORGOTTEN
      ? saved
        ? "Tudo certo, o foguinho continua aceso."
        : "E agora, perde tudo?"
      : game === 1
        ? `Palpite em ${STREAK_GOAL} jogos seguidos e ganhe ${STREAK_BONUS} pontos extras.`
        : `${game > FORGOTTEN ? "Falta 1 jogo" : `Faltam ${STREAK_GOAL - game} jogos`} para o bônus.`;
  return (
    <View style={styles.dock}>
      <View style={styles.dockText}>
        <Reveal key={text} y={5}>
          <T size={16} weight={600} align="center" leading={1.32} maxFontSizeMultiplier={1.1}>
            {text}
          </T>
        </Reveal>
      </View>
      <StreakRow steps={steps} size={34} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20 },
  words: { gap: 14 },
  text: { maxWidth: 320 },
  stage: { position: "absolute", left: 0, right: 0, alignItems: "center", justifyContent: "flex-end" },
  alive: { alignItems: "center" },
  shield: { position: "absolute", left: "50%", width: 84, height: 84, borderRadius: 42, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  bonus: { position: "absolute", left: "50%", top: 0, width: 96, height: 96, borderRadius: 48, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" },
  dock: { gap: 14, paddingTop: 4 },
  dockText: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
});
