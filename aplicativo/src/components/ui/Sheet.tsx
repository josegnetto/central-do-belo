import { useEffect, useState, type ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, MAX_WIDTH } from "@/theme/colors";
import { RoundButton } from "./Button";
import { T } from "./Text";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

const OUT = 220;

/** Folha que sobe de baixo. Fecha no X, tocando fora ou no botão voltar do Android. */
export function Sheet({ open, onClose, title, children, footer }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(open);
  const t = useSharedValue(0);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    t.set(withTiming(open ? 1 : 0, { duration: open ? 340 : OUT, easing: Easing.out(Easing.cubic) }));
    if (open) return;
    const timer = setTimeout(() => setMounted(false), OUT);
    return () => clearTimeout(timer);
  }, [open, mounted, t]);

  const backdrop = useAnimatedStyle(() => ({ opacity: t.get() }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.get()) * height * 0.9 }] }));

  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.host}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}>
          <Pressable style={styles.fill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" />
        </Animated.View>
        <Animated.View style={[styles.panel, { maxHeight: height * 0.9, paddingBottom: Math.max(insets.bottom, 18) }, panel]}>
          <View style={styles.head}>
            <T size={22} weight={700} accessibilityRole="header" style={styles.title}>
              {title}
            </T>
            <RoundButton icon="close" label="Fechar" size={36} iconSize={18} onPress={onClose} />
          </View>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  fill: { flex: 1 },
  backdrop: { backgroundColor: "rgba(0,0,0,0.72)" },
  panel: { width: "100%", maxWidth: MAX_WIDTH, backgroundColor: colors.card, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  title: { flex: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { paddingHorizontal: 20, paddingBottom: 8, gap: 16 },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
});
