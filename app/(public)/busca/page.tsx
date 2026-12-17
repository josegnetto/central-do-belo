import type { Metadata } from "next";
import { Suspense } from "react";
import { searchPosts } from "@/lib/posts";
import { PostCard } from "@/components/public/PostCard";
import { SearchBox } from "@/components/public/SearchBox";
import { PostGridSkeleton } from "@/components/public/Skeletons";

export const metadata: Metadata = {
  title: "Busca",
  robots: { index: false, follow: true },
};

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

/**
 * Só os resultados esperam o banco — o campo de busca aparece junto com o
 * cabeçalho, então dá para digitar outro termo sem esperar a consulta atual.
 */
async function SearchResults({ query }: { query: string }) {
  const results = await searchPosts(query);

  return (
    <>
      <p className="mt-6 text-sm text-muted">
        {results.length > 0
          ? `${results.length} resultado(s) para "${query}"`
          : `Nenhum resultado para "${query}"`}
      </p>

      {results.length > 0 ? (
        <div className="rise-in-stagger mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((post) => (
            <PostCard key={post.id} post={post} headingLevel="h2" />
          ))}
        </div>
      ) : null}
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <h1 className="text-3xl font-bold text-ink">Busca</h1>
      <div className="mt-5 max-w-md">
        <SearchBox initialQuery={query} />
      </div>

      {query ? (
        <Suspense
          // A chave reinicia o Suspense a cada termo: buscar de novo volta a
          // mostrar o esqueleto em vez de deixar na tela o resultado anterior.
          key={query}
          fallback={
            <>
              <p className="mt-6 text-sm text-muted">Buscando por &quot;{query}&quot;...</p>
              <PostGridSkeleton count={3} />
            </>
          }
        >
          <SearchResults query={query} />
        </Suspense>
      ) : (
        <p className="mt-6 text-sm text-muted">Digite um termo para buscar publicações.</p>
      )}
    </div>
  );
}
