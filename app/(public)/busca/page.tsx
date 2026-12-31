import type { Metadata } from "next";
import { Suspense } from "react";
import { FilterableList } from "@/components/public/FilterableList";
import { PageHeader } from "@/components/public/PageHeader";
import { PostRow } from "@/components/public/PostRow";
import { SearchBox } from "@/components/public/SearchBox";
import { Shortcut, shortcutFor, Shortcuts } from "@/components/public/Shortcuts";
import { SearchSkeleton } from "@/components/public/Skeletons";
import { CATEGORIES } from "@/lib/constants";
import { getHomePosts, searchPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Busca",
  robots: { index: false, follow: true },
};

/** Sem termo, ou sem resultado: as últimas, para a busca nunca acabar numa tela vazia. */
async function LatestPosts({ title }: { title: string }) {
  const posts = await getHomePosts(6);
  if (posts.length === 0) return null;
  return (
    <section className="rise-in">
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      <ol className="mt-4 divide-y divide-line border-y border-line">
        {posts.map((post) => (
          <li key={post.id}>
            <PostRow post={post} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * Só os resultados esperam o banco — o campo de busca aparece junto com o
 * cabeçalho, então dá para digitar outro termo sem esperar a consulta atual.
 */
async function SearchResults({ query }: { query: string }) {
  const results = await searchPosts(query);

  if (results.length === 0) {
    return (
      <>
        <section role="status" className="stripes border border-line px-5 py-7 md:px-8 md:py-9">
          <h2 className="font-display text-xl font-bold text-ink md:text-2xl">Nada encontrado para “{query}”</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
            Confira se está escrito certo ou tente uma palavra só, como o nome do jogador ou do adversário.
          </p>
        </section>
        <div className="mt-10">
          <LatestPosts title="Enquanto isso, as últimas do Belo" />
        </div>
      </>
    );
  }

  return (
    <>
      <h2 role="status" className="mb-5 font-display text-lg font-bold text-ink">
        {results.length === 1 ? "1 resultado" : `${results.length} resultados`} para “{query}”
      </h2>
      <FilterableList
        label="Filtrar por editoria"
        groups={CATEGORIES.filter((c) => results.some((post) => post.category === c.value))}
        items={results.map((post) => ({
          id: post.id,
          group: post.category,
          node: <PostRow post={post} query={query} />,
        }))}
      />
    </>
  );
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = (await searchParams).q?.toString().trim() ?? "";
  const shortcut = shortcutFor(query);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader crumbs={[{ label: "Início", href: "/" }, { label: "Busca" }]} label="Busca" />

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
        <div className="min-w-0">
          <SearchBox initialQuery={query} large />

          {shortcut ? (
            <div className="stripes mt-6 border border-line">
              <Shortcut link={shortcut} className="px-5" />
            </div>
          ) : null}

          <div className="mt-8">
            <Suspense
              // A chave reinicia o Suspense a cada termo: buscar de novo volta a
              // mostrar o esqueleto em vez de deixar na tela o resultado anterior.
              key={query}
              fallback={<SearchSkeleton />}
            >
              {query ? <SearchResults query={query} /> : <LatestPosts title="Últimas publicações" />}
            </Suspense>
          </div>
        </div>

        <aside aria-label="Atalhos" className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Belo em campo</h2>
          <Shortcuts />
        </aside>
      </div>
    </div>
  );
}
