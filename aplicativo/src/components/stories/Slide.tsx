import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { Room, type StoryRoom } from "./room";

interface Props {
  index: number;
  pos: SharedValue<number>;
  room: StoryRoom;
  color: string;
  /** Passa sozinha: a tela toda vira botão de passar, voltar e parar. */
  timed: boolean;
  onHold: (on: boolean) => void;
  onNext: () => void;
  onBack: () => void;
  children: ReactNode;
}
const GAP = 12;
const nothing = () => {};

/** Uma página de story. Desliza colada no dedo e encolhe um pouco ao sair. */
export function Slide({ index, pos, room, color, timed, onHold, onNext, onBack, children }: Props) {
  const { width, active } = room;
  const style = useAnimatedStyle(() => {
    const far = index - pos.get();
    const near = Math.min(1, Math.abs(far));
    return {
      display: near < 0.999 ? "flex" : "none",
      transform: [{ translateX: far * (width + GAP) }, { scale: 1 - near * 0.05 }],
    };
  });
  const zone = { onPressIn: () => onHold(true), onPressOut: () => onHold(false), onLongPress: nothing, delayLongPress: 240 };
  return (
    <Room value={room}>
      <Animated.View
        style={[styles.page, { backgroundColor: color }, style]}
        pointerEvents={active ? "auto" : "none"}
        aria-hidden={!active}
        accessibilityElementsHidden={!active}
        importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      >
        {timed && active && (
          <View style={styles.zones}>
            <Pressable {...zone} style={styles.back} onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" />
            <Pressable {...zone} style={styles.next} onPress={onNext} accessibilityRole="button" accessibilityLabel="Passar" />
          </View>
        )}
        <View style={styles.content} pointerEvents={timed ? "none" : "auto"}>
          {children}
        </View>
      </Animated.View>
    </Room>
  );
}

const fill = { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 } as const;
const styles = StyleSheet.create({
  page: { ...fill, borderRadius: 36, overflow: "hidden" },
  zones: { ...fill, flexDirection: "row" },
  back: { width: "30%", outlineWidth: 0 },
  next: { flex: 1, outlineWidth: 0 },
  content: { ...fill },
});
