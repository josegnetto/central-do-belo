import type { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import { Glass } from "@/components/ui/Glass";
import { dockBottom, FLOAT } from "@/components/ui/Island";

const WEB = Platform.OS === "web";

interface Props {
  /** A placa de cada página, ou nada. */
  keys: readonly (string | null)[];
  docks: Record<string, ReactNode>;
  at: number;
  settled: number;
  pos: SharedValue<number>;
  shake: SharedValue<number>;
  sizes: Record<string, number>;
  onSize: (key: string, height: number) => void;
  /** Botão de passar, para quem anda na mão. */
  next?: { label: string; onPress: () => void; disabled: boolean };
}

/**
 * A placa de vidro do pé. É uma só: entre uma página e outra ela muda de altura
 * junto com o dedo, e o que está dentro se dissolve no que vem depois.
 */
export function StoryDock({ keys, docks, at, settled, pos, shake, sizes, onSize, next }: Props) {
  const insets = useSafeAreaInsets();
  const bottom = dockBottom(insets.bottom);
  const tall = keys.map((key) => (key ? (sizes[key] ?? 0) : 0));
  const style = useAnimatedStyle(() => {
    const p = Math.min(tall.length - 1, Math.max(0, pos.get()));
    const i = Math.floor(p);
    const part = p - i;
    const a = tall[i];
    const b = tall[Math.min(tall.length - 1, i + 1)];
    const shown = a && b ? 1 : a ? 1 - part : b ? part : 0;
    const height = a && b ? a + (b - a) * part : a || b;
    return {
      height,
      transform: [{ translateY: (1 - Math.min(1, shown * 1.25)) * (height + bottom + 30) }, { translateX: shake.get() * 7 }],
    };
  });
  const near = keys.filter((key, i): key is string => key !== null && (Math.abs(i - at) < 1 || Math.abs(i - settled) <= 1));
  return (
    <Animated.View style={[styles.place, { bottom }, style]} pointerEvents="box-none">
      <Glass radius={34} style={styles.glass}>
        <View style={styles.clip}>
          {[...new Set(near)].map((key) => (
            <Layer key={key} first={keys.indexOf(key)} last={keys.lastIndexOf(key)} pos={pos} active={keys[at] === key} onHeight={(height) => onSize(key, height)}>
              {docks[key]}
              {next && keys[at] === key && <Button label={next.label} onPress={next.onPress} disabled={next.disabled} />}
            </Layer>
          ))}
        </View>
      </Glass>
    </Animated.View>
  );
}

function Layer({ first, last, pos, active, onHeight, children }: { first: number; last: number; pos: SharedValue<number>; active: boolean; onHeight: (height: number) => void; children: ReactNode }) {
  const style = useAnimatedStyle(() => {
    const p = pos.get();
    const far = p < first ? first - p : p > last ? p - last : 0;
    const opacity = Math.max(0, 1 - far * 2.2);
    const style = { opacity, transform: [{ translateX: (p < first ? 1 : -1) * Math.min(1, far) * 26 }] };
    // No navegador, a placa apagada também precisa sair do teclado e do caminho do toque.
    return WEB ? { ...style, visibility: opacity > 0 ? "visible" : "hidden" } : style;
  });
  return (
    <Animated.View
      style={[styles.layer, active && styles.front, style]}
      pointerEvents={active ? "box-none" : "none"}
      aria-hidden={!active}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      onLayout={(e) => {
        const { height } = e.nativeEvent.layout;
        if (height > 0) onHeight(height);
      }}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", left: FLOAT, right: FLOAT },
  glass: { flex: 1 },
  clip: { flex: 1, borderRadius: 34, overflow: "hidden" },
  front: { zIndex: 1 },
  layer: { position: "absolute", left: 0, right: 0, bottom: 0, padding: 12, gap: 12 },
});
