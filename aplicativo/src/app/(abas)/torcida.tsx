import { router, useLocalSearchParams } from "expo-router";
import { Friends } from "@/components/fans/Friends";
import { Overall } from "@/components/fans/Overall";
import { Rounds } from "@/components/fans/Rounds";
import { TabScreen } from "@/components/ui/Screen";
import { Tabbed } from "@/components/ui/Tabbed";

const TABS = [
  { id: "geral", label: "Geral" },
  { id: "rodada", label: "Rodada" },
  { id: "amigos", label: "Amigos" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const WHAT: Record<Tab, string> = {
  geral: "Soma os pontos de todos os jogos.",
  rodada: "Um jogo por vez. Todo mundo começa do zero.",
  amigos: "Um ranking só da sua turma.",
};

export default function FansScreen() {
  const { aba, rodada } = useLocalSearchParams<{ aba?: Tab; rodada?: string }>();
  const tab: Tab = aba && aba in WHAT ? aba : "geral";
  return (
    <TabScreen id="torcida" title="Torcida" subtitle={WHAT[tab]}>
      <Tabbed
        label="Tipo de ranking"
        target="abas-torcida"
        options={TABS}
        value={tab}
        onChange={(id) => router.setParams({ aba: id, rodada: undefined })}
        panels={{
          geral: <Overall />,
          rodada: <Rounds key={rodada} wanted={rodada ? Number(rodada) : undefined} />,
          amigos: <Friends />,
        }}
      />
    </TabScreen>
  );
}
