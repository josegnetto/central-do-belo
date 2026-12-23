import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { Glass } from "./Glass";
import { Press } from "./Press";
import { T } from "./Text";

interface Props<K extends string> {
  options: readonly { id: K; label: string }[];
  value: K;
  onChange: (id: K) => void;
  label: string;
  /** Posição das páginas debaixo, para a pastilha andar junto com o dedo. */
  pos?: SharedValue<number>;
}
export const SEGMENTED_HEIGHT = 50;
const EDGE = 4;

/** Abas dentro da página. A pastilha desliza até a escolhida. */
export function Segmented<K extends string>({ options, value, onChange, label, pos }: Props<K>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.id === value));
  const item = width > 0 ? (width - EDGE * 2) / options.length : 0;
  const own = useSharedValue(index);
  const x = pos ?? own;
  const last = options.length - 1;

  useEffect(() => {
    if (!pos) own.set(withSpring(index, { duration: 380, dampingRatio: 0.85 }));
  }, [index, own, pos]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: Math.min(last, Math.max(0, x.get())) * item }] }));
  return (
    <Glass radius={SEGMENTED_HEIGHT / 2} style={styles.box} accessibilityRole="tablist" accessibilityLabel={label} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {item > 0 && <Animated.View style={[styles.thumb, { width: item }, thumb]} />}
      {options.map((option) => {
        const on = option.id === value;
        return (
          <Press
            key={option.id}
            feel="tick"
            sink={0.98}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(option.id)}
            style={styles.item}
          >
            <T size={14} weight={600} color={on ? colors.white : colors.text2} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {option.label}
            </T>
          </Press>
        );
      })}
    </Glass>
  );
}

const styles = StyleSheet.create({
  box: { height: SEGMENTED_HEIGHT, flexDirection: "row", padding: EDGE },
  item: { flex: 1, height: SEGMENTED_HEIGHT - EDGE * 2, borderRadius: 21, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  thumb: { position: "absolute", left: EDGE, top: EDGE, height: SEGMENTED_HEIGHT - EDGE * 2, borderRadius: 21, backgroundColor: colors.glassUp, boxShadow: "inset 0px 1px 0px rgba(255,255,255,0.18)" },
});
