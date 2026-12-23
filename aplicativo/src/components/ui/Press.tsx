import { useState } from "react";
import { Platform, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { haptics } from "@/lib/haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, "style"> {
  style?: StyleProp<ViewStyle>;
  /** Quanto encolhe ao apertar. */
  sink?: number;
  feel?: "tap" | "tick" | "none";
}

/**
 * Tudo que se toca no app: encolhe um pouco, vibra e, no teclado, mostra um
 * contorno. Alvo de toque de pelo menos 44 pontos fica por conta de quem usa.
 */
export function Press({ style, sink = 0.96, feel = "tap", onPress, onPressIn, onPressOut, disabled, accessibilityState, ...rest }: Props) {
  const scale = useSharedValue(1);
  const [focused, setFocused] = useState(false);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      {...rest}
      {...(Platform.OS === "web" ? ariaOf(rest.accessibilityRole, accessibilityState) : { accessibilityState })}
      onPress={(event) => {
        if (feel !== "none") haptics[feel]();
        onPress?.(event);
      }}
      onPressIn={(event) => {
        scale.set(withSpring(sink, { duration: 160, dampingRatio: 1 }));
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.set(withSpring(1, { duration: 320, dampingRatio: 0.6 }));
        onPressOut?.(event);
      }}
      onFocus={() => setFocused(isKeyboardFocus())}
      onBlur={() => setFocused(false)}
      style={[style, focused && styles.focus, animated]}
    />
  );
}

/** O navegador não entende accessibilityState: cada papel tem o seu atributo. */
function ariaOf(role: PressableProps["accessibilityRole"], state: PressableProps["accessibilityState"]): object {
  if (!state) return {};
  const { selected, checked, expanded } = state;
  const picked = role === "tab" || role === "menuitem" ? { "aria-selected": selected } : { "aria-pressed": selected };
  return { ...(selected !== undefined && picked), ...(checked !== undefined && { "aria-checked": checked }), ...(expanded !== undefined && { "aria-expanded": expanded }) };
}

/** No navegador, o contorno só aparece para quem anda com a tecla Tab. */
function isKeyboardFocus(): boolean {
  if (Platform.OS !== "web") return false;
  try {
    return document.activeElement?.matches(":focus-visible") ?? false;
  } catch {
    return false;
  }
}

const styles = StyleSheet.create({
  focus: { outlineStyle: "solid", outlineWidth: 2, outlineColor: "#ffffff", outlineOffset: 3 },
});
