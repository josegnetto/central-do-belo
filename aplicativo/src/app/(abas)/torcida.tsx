import { router, useLocalSearchParams } from "expo-router";
import { Friends } from "@/components/fans/Friends";
import { Overall } from "@/components/fans/Overall";
import { Rounds } from "@/components/fans/Rounds";
import { Target } from "@/components/guide/Target";
import { TabScreen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";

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
      <Target id="abas-torcida">
        <Segmented label="Tipo de ranking" options={TABS} value={tab} onChange={(id) => router.setParams({ aba: id, rodada: undefined })} />
      </Target>
      {tab === "geral" && <Overall />}
      {tab === "rodada" && <Rounds key={rodada} wanted={rodada ? Number(rodada) : undefined} />}
      {tab === "amigos" && <Friends />}
    </TabScreen>
  );
}
