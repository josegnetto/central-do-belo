import type { Metadata } from "next";
import { Board } from "@/components/clube/Board";
import { ClubNext } from "@/components/clube/ClubNext";
import { PageHeader } from "@/components/public/PageHeader";
import Link from "@/components/ui/SiteLink";
import { FORMER_PLAYERS } from "@/lib/clube/onde-anda";
import { clubCrest, findClub } from "@/lib/football/clubs";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Onde Anda? Os ex-jogadores do Belo",
  description: "Warley, Saulo, Clayton, Nando, Genivaldo: veja por onde andam os ex-jogadores do Botafogo-PB, quem ainda joga e quem já parou.",
  alternates: { canonical: "/onde-anda" },
};

export default function OndeAndaPage() {
  const rows = FORMER_PLAYERS.map((player) => {
    const club = player.club ? findClub(player.club) : undefined;
    return { ...player, crest: club && clubCrest(club) };
  });
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Onde Anda?" }]}
        label="Onde Anda?"
        period={false}
        description="Eles vestiram a camisa do Belo. Toque no nome para saber o resto."
      />
      <div className="mt-8 md:mt-10">
        <Board rows={rows} />
      </div>
      <p className="mt-6 text-ink-soft">
        Falta alguém ou alguém mudou de clube?{" "}
        <Link href="/contato" className="text-ink underline underline-offset-4 hover:text-accent">
          Avise a redação
        </Link>
        .
      </p>
      <ClubNext current="/onde-anda" />
    </div>
  );
}
