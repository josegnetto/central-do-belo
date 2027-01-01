import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { TabBar } from "@/components/ui/TabBar";
import { app } from "@/state/app";
import { colors } from "@/theme/colors";
import { useStore } from "@/state/createStore";

/** Primeira aba, mesmo quando o app abre em outra. */
export const unstable_settings = { anchor: "inicio" };

export default function TabsLayout() {
  const outside = useStore(app, (s) => s.fan === "fora");
  if (outside) return <Redirect href="/boas-vindas" />;
  return (
    <Tabs
      backBehavior="initialRoute"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, animation: "shift", sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="inicio" />
      <Tabs.Screen name="jogos" />
      <Tabs.Screen name="mercado" />
      <Tabs.Screen name="torcida" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
