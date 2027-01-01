import { useEffect, useState, type ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { colors, MAX_WIDTH } from "@/theme/colors";
import { RoundButton } from "./Button";
import { Glass, GlassTarget } from "./Glass";
import { T } from "./Text";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

const OUT = 240;
const CORNERS = { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 };

/** Folha de vidro que sobe de baixo. Fecha puxando, no X, tocando fora ou no botão voltar do Android. */
export function Sheet({ open, onClose, title, children, footer }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(open);
  const [tall, setTall] = useState(height * 0.6);
  const t = useSharedValue(0);
  const start = useSharedValue(1);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    t.set(open ? withSpring(1, { duration: 480, dampingRatio: 0.92 }) : withTiming(0, { duration: OUT, easing: Easing.in(Easing.quad) }));
    if (open) return;
    const timer = setTimeout(() => setMounted(false), OUT);
    return () => clearTimeout(timer);
  }, [open, mounted, t]);

  const pull = usePanGesture({
    activeOffsetY: [-6, 6],
    onActivate: () => start.set(t.get()),
    onUpdate: (event) => {
      const down = event.translationY;
      // Para cima ela quase não sai do lugar.
      t.set(start.get() - (down > 0 ? down : down * 0.08) / tall);
    },
    onDeactivate: (event) => {
      if (event.translationY > tall * 0.28 || event.velocityY > 700) scheduleOnRN(onClose);
      else t.set(withSpring(1, { duration: 380, dampingRatio: 0.85 }));
    },
  });

  const backdrop = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, t.get())) }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.get()) * tall }] }));

  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <GestureHandlerRootView style={styles.host}>
        <GlassTarget value={null}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}>
            <Pressable style={styles.fill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" />
          </Animated.View>
          <Animated.View style={[styles.place, { maxHeight: height * 0.9 }, panel]} onLayout={(e) => setTall(Math.max(1, e.nativeEvent.layout.height))}>
            <Glass tone="thick" radius={34} corners={CORNERS} style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 18) }]}>
              <GestureDetector gesture={pull} touchAction="none">
                <View collapsable={false} style={styles.top}>
                  <View style={styles.grip} />
                  <View style={styles.head}>
                    <T size={22} weight={700} accessibilityRole="header" style={styles.title}>
                      {title}
                    </T>
                    <RoundButton icon="close" label="Fechar" size={36} iconSize={18} bg={colors.glassUp} onPress={onClose} />
                  </View>
                </View>
              </GestureDetector>
              <ScrollView style={styles.scroll} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
                {children}
              </ScrollView>
              {footer && <View style={styles.footer}>{footer}</View>}
              {/* A mola passa um pouco do ponto: a folha continua para baixo da tela. */}
              <View style={styles.tail} pointerEvents="none" />
            </Glass>
          </Animated.View>
        </GlassTarget>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1, justifyContent: "flex-end", alignItems: "center", overflow: "hidden" },
  fill: { flex: 1 },
  backdrop: { backgroundColor: "rgba(0,0,0,0.5)" },
  place: { width: "100%", maxWidth: MAX_WIDTH, flexShrink: 1 },
  panel: { flexShrink: 1 },
  top: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, gap: 10 },
  grip: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.28)" },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  title: { flex: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { paddingHorizontal: 20, paddingBottom: 8, gap: 16 },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
  tail: { position: "absolute", left: 1, right: 1, top: "100%", height: 40, backgroundColor: "#1f1f23" },
});
