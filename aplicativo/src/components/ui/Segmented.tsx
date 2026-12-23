import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { Press } from "./Press";
import { T } from "./Text";

interface Props<K extends string> {
  options: readonly { id: K; label: string }[];
  value: K;
  onChange: (id: K) => void;
  label: string;
}

/** Abas dentro da página. A pastilha desliza até a escolhida. */
export function Segmented<K extends string>({ options, value, onChange, label }: Props<K>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.id === value));
  const item = width > 0 ? (width - 8) / options.length : 0;
  const x = useSharedValue(index);

  useEffect(() => {
    x.set(withSpring(index, { duration: 380, dampingRatio: 0.85 }));
  }, [index, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() * item }] }));
  return (
    <View
      style={styles.box}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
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
            <T size={14} weight={600} color={on ? colors.white : colors.text3} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {option.label}
            </T>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 48, borderRadius: 24, backgroundColor: colors.card, flexDirection: "row", padding: 4 },
  item: { flex: 1, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  thumb: { position: "absolute", left: 4, top: 4, height: 40, borderRadius: 20, backgroundColor: colors.selected },
});
