import { router, useLocalSearchParams } from "expo-router";
import { Movements } from "@/components/market/Movements";
import { Squad } from "@/components/market/Squad";
import { TabScreen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";

const TABS = [
  { id: "movimentacoes", label: "Movimentações" },
  { id: "elenco", label: "Elenco" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const WHAT: Record<Tab, string> = {
  movimentacoes: "Diga quem chega e quem sai do Belo.",
  elenco: "Quem joga no Belo. Toque para ver mais.",
};

export default function MarketScreen() {
  const { aba } = useLocalSearchParams<{ aba?: Tab }>();
  const tab: Tab = aba && aba in WHAT ? aba : "movimentacoes";
  return (
    <TabScreen id="mercado" title="Mercado" subtitle={WHAT[tab]}>
      <Segmented label="Parte do Mercado" options={TABS} value={tab} onChange={(id) => router.setParams({ aba: id })} />
      {tab === "movimentacoes" ? <Movements /> : <Squad />}
    </TabScreen>
  );
}
