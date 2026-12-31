import { SectionHead } from "@/components/home/SectionHead";
import { PostCard } from "@/components/public/PostCard";
import { PostRow } from "@/components/public/PostRow";
import type { PostListItem } from "@/lib/supabase/types";

/** Uma grande e quatro em linha ao lado. */
export const MORE_NEWS = 5;

export function MoreNews({ posts: [lead, ...others] }: { posts: PostListItem[] }) {
  return (
    <section aria-label="Mais notícias" className="py-10 md:py-14">
      <SectionHead label="Mais notícias" href="/noticias" action="Ver todas" />
      <div className="mt-7 grid gap-x-8 gap-y-2 md:mt-9 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <PostCard post={lead} look="lead" showCategory={false} />
        <ul className="flex flex-col divide-y divide-line lg:justify-between lg:border-y lg:border-line">
          {others.map((post) => (
            <li key={post.id} className="lg:flex lg:flex-1 lg:flex-col lg:justify-center">
              <PostRow post={post} small />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
