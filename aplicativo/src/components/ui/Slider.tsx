import { useState } from "react";
import { Platform, StyleSheet, View, type GestureResponderEvent, type ViewProps } from "react-native";
import { haptics } from "@/lib/haptics";
import { colors } from "@/theme/colors";

interface Props {
  /** Nulo enquanto a pessoa não mexeu. */
  value: number | null;
  onChange: (value: number) => void;
  max?: number;
  label: string;
}
const THUMB = 22;

/** Régua de arrastar, de 0 a `max`. Também responde a toque, teclado e leitor de tela. */
export function Slider({ value, onChange, max = 10, label }: Props) {
  const [width, setWidth] = useState(0);
  const room = Math.max(1, width - THUMB);
  const shown = value ?? max / 2;
  const x = (shown / max) * room;

  const pick = (next: number) => {
    const clean = Math.max(0, Math.min(max, next));
    if (clean === value) return;
    haptics.tick();
    onChange(clean);
  };
  const move = (event: GestureResponderEvent) => pick(Math.round(((event.nativeEvent.locationX - THUMB / 2) / room) * max));
  const arrows: ViewProps["onKeyDown"] = (event) => {
    const { key } = event.nativeEvent;
    const step = key === "ArrowRight" || key === "ArrowUp" ? 1 : key === "ArrowLeft" || key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    pick(shown + step);
  };

  return (
    <View
      tabIndex={0}
      onKeyDown={arrows}
      style={[styles.touch, Platform.OS === "web" && (styles.web as object)]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={move}
      onResponderMove={move}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={value === null ? { min: 0, max, text: "sem nota" } : { min: 0, max, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => pick(shown + (event.nativeEvent.actionName === "increment" ? 1 : -1))}
    >
      <View style={styles.track} pointerEvents="none">
        {value !== null && <View style={[styles.fill, { width: x + THUMB / 2 }]} />}
      </View>
      <View style={[styles.thumb, { left: x, backgroundColor: value === null ? "#7b7b83" : colors.hot }]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 40, justifyContent: "center" },
  // `touchAction` só existe no navegador.
  web: { touchAction: "pan-y", cursor: "pointer", outlineOffset: 2 } as object,
  track: { height: 8, borderRadius: 4, backgroundColor: colors.track, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.hot },
  thumb: { position: "absolute", top: (40 - THUMB) / 2, width: THUMB, height: THUMB, borderRadius: THUMB / 2 },
});
