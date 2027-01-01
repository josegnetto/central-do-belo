import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowRight, ChevronDown, Info, Shirt } from "lucide-react";
import { Featured } from "@/components/mercado/Featured";
import { MercadoList } from "@/components/mercado/MercadoList";
import { NoMoves } from "@/components/mercado/NoMoves";
import { SquadSheet } from "@/components/mercado/SquadSheet";
import { TransferRow } from "@/components/mercado/TransferRow";
import { PageHeader } from "@/components/public/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getFixtures, getVotingFixture } from "@/lib/football";
import { getSquad, withPlayerPhotos } from "@/lib/football/squad";
import { getMercado } from "@/lib/mercado/data";
import { cn } from "@/lib/cn";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Mercado da Bola do Botafogo-PB",
  description:
    "Contratações, saídas e negociações do Botafogo-PB na temporada: quem chega, quem sai, de onde vem e para onde vai. E o elenco atual, posição por posição.",
  alternates: { canonical: "/mercado" },
};

interface PageProps {
  searchParams: Promise<{ temporada?: string }>;
}

export default async function MercadoPage({ searchParams }: PageProps) {
  const { temporada } = await searchParams;
  const [{ transfers: moves, season, seasons, isSample }, squad, fixtures] = await Promise.all([
    getMercado(Number(temporada) || undefined),
    getSquad(),
    getFixtures(),
  ]);
  const transfers = await withPlayerPhotos(moves);
  const latestSeason = seasons[0] ?? season;
  const active = transfers.filter((t) => t.status !== "encerrado");
  const closed = transfers.filter((t) => t.status === "encerrado");
  const featured = active.find((t) => t.status === "confirmado");
  // Sem jogo aberto, ou com a lista ainda incompleta, não há escalação para montar.
  const voting = Boolean(getVotingFixture(fixtures)) && squad.length >= 11;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Mercado da Bola" }]}
        label="Mercado da Bola"
        description={`Quem chega, quem sai e o que está sendo negociado no Belo para a temporada ${season}.`}
      >
        {seasons.length > 1 ? (
          <nav aria-label="Temporadas" className="flex flex-wrap gap-2">
            {seasons.map((year) => (
              <Link
                key={year}
                href={year === latestSeason ? "/mercado" : `/mercado?temporada=${year}`}
                aria-current={year === season ? "page" : undefined}
                className={cn("btn", year === season ? "btn-solid" : "btn-line")}
              >
                {year}
              </Link>
            ))}
          </nav>
        ) : null}
      </PageHeader>

      {isSample ? (
        <p
          role="note"
          className="mt-8 flex items-start gap-2.5 border border-dashed border-line px-4 py-3 text-sm text-ink-soft"
        >
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            <strong className="text-ink">Dados de exemplo.</strong> Os jogadores e negociações desta prévia são
            fictícios e servem só para mostrar como a página vai ficar.
          </span>
        </p>
      ) : null}

      <div className="mt-8 md:mt-10">
        {active.length === 0 ? <NoMoves season={season} /> : featured ? <Featured transfer={featured} /> : null}
      </div>

      {/* Com um anúncio só, ele já está inteiro no destaque. */}
      {active.length > 1 || (active.length === 1 && !featured) ? (
        <section aria-label="Movimentações" className="mt-10">
          <h2 className="sr-only">Movimentações</h2>
          <MercadoList transfers={active} />
        </section>
      ) : null}

      {closed.length > 0 ? (
        <details className="fold group mt-10 border-y border-line">
          <summary className="flex min-h-14 items-center justify-between gap-3 text-sm font-semibold text-ink-soft transition-colors hover:text-ink">
            Negociações que não fecharam ({closed.length})
            <ChevronDown aria-hidden className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <ul className="divide-y divide-line border-t border-line">
            {closed.map((t) => (
              <li key={t.id}>
                <TransferRow transfer={t} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {squad.length > 0 ? (
        <section aria-label="Elenco do Belo" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <SectionTitle
              label="Elenco do Belo"
              period
              description={`${squad.length} jogadores no elenco de hoje.${voting ? " Toque num nome para colocá-lo na sua escalação." : ""}`}
            />
            {voting ? (
              <Link href="/escalacao" className="btn btn-line max-sm:w-full">
                <Shirt aria-hidden className="h-4 w-4" />
                Monte sua escalação
                <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
              </Link>
            ) : null}
          </div>
          <div className="mt-8">
            <SquadSheet squad={squad} voting={voting} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
