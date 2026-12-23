import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { Press } from "./Press";
import { T } from "./Text";

/** Linha com chave de ligar e desligar. A linha inteira responde ao toque. */
export function ToggleRow({ label, detail, value, onChange }: { label: string; detail?: string; value: boolean; onChange: () => void }) {
  const t = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(value ? 1 : 0, { duration: 200 }));
  }, [t, value]);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.get(), [0, 1], ["#55555c", "#ee3d32"]) }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: t.get() * 22 }] }));
  return (
    <Press feel="tick" sink={0.99} onPress={onChange} accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={detail ? `${label}. ${detail}` : label} style={styles.row}>
      <View style={styles.text}>
        <T size={16} weight={500}>
          {label}
        </T>
        {detail && (
          <T size={13.5} color={colors.text3} leading={1.3}>
            {detail}
          </T>
        )}
      </View>
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.thumb, thumb]} />
      </Animated.View>
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 60 },
  text: { flex: 1, gap: 1 },
  track: { width: 54, height: 32, borderRadius: 16, padding: 3 },
  thumb: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.white },
});
