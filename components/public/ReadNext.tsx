import { PostCard } from "@/components/public/PostCard";
import type { PostListItem } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

/** Embaixo da matéria: a mais nova da mesma editoria em destaque e outras duas. */
export function ReadNext({ posts }: { posts: PostListItem[] }) {
  if (posts.length === 0) return null;
  // Com número par de cards, a primeira deitada deixaria um buraco: todas iguais.
  const highlight = posts.length % 2 === 1;

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="display-title text-2xl text-ink md:text-3xl">
        Leia a seguir<span className="text-accent">.</span>
      </h2>
      <div className="mt-6 grid max-sm:divide-y max-sm:divide-line max-sm:border-y max-sm:border-line sm:grid-cols-2 sm:gap-6">
        {posts.map((post, index) => (
          <div
            key={post.id}
            className={cn("reveal @container max-sm:py-5", highlight && index === 0 && "sm:col-span-2")}
          >
            <PostCard post={post} look="list" showCategory={false} />
          </div>
        ))}
      </div>
    </section>
  );
}
