import type { Metadata } from "next";
import { FanBar } from "@/components/minigames/FanBar";
import { Posters } from "@/components/minigames/Posters";
import { PageHeader } from "@/components/public/PageHeader";
import { getPool } from "@/lib/minigames/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Minigames do Belo",
  description:
    "Jogue de graça no celular: descubra o jogador do dia, bata pênaltis, compare números e complete escalações históricas do Botafogo-PB.",
  alternates: { canonical: "/minigames" },
};

export default async function MinigamesPage() {
  const { players } = await getPool();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Minigames" }]}
        label="Minigames"
        description="Quatro jeitos de provar que você conhece o Belo. Sem cadastro: é abrir e jogar."
      />
      <FanBar className="mt-8 md:mt-10" />
      <div className="mt-5 md:mt-6">
        <Posters pool={players} wide />
      </div>
    </div>
  );
}
