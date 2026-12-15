import type { Metadata } from "next";
import { StandingsPage } from "@/components/football/StandingsPage";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Tabela da Série C",
  description: "Classificação do Brasileirão Série C com o Botafogo-PB, atualizada a cada rodada.",
  alternates: { canonical: "/tabela/serie-c" },
};

export default function TabelaSerieCPage() {
  return <StandingsPage competitionId="serie-c" />;
}
