import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FanBar } from "@/components/minigames/FanBar";
import { GuessPlayer } from "@/components/minigames/GuessPlayer";
import { HistoricLineup } from "@/components/minigames/HistoricLineup";
import { MoreOrLess } from "@/components/minigames/MoreOrLess";
import { Penalty } from "@/components/minigames/Penalty";
import { Posters } from "@/components/minigames/Posters";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { getPool } from "@/lib/minigames/data";
import { MINIGAMES, minigameBySlug } from "@/lib/minigames/games";

export const revalidate = 60;
export const dynamicParams = false;

interface Props {
  params: Promise<{ jogo: string }>;
}

export function generateStaticParams() {
  return MINIGAMES.map(({ slug }) => ({ jogo: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = minigameBySlug((await params).jogo);
  if (!game) return {};
  return { title: game.title, description: game.seo, alternates: { canonical: `/minigames/${game.slug}` } };
}

export default async function MinigamePage({ params }: Props) {
  const game = minigameBySlug((await params).jogo);
  if (!game) notFound();
  const { players, source } = await getPool();

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 md:px-6 md:py-8">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Minigames", href: "/minigames" }, { label: game.title }]} />
      {/* Título menor que o das outras páginas: no celular, o jogo inteiro tem de caber na primeira tela. */}
      <header className="mt-3 md:mt-5">
        <h1 className="display-title text-[clamp(1.75rem,8vw,3.5rem)] text-ink">
          {game.title.replace("?", "")}
          <span className="text-accent">{game.title.endsWith("?") ? "?" : "."}</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted md:mt-3 md:text-base">{game.how}</p>
      </header>

      <FanBar className="mt-3 md:mt-5" />
      <div className="mt-4 md:mt-6">
        {game.slug === "penalti" ? (
          <Penalty />
        ) : game.slug === "escalacao-historica" ? (
          <HistoricLineup />
        ) : players.length < 8 ? (
          <p className="border-y border-line py-10 text-ink-soft">
            Este jogo usa os números da temporada, que ainda estão entrando. Enquanto isso, jogue um dos outros abaixo.
          </p>
        ) : game.slug === "mais-ou-menos" ? (
          <MoreOrLess pool={players} source={source} />
        ) : (
          <GuessPlayer pool={players} source={source} />
        )}
      </div>

      <section className="mt-14 border-t border-line pt-8 md:mt-20 md:pt-12">
        <h2 className="display-title text-3xl text-ink md:text-4xl">
          Jogue também<span className="text-accent">.</span>
        </h2>
        <div className="mt-5 md:mt-7">
          <Posters pool={players} except={game.slug} />
        </div>
      </section>
    </div>
  );
}
