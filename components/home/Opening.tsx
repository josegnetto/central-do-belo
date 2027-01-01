import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { toView } from "@/components/football/calendar/view";
import { ErrorShield } from "@/components/home/ErrorShield";
import { Grass } from "@/components/home/Grass";
import { HomeLineup } from "@/components/home/HomeLineup";
import { HomeMatch } from "@/components/home/HomeMatch";
import { HomeNews } from "@/components/home/HomeNews";
import { HomeTable } from "@/components/home/HomeTable";
import Link from "@/components/ui/SiteLink";
import { getFixtures, getNextFixture, getVotingFixture, type Fixture } from "@/lib/football";
import { getSquad } from "@/lib/football/squad";
import { getHomePosts } from "@/lib/posts";
import type { PostListItem } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

/** Quantas publicações a abertura mostra; as seções de baixo começam na seguinte. */
export const OPENING_POSTS = 4;

/** O título de cada parte da abertura. */
function PartTitle({ id, children, className }: { id: string; children: string; className?: string }) {
  return (
    <h2 id={id} className={cn("display-title text-[clamp(0.95rem,4.7vw,1.3rem)] text-ink", className)}>
      {children}
      <span className="text-accent">.</span>
    </h2>
  );
}

/** Repete a falha dentro do ErrorShield: a página fica marcada como incompleta, e a cópia guardada não é trocada por ela. */
async function FailedNews({ query }: { query: Promise<PostListItem[]> }) {
  await query;
  return null;
}

/** O que o campo diz enquanto não dá para montar o time: a votação fecha quando a bola rola. */
function whyClosed(voting?: Fixture, next?: Fixture) {
  if (voting) {
    return {
      text: "O elenco está sendo atualizado. Assim que estiver completo, você monta o time aqui.",
      href: "/mercado",
      action: "Ver o elenco",
    };
  }
  if (next) {
    return {
      text: "A votação deste jogo fechou no apito inicial. Veja quem o técnico e a torcida escalaram.",
      href: `/jogo/${next.id}#escalacoes`,
      action: "Ver as escalações",
    };
  }
  return {
    text: "O próximo jogo ainda não foi marcado. Assim que a data sair, você monta o time aqui.",
    href: "/calendario",
    action: "Ver o calendário",
  };
}

/**
 * A abertura da página inicial, dividida em três: as últimas notícias, os jogos com a
 * tabela no meio e o "Monte sua escalação" para jogar ali mesmo. No celular as três
 * começam na primeira tela, com o próximo jogo em cima.
 */
export async function Opening() {
  const query = getHomePosts();
  const [fixtures, squad, posts] = await Promise.all([getFixtures(), getSquad(), query.catch(() => null)]);
  const next = getNextFixture(fixtures);
  const voting = getVotingFixture(fixtures);
  const closed = whyClosed(voting, next);
  const column = "flex min-w-0 flex-col lg:py-5";

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6">
      <div
        className={cn(
          "grid gap-x-8 gap-y-6 border-b border-line py-3",
          "[grid-template-areas:'jogo'_'escalacao'_'noticias'_'tabela']",
          "md:grid-cols-2 md:[grid-template-areas:'jogo_jogo'_'escalacao_noticias'_'tabela_tabela']",
          "lg:min-h-[min(calc(100svh-4.5rem),47rem)] lg:grid-cols-[1fr_1.09fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-0 lg:py-0",
          "lg:[grid-template-areas:'noticias_jogo_escalacao'_'noticias_tabela_escalacao']",
        )}
      >
        <section aria-labelledby="abertura-noticias" className={cn(column, "[grid-area:noticias] lg:pr-6")}>
          <PartTitle id="abertura-noticias" className="mb-3 lg:mb-4">
            Notícias
          </PartTitle>
          {posts ? (
            <HomeNews posts={posts.slice(0, OPENING_POSTS)} />
          ) : (
            <ErrorShield
              fallback={
                <p className="border-y border-line py-6 text-sm text-muted">
                  As notícias não carregaram. Atualize a página para tentar de novo.
                </p>
              }
            >
              <Suspense fallback={null}>
                <FailedNews query={query} />
              </Suspense>
            </ErrorShield>
          )}
        </section>

        <section
          aria-labelledby="abertura-escalacao"
          className={cn(column, "[grid-area:escalacao] lg:pl-6")}
        >
          {voting && squad.length >= 11 ? (
            <HomeLineup fixtureId={voting.id} squad={squad}>
              <PartTitle id="abertura-escalacao">Monte sua escalação</PartTitle>
            </HomeLineup>
          ) : (
            <>
              <PartTitle id="abertura-escalacao">Monte sua escalação</PartTitle>
              <div className="relative mt-3 flex min-h-60 flex-1 items-center justify-center lg:mt-4">
                <Grass />
                <div className="relative max-w-[17rem] bg-black/75 p-4 text-center text-sm leading-relaxed text-ink">
                  <p>{closed.text}</p>
                  <Link href={closed.href} className="btn btn-solid mt-3 w-full">
                    {closed.action}
                    <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="abertura-jogos" className={cn(column, "[grid-area:jogo] lg:border-x lg:border-line lg:px-6 lg:pb-0")}>
          <PartTitle id="abertura-jogos" className="mb-4 max-lg:hidden">
            Jogos e tabela
          </PartTitle>
          {next ? (
            <HomeMatch view={toView(next)} />
          ) : (
            <p className="stripes border border-line px-4 py-8 text-center text-sm text-ink-soft">
              O próximo jogo ainda não tem data marcada.
            </p>
          )}
        </section>

        <section aria-label="Tabela" className={cn(column, "[grid-area:tabela] lg:border-x lg:border-line lg:px-6 lg:pt-1")}>
          <PartTitle id="abertura-tabela" className="mb-3 lg:hidden">
            Jogos e tabela
          </PartTitle>
          <HomeTable fixtures={fixtures} next={next} />
        </section>
      </div>
    </div>
  );
}
