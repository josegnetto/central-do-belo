import { Redirect, router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DemoStrip } from "@/components/home/DemoStrip";
import { Events } from "@/components/match/Events";
import { Lineups } from "@/components/match/Lineups";
import { LiveDot } from "@/components/match/LiveDot";
import { LivePointsCard } from "@/components/match/LivePointsCard";
import { Scoreboard } from "@/components/match/Scoreboard";
import { Stats } from "@/components/match/Stats";
import { Button, RoundButton } from "@/components/ui/Button";
import { goBack, PushScreen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { T } from "@/components/ui/Text";
import { TEAMS } from "@/lib/data";
import { eventsUntil, statsAt } from "@/lib/live";
import type { Goal } from "@/lib/types";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { todayMatch } from "@/state/fan";
import { useLiveMatch } from "@/state/match";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

type Tab = "lances" | "estatisticas" | "escalacoes";
const TABS = [
  { id: "lances", label: "Lances" },
  { id: "estatisticas", label: "Estatísticas" },
  { id: "escalacoes", label: "Escalações" },
] as const;

export default function LiveScreen() {
  const [tab, setTab] = useState<Tab>("lances");
  const { minute, period, ended, facts } = useLiveMatch();
  const moment = useStore(app, (s) => s.moment);
  const alerts = useStore(app, (s) => s.switches.gols);
  const events = eventsUntil(minute);
  const goals: Goal[] = events.filter((e) => e.kind === "gol").map((e) => ({ team: e.team, player: e.title, minute: e.minute, shirt: e.shirt }));
  const rival = todayMatch.rival;
  const board = { belo: facts.belo, rival: facts.rival, rivalCode: rival };
  const center = period === "Intervalo" ? "Int." : `${minute}'`;

  // Quem chega aqui antes de a bola rolar, por um aviso antigo ou um link, volta ao Início.
  if (moment === "antes") return <Redirect href="/inicio" />;

  return (
    <PushScreen
      title={
        <View style={styles.title} accessible accessibilityRole="header" accessibilityLabel={ended ? "Fim de jogo" : `Ao vivo, ${period}`}>
          {!ended && <LiveDot />}
          <T size={17} weight={600}>
            {ended ? "Fim de jogo" : `Ao vivo, ${period}`}
          </T>
        </View>
      }
      right={
        <RoundButton
          icon="bell"
          label={alerts ? "Desligar aviso de gol" : "Ligar aviso de gol"}
          bg={alerts ? colors.red : colors.up}
          onPress={() => {
            actions.toggleSwitch("gols");
            showToast({ icon: "bell", title: alerts ? "Aviso de gol desligado" : "Aviso de gol ligado" });
          }}
        />
      }
      footer={
        ended && moment === "aovivo" ? (
          <Button
            label="Ver meus pontos"
            onPress={() => {
              actions.setMoment("depois");
              router.replace("/depois-do-jogo");
            }}
          />
        ) : undefined
      }
      onBack={goBack}
    >
      {tab === "lances" ? (
        <Scoreboard {...board} goals={goals} center={center} progress={minute / 90} />
      ) : (
        <Scoreboard {...board} center={center} size="small" />
      )}
      {tab === "lances" && <LivePointsCard />}
      <Segmented label="Parte do jogo" options={TABS} value={tab} onChange={setTab} />
      {tab === "lances" && <Events events={events} />}
      {tab === "estatisticas" && <Stats stats={statsAt(minute)} rival={TEAMS[rival].short} />}
      {tab === "escalacoes" && <Lineups />}
      {moment === "aovivo" && !ended && <DemoStrip />}
    </PushScreen>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
});
