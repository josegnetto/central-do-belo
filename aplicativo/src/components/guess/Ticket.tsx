import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from "react-native-reanimated";
import { Star } from "@/components/brand/Star";
import { Shirt } from "@/components/brand/Shirt";
import { MiniPitch } from "@/components/lineup/Pitch";
import { Icon } from "@/components/ui/Icon";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { haptics } from "@/lib/haptics";
import { countPicks, type Lineup } from "@/lib/rules/lineup";
import type { Guess } from "@/lib/rules/points";
import { scorerName } from "@/lib/scoreParts";
import { colors } from "@/theme/colors";

interface Props {
  guess: Guess;
  lineup: Lineup | null;
  rival: string;
  stamp?: boolean;
  /** Altura que ele pode ocupar. Sem isso, usa o tamanho cheio. */
  room?: number;
}

/** Tudo que não é o número, no tamanho cheio e no apertado. */
const FRAME = 206;
const FRAME_TIGHT = 164;

/** Bilhete com o palpite, que leva um carimbo de lacrado. */
export function Ticket({ guess, lineup, rival, stamp = true, room = 1000 }: Props) {
  const { inner } = useColumn();
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced ? 1 : 0);
  const shake = useSharedValue(0);
  useEffect(() => {
    if (!stamp || reduced) return;
    t.set(withDelay(450, withTiming(1, { duration: 210, easing: Easing.in(Easing.quad) })));
    shake.set(withDelay(650, withSequence(withTiming(1, { duration: 50 }), withTiming(-0.6, { duration: 60 }), withTiming(0, { duration: 90 }))));
    const timer = setTimeout(haptics.thud, 650);
    return () => clearTimeout(timer);
  }, [reduced, shake, stamp, t]);
  const stampStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.get() * 1.6),
    transform: [{ rotate: "-11deg" }, { scale: 2.6 - 1.6 * t.get() }],
  }));
  const ticketStyle = useAnimatedStyle(() => ({ transform: [{ translateY: shake.get() * 5 }, { rotate: `${shake.get() * 0.8}deg` }] }));
  const tight = room < FRAME + 80;
  const size = Math.min(150, inner * 0.42, (room - (tight ? FRAME_TIGHT : FRAME)) / 0.72);
  const picks = countPicks(lineup);

  return (
    <Animated.View style={[styles.ticket, ticketStyle]}>
      <View style={[styles.top, tight && styles.topTight]}>
        <T size={16} weight={600} color={colors.ink2} align="center">
          {`Belo × ${rival}, hoje`}
        </T>
        <View style={styles.score} accessible accessibilityLabel={`Seu palpite: Belo ${guess.belo}, ${rival} ${guess.rival}`}>
          <Big size={size} color={colors.red}>
            {guess.belo}
          </Big>
          <Icon name="close" size={size * 0.24} color={colors.ink} stroke={3.4} />
          <Big size={size} color={colors.ink}>
            {guess.rival}
          </Big>
        </View>
        {stamp && (
          <Animated.View style={[styles.stamp, stampStyle]}>
            <Star size={20} />
            <Big size={34} color={colors.red}>
              Lacrado
            </Big>
          </Animated.View>
        )}
      </View>
      <View style={styles.cut}>
        <View style={[styles.notch, { left: -12 }]} />
        <View style={styles.dashes} />
        <View style={[styles.notch, { right: -12 }]} />
      </View>
      <View style={[styles.bottom, tight && styles.bottomTight]}>
        <View style={styles.item}>
          {guess.first === "ninguem" ? (
            <View style={styles.none}>
              <Icon name="minus" size={20} color={colors.ink} />
            </View>
          ) : (
            <Shirt width={44} label={guess.first} />
          )}
          <View style={styles.itemText}>
            <T size={13} color={colors.ink2}>
              Primeiro gol
            </T>
            <T size={15} weight={700} color={colors.ink} numberOfLines={1}>
              {guess.first === "ninguem" ? "Ninguém" : scorerName(guess.first)}
            </T>
          </View>
        </View>
        <View style={styles.item}>
          <MiniPitch lineup={lineup} size={44} />
          <View style={styles.itemText}>
            <T size={13} color={colors.ink2}>
              Seu time
            </T>
            <T size={15} weight={700} color={colors.ink} numberOfLines={1}>
              {picks === 11 ? lineup!.formation : `${picks} de 11`}
            </T>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ticket: { backgroundColor: colors.light, borderRadius: 34 },
  top: { paddingTop: 22, paddingBottom: 34, gap: 24, alignItems: "center", zIndex: 1 },
  topTight: { paddingTop: 16, paddingBottom: 26, gap: 14 },
  score: { flexDirection: "row", alignItems: "center", gap: 20 },
  stamp: { position: "absolute", bottom: -22, right: 16, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 4, borderColor: colors.red, borderRadius: 16, backgroundColor: colors.light, paddingHorizontal: 13, paddingVertical: 10 },
  cut: { height: 24, justifyContent: "center" },
  dashes: { marginHorizontal: 22, borderTopWidth: 2, borderStyle: "dashed", borderColor: "#b9b9c0" },
  notch: { position: "absolute", width: 24, height: 24, borderRadius: 12, backgroundColor: colors.bg },
  bottom: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  bottomTight: { paddingTop: 6, paddingBottom: 14 },
  item: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  itemText: { flex: 1, gap: 1 },
  none: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.lightDeep, alignItems: "center", justifyContent: "center" },
});
