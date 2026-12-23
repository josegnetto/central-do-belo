import { router, useLocalSearchParams } from "expo-router";
import { Calendar } from "@/components/games/Calendar";
import { Results } from "@/components/games/Results";
import { Tables } from "@/components/games/Tables";
import { Target } from "@/components/guide/Target";
import { TabScreen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";

const TABS = [
  { id: "calendario", label: "Calendário" },
  { id: "tabelas", label: "Tabelas" },
  { id: "resultados", label: "Resultados" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const WHAT: Record<Tab, string> = {
  calendario: "Quando o Belo joga e quanto você pontuou.",
  tabelas: "Em que lugar o Belo está em cada campeonato.",
  resultados: "Os jogos que já passaram.",
};

export default function GamesScreen() {
  const { aba } = useLocalSearchParams<{ aba?: Tab }>();
  const tab: Tab = aba && aba in WHAT ? aba : "calendario";
  return (
    <TabScreen id="jogos" title="Jogos" subtitle={WHAT[tab]}>
      <Target id="abas-jogos">
        <Segmented label="Parte dos jogos" options={TABS} value={tab} onChange={(id) => router.setParams({ aba: id })} />
      </Target>
      {tab === "calendario" && <Calendar />}
      {tab === "tabelas" && <Tables />}
      {tab === "resultados" && <Results />}
    </TabScreen>
  );
}
