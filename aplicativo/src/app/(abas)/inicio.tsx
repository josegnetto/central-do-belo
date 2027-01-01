import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Logo } from "@/components/brand/Logo";
import { Target } from "@/components/guide/Target";
import { ChaseCards } from "@/components/home/ChaseCards";
import { DemoStrip } from "@/components/home/DemoStrip";
import { LivePointsCard } from "@/components/match/LivePointsCard";
import { MarketCard } from "@/components/home/MarketCard";
import { TodayCard } from "@/components/home/TodayCard";
import { MatchHero } from "@/components/match/MatchHero";
import { Avatar } from "@/components/ui/Avatar";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { HelpButton, StreakPill, TabScreen } from "@/components/ui/Screen";
import { app } from "@/state/app";
import { useFan } from "@/state/fan";
import { useStore } from "@/state/createStore";

export default function Home() {
  const { name } = useFan();
  const moment = useStore(app, (s) => s.moment);
  return (
    <TabScreen
      id="inicio"
      header={
        <View style={styles.header}>
          <Logo />
          <View style={styles.actions}>
            <StreakPill />
            <HelpButton id="inicio" />
            <Press onPress={() => router.push("/perfil")} accessibilityLabel="Seu perfil">
              <Avatar name={name} size={44} />
            </Press>
          </View>
        </View>
      }
    >
      <Reveal>
        <Target id="jogo">
          <MatchHero />
        </Target>
      </Reveal>
      <Reveal delay={70}>
        <Target id="hoje">{moment === "aovivo" || moment === "depois" ? <LivePointsCard /> : <TodayCard />}</Target>
      </Reveal>
      <Reveal delay={140}>
        <ChaseCards />
      </Reveal>
      <Reveal delay={200}>
        <MarketCard />
      </Reveal>
      <DemoStrip />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48, paddingBottom: 4 },
  actions: { flexDirection: "row", gap: 8, alignItems: "center" },
});
