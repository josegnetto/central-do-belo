import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Target } from "@/components/guide/Target";
import { useStore } from "@/state/createStore";
import { scene } from "@/state/scene";
import { colors, TAB_BAR_HEIGHT } from "@/theme/colors";
import { Glass, GlassTarget } from "./Glass";
import { Icon, type IconName } from "./Icon";
import { Press } from "./Press";
import { tabBarBottom } from "./Screen";
import { T } from "./Text";

const TABS: Record<string, { label: string; icon: IconName; fill?: boolean }> = {
  inicio: { label: "Início", icon: "home", fill: true },
  jogos: { label: "Jogos", icon: "cal" },
  mercado: { label: "Mercado", icon: "swap" },
  torcida: { label: "Torcida", icon: "cup", fill: true },
  perfil: { label: "Perfil", icon: "user", fill: true },
};
const EDGE = 5;

/** Barra de baixo, de vidro e solta da borda: a página passa por trás dela. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const target = useStore(scene, (s) => s.target);
  const [width, setWidth] = useState(0);
  const item = width > 0 ? (width - EDGE * 2) / state.routes.length : 0;
  return (
    <GlassTarget value={target}>
      <Target id="abas" style={[styles.place, { bottom: tabBarBottom(insets.bottom) }]}>
        <Glass radius={TAB_BAR_HEIGHT / 2} style={styles.bar} accessibilityRole="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {item > 0 && <Drop index={state.index} item={item} />}
          {state.routes.map((route, index) => {
            const tab = TABS[route.name];
            if (!tab) return null;
            const on = state.index === index;
            return (
              <Press
                key={route.key}
                feel="tick"
                sink={0.92}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                  if (!on && !event.defaultPrevented) navigateToTab(route.key);
                }}
                style={styles.item}
              >
                <Icon name={tab.icon} size={23} color={on ? colors.hot : colors.white} filled={on && tab.fill} />
                <T size={11} weight={600} numberOfLines={1} maxFontSizeMultiplier={1.1}>
                  {tab.label}
                </T>
              </Press>
            );
          })}
        </Glass>
      </Target>
    </GlassTarget>
  );
}

/** A gota que marca a aba: escorrega até a nova e estica no caminho. */
function Drop({ index, item }: { index: number; item: number }) {
  const reduced = useReducedMotion();
  const from = useRef(index);
  const start = useSharedValue(index);
  const end = useSharedValue(index);
  const t = useSharedValue(1);

  useEffect(() => {
    if (from.current === index) return;
    start.set(from.current);
    end.set(index);
    from.current = index;
    t.set(reduced ? 1 : 0);
    t.set(withTiming(1, { duration: 420, easing: Easing.inOut(Easing.cubic) }));
  }, [index, reduced, start, end, t]);

  const style = useAnimatedStyle(() => {
    const far = Math.abs(end.get() - start.get());
    const stretch = Math.sin(Math.PI * t.get()) * Math.min(1, far);
    return {
      transform: [
        { translateX: (start.get() + (end.get() - start.get()) * t.get()) * item },
        { scaleX: 1 + stretch * 0.24 },
        { scaleY: 1 - stretch * 0.1 },
      ],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.drop, { width: item }, style]} />;
}

const styles = StyleSheet.create({
  place: { position: "absolute", left: 16, right: 16 },
  bar: { height: TAB_BAR_HEIGHT, flexDirection: "row", alignItems: "center", paddingHorizontal: EDGE },
  item: { flex: 1, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", gap: 3 },
  drop: { position: "absolute", left: EDGE, top: EDGE, height: TAB_BAR_HEIGHT - EDGE * 2, borderRadius: 28, backgroundColor: colors.glassUp, boxShadow: "inset 0px 1px 0px rgba(255,255,255,0.18)" },
});
