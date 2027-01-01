import { useEffect } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hideToast, toast } from "@/state/toast";
import { colors } from "@/theme/colors";
import { scene } from "@/state/scene";
import { Glass, GlassTarget } from "./Glass";
import { Icon } from "./Icon";
import { Press } from "./Press";
import { T } from "./Text";
import { useStore } from "@/state/createStore";

/** Avisos no alto da tela, como o "Gol do Belo!". Somem sozinhos. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const message = useStore(toast, (s) => s.message);
  const key = useStore(toast, (s) => s.key);
  const target = useStore(scene, (s) => s.target);
  const y = useSharedValue(-160);

  useEffect(() => {
    if (!message) return;
    AccessibilityInfo.announceForAccessibility([message.title, message.text].filter(Boolean).join(". "));
    y.set(-160);
    y.set(withSpring(0, { duration: 460, dampingRatio: 0.72 }));
    const out = setTimeout(() => y.set(withTiming(-200, { duration: 260 })), message.text ? 4200 : 2600);
    const clear = setTimeout(hideToast, message.text ? 4500 : 2900);
    return () => {
      clearTimeout(out);
      clearTimeout(clear);
    };
  }, [key, message, y]);

  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  if (!message) return null;
  return (
    <GlassTarget value={target}>
      <Animated.View pointerEvents="box-none" style={[styles.host, { top: insets.top + 10 }, animated]}>
        <Press feel="none" onPress={hideToast} accessibilityLabel={`${message.title}. ${message.text ?? ""}`}>
          <Glass radius={30} style={styles.toast}>
            {message.icon && (
              <View style={[styles.icon, { backgroundColor: message.red ? colors.red : colors.glassUp }]}>
                <Icon name={message.icon} size={message.icon === "ball" ? 18 : 20} />
              </View>
            )}
            <View style={styles.text}>
              <T size={15} weight={600}>
                {message.title}
              </T>
              {message.text && (
                <T size={13.5} color={colors.text2} leading={1.35}>
                  {message.text}
                </T>
              )}
            </View>
          </Glass>
        </Press>
      </Animated.View>
    </GlassTarget>
  );
}

const styles = StyleSheet.create({
  host: { position: "absolute", left: 10, right: 10 },
  toast: { flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 11, paddingRight: 18, paddingVertical: 11, minHeight: 60 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 2 },
});
