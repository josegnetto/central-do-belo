import type { PostRow } from "@/lib/supabase/types";
import { PostCard } from "@/components/public/PostCard";
import { CardRail } from "@/components/ui/CardRail";
import { StarMark } from "@/components/ui/StarMark";

export function RelatedPosts({ posts }: { posts: PostRow[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-14 border-t border-line pt-8">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        <StarMark className="h-4 w-4" />
        Notícias relacionadas
      </h2>
      <CardRail label="Notícias relacionadas" className="mt-5">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </CardRail>
    </section>
  );
}
