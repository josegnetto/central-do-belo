import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { StatsView } from "@/components/estatisticas/StatsView";
import { PageHeader } from "@/components/public/PageHeader";
import { getSeasonStats } from "@/lib/estatisticas/data";
import { cn } from "@/lib/cn";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Estatísticas dos jogadores do Botafogo-PB",
  description:
    "Artilheiro, líder de assistências, jogos, minutos em campo e cartões de cada jogador do Botafogo-PB na temporada.",
  alternates: { canonical: "/estatisticas" },
};

interface PageProps {
  searchParams: Promise<{ temporada?: string }>;
}

export default async function EstatisticasPage({ searchParams }: PageProps) {
  const { temporada } = await searchParams;
  const { season, seasons, scopes } = await getSeasonStats(Number(temporada) || undefined);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Estatísticas" }]}
        label="Estatísticas"
        description="Quem faz os gols, quem dá o passe e quem mais entra em campo pelo Belo."
      >
        {seasons.length > 1 ? (
          <nav aria-label="Temporadas" className="flex flex-wrap gap-2">
            {seasons.map((year) => (
              <Link
                key={year}
                href={year === seasons[0] ? "/estatisticas" : `/estatisticas?temporada=${year}`}
                aria-current={year === season ? "page" : undefined}
                className={cn("btn", year === season ? "btn-solid" : "btn-line")}
              >
                {year}
              </Link>
            ))}
          </nav>
        ) : null}
      </PageHeader>

      {season && scopes.length > 0 ? (
        <StatsView key={season} season={season} scopes={scopes} />
      ) : (
        <p className="mt-10 border-y border-line py-10 text-ink-soft">
          Os números dos jogadores entram aqui depois do primeiro jogo.
        </p>
      )}
    </div>
  );
}
