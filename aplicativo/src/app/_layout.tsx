import { useFonts } from "expo-font";
import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { InfoHost } from "@/components/guide/InfoHost";
import { TourHost } from "@/components/guide/TourHost";
import { Opening } from "@/components/ui/Opening";
import { ToastHost } from "@/components/ui/ToastHost";
import { hydrate } from "@/state/app";
import { useLiveEngine } from "@/state/live";
import { colors, MAX_WIDTH } from "@/theme/colors";

SplashScreen.preventAutoHideAsync().catch(() => {});

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, primary: colors.hot } };

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "BebasNeue-Regular": require("@/assets/fonts/BebasNeue-Regular.ttf"),
    "Inter-Regular": require("@/assets/fonts/Inter-Regular.ttf"),
    "Inter-Medium": require("@/assets/fonts/Inter-Medium.ttf"),
    "Inter-SemiBold": require("@/assets/fonts/Inter-SemiBold.ttf"),
    "Inter-Bold": require("@/assets/fonts/Inter-Bold.ttf"),
    "Inter-ExtraBold": require("@/assets/fonts/Inter-ExtraBold.ttf"),
  });
  const [stateReady, setStateReady] = useState(false);
  useEffect(() => {
    hydrate().finally(() => setStateReady(true));
  }, []);

  const ready = stateReady && (fontsLoaded || fontError !== null);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;
  return <App />;
}

function App() {
  useLiveEngine();
  return (
    <ThemeProvider value={theme}>
      <StatusBar style="light" />
      <GestureHandlerRootView style={styles.page}>
        <View style={styles.column}>
          <Stack screenOptions={{ headerShown: false, contentStyle: styles.content }}>
            <Stack.Screen name="index" options={{ animation: "none" }} />
            <Stack.Screen name="boas-vindas" options={{ animation: "fade" }} />
            <Stack.Screen name="(abas)" options={{ animation: "fade" }} />
            <Stack.Screen name="depois-do-jogo" options={{ animation: "slide_from_bottom" }} />
          </Stack>
          <TourHost />
          <ToastHost />
          <Opening />
        </View>
      </GestureHandlerRootView>
      <InfoHost />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: MAX_WIDTH, overflow: "hidden" },
  content: { backgroundColor: colors.bg },
});
