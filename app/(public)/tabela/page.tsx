import type { Metadata } from "next";
import { StandingsPage } from "@/components/football/StandingsPage";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Tabela do Campeonato Paraibano",
  description: "Classificação do Campeonato Paraibano com o Botafogo-PB, atualizada a cada rodada.",
  alternates: { canonical: "/tabela" },
};

export default function TabelaPage() {
  return <StandingsPage competitionId="paraibano" />;
}
