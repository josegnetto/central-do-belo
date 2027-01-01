import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from "react-native-reanimated";
import Svg, { Circle, Line } from "react-native-svg";
import { Ball } from "@/components/brand/Ball";
import { useStory } from "@/components/stories/room";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { T } from "@/components/ui/Text";
import { colors } from "@/theme/colors";

const LINES = ["Bora", "aquecer?"];

/** Capa: a bola cai no meio do campo e o jogo de treino vai começar. */
export function Cover() {
  const { width, height, top, bottom } = useStory();
  const reduced = useReducedMotion();
  const inner = width - 40;
  const max = height * 0.21;
  const words = headlineHeight(LINES, inner, max) + 16 + 52 + 22 + 40;
  const open = height - top - bottom - words;
  const cy = top + open * 0.47;
  const radius = Math.min(width * 0.4, open * 0.46);
  const ball = radius * 0.86;
  const t = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    t.set(withDelay(260, withSpring(1, { duration: 900, dampingRatio: 0.46 })));
  }, [t]);
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: (t.get() - 1) * (cy + ball) }, { rotate: `${(1 - t.get()) * -160}deg` }] }));
  return (
    <>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Line x1={0} x2={width} y1={cy} y2={cy} stroke={colors.redDeep} strokeWidth={7} />
        <Circle cx={width / 2} cy={cy} r={radius} stroke={colors.redDeep} strokeWidth={7} fill={colors.red} />
      </Svg>
      <Animated.View style={[styles.ball, { left: (width - ball) / 2, top: cy - ball / 2 }, drop]}>
        <Ball size={ball} />
      </Animated.View>
      <View style={[styles.words, { bottom }]}>
        <Headline lines={LINES} width={inner} max={max} />
        <T size={19} weight={500} leading={1.36}>
          Em 1 minuto você aprende a palpitar e a ganhar pontos.
        </T>
        <View style={styles.hint}>
          <T size={width < 350 ? 13 : 14} weight={600} maxFontSizeMultiplier={1.1}>
            Toque para passar. Segure para parar.
          </T>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  ball: { position: "absolute" },
  words: { position: "absolute", left: 20, right: 20, gap: 16 },
  hint: { alignSelf: "flex-start", backgroundColor: colors.redDeep, borderRadius: 20, minHeight: 40, paddingHorizontal: 15, justifyContent: "center", marginTop: 6 },
});
