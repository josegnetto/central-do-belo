import { ArrowRight } from "lucide-react";
import { Pager } from "@/components/public/Pager";
import { PostList } from "@/components/public/PostList";
import Link from "@/components/ui/SiteLink";
import { POSTS_PER_PAGE } from "@/lib/posts";
import type { PostListItem } from "@/lib/supabase/types";

export type PageParam = Promise<{ page?: string }>;

/** Lista com páginas: uma editoria ou todas as publicações. Só ela espera o banco; o título já saiu. */
export async function PostFeed({
  path,
  searchParams,
  load,
  showCategory,
}: {
  path: string;
  searchParams: PageParam;
  load: (page: number) => Promise<{ posts: PostListItem[]; total: number }>;
  showCategory?: boolean;
}) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const { posts, total } = await load(page);

  if (posts.length === 0) {
    return (
      <section className="stripes mt-8 border border-line px-5 py-8 md:mt-10 md:px-10 md:py-12">
        <h2 className="display-title text-3xl text-ink md:text-4xl">
          {page > 1 ? "Acabaram as publicações" : "Nada publicado aqui ainda"}
          <span className="text-accent">.</span>
        </h2>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft md:text-base">
          {page > 1
            ? "Esta página não existe mais. As mais recentes estão no começo da lista."
            : "Assim que a primeira matéria desta editoria sair, ela aparece aqui."}
        </p>
        <Link href={page > 1 ? path : "/publicacoes"} className="btn btn-solid mt-6">
          {page > 1 ? "Ver as mais recentes" : "Ver todas as publicações"}
          <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
        </Link>
      </section>
    );
  }

  return (
    <>
      <PostList posts={posts} lead={page === 1} showCategory={showCategory} className="mt-8 md:mt-10" />
      <Pager path={path} page={page} totalPages={Math.ceil(total / POSTS_PER_PAGE)} />
    </>
  );
}
