import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import type { PostListItem } from "@/lib/supabase/types";
import { getCategoryByValue } from "@/lib/constants";
import { getPostUrlPath } from "@/lib/seo";
import { formatRelativeTime } from "@/lib/format";
import { coverObjectPosition } from "@/lib/cover-framing";
import { proxiedCoverPath } from "@/lib/image-proxy";

/**
 * `headingLevel`: o nível do título do card. Em listas que vêm logo depois do
 * h1 da página (editoria, busca, todas as publicações) use "h2"; dentro de uma
 * seção que já tem h2, o padrão "h3".
 */
export function PostCard({ post, headingLevel: Heading = "h3" }: { post: PostListItem; headingLevel?: "h2" | "h3" }) {
  const category = getCategoryByValue(post.category);
  const href = getPostUrlPath(post);
  const publishedAt = post.published_at ?? post.created_at;

  return (
    <article className="card-glow group relative flex h-full flex-col overflow-hidden border border-line border-t-2 border-t-accent bg-paper-muted/50">
      <div className="shine-sweep relative aspect-[16/10] w-full overflow-hidden bg-paper-muted">
        {post.cover_image_url ? (
          <Image
            src={proxiedCoverPath(post.cover_image_url)}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 80vw"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" aria-hidden />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="kicker flex items-center gap-2 text-accent">
          <span aria-hidden className="h-3 w-0.5 bg-accent" />
          {category.label}
        </p>
        <Heading className="mt-3 text-lg font-bold leading-snug text-ink transition-colors duration-300 group-hover:text-accent">
          {/* O ::before estende o link pelo card inteiro. */}
          <Link href={href} className="before:absolute before:inset-0 before:z-10 before:content-['']">
            {post.title}
          </Link>
        </Heading>
        {post.excerpt ? <p className="mt-2 line-clamp-2 text-sm text-muted">{post.excerpt}</p> : null}
        <p className="mt-auto pt-4 text-xs text-muted">
          <time dateTime={publishedAt}>{formatRelativeTime(publishedAt)}</time>
          {" · "}
          {post.reading_time_minutes} min de leitura
        </p>
      </div>
    </article>
  );
}
