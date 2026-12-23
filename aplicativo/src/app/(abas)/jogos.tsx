import { router, useLocalSearchParams } from "expo-router";
import { Calendar } from "@/components/games/Calendar";
import { Results } from "@/components/games/Results";
import { Tables } from "@/components/games/Tables";
import { TabScreen } from "@/components/ui/Screen";
import { Tabbed } from "@/components/ui/Tabbed";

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
      <Tabbed
        label="Parte dos jogos"
        target="abas-jogos"
        options={TABS}
        value={tab}
        onChange={(id) => router.setParams({ aba: id })}
        panels={{ calendario: <Calendar />, tabelas: <Tables />, resultados: <Results /> }}
      />
    </TabScreen>
  );
}
