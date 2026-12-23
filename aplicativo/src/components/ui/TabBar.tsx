import type { BottomTabBarProps } from "expo-router/js-tabs";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Target } from "@/components/guide/Target";
import { colors, TAB_BAR_HEIGHT } from "@/theme/colors";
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

/** Barra de baixo, solta da borda. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottom = tabBarBottom(insets.bottom);
  return (
    <>
      <View pointerEvents="none" style={[styles.strip, { height: bottom + TAB_BAR_HEIGHT / 2 }]} />
      <Target id="abas" style={[styles.place, { bottom }]}>
        <View style={styles.bar} accessibilityRole="tablist">
          {state.routes.map((route, index) => {
            const tab = TABS[route.name];
            if (!tab) return null;
            const on = state.index === index;
            return (
              <Press
                key={route.key}
                feel="tick"
                sink={0.94}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                  if (!on && !event.defaultPrevented) navigateToTab(route.key);
                }}
                style={[styles.item, on && styles.itemOn]}
              >
                <Icon name={tab.icon} size={23} color={on ? colors.hot : colors.text2} filled={on && tab.fill} />
                <T size={11} weight={600} color={on ? colors.white : colors.text2} numberOfLines={1} maxFontSizeMultiplier={1.1}>
                  {tab.label}
                </T>
              </Press>
            );
          })}
        </View>
      </Target>
    </>
  );
}

const styles = StyleSheet.create({
  strip: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.bg },
  place: { position: "absolute", left: 16, right: 16 },
  bar: {
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    backgroundColor: "#242428",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  item: { flex: 1, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", gap: 3 },
  itemOn: { backgroundColor: "rgba(255,255,255,0.12)" },
});
