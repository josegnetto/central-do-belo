import Image from "next/image";
import { Highlight } from "@/components/public/Highlight";
import Link from "@/components/ui/SiteLink";
import { getCategoryByValue } from "@/lib/constants";
import { coverObjectPosition } from "@/lib/cover-framing";
import { formatRelativeTime } from "@/lib/format";
import { proxiedCoverPath } from "@/lib/image-proxy";
import { getPostUrlPath } from "@/lib/seo";
import type { PostListItem } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

/**
 * Publicação numa linha: título à esquerda, foto pequena à direita. `small` é a
 * da coluna lateral, só com título e data; `plain` é a `small` sem o fundo que
 * acende ao passar o mouse, rente às bordas; `query` marca as palavras procuradas.
 */
export function PostRow({
  post,
  headingLevel: Heading = "h3",
  small = false,
  plain = false,
  query = "",
}: {
  post: PostListItem;
  headingLevel?: "h2" | "h3";
  small?: boolean;
  plain?: boolean;
  query?: string;
}) {
  const publishedAt = post.published_at ?? post.created_at;

  return (
    <article
      className={cn(
        "group relative flex",
        !plain && "row-link",
        small ? cn("gap-3", plain ? "py-3" : "py-3.5 lg:px-3") : "gap-4 py-5 sm:gap-6 sm:px-4",
      )}
    >
      <div className="min-w-0 flex-1">
        {small ? null : (
          <p className="kicker mb-1.5 text-accent">{getCategoryByValue(post.category).label}</p>
        )}
        <Heading
          className={cn(
            "font-bold leading-snug text-ink transition-colors duration-300 group-hover:text-accent",
            small ? "text-[0.95rem]" : "text-base sm:text-xl",
          )}
        >
          <Link href={getPostUrlPath(post)} className="before:absolute before:inset-0 before:z-10 before:content-['']">
            <Highlight text={post.title} query={query} />
          </Link>
        </Heading>
        {post.excerpt && !small ? (
          <p className="mt-2 line-clamp-2 text-sm text-muted max-sm:hidden">
            <Highlight text={post.excerpt} query={query} />
          </p>
        ) : null}
        <p className="mt-2 text-xs text-muted">
          <time dateTime={publishedAt}>{formatRelativeTime(publishedAt)}</time>
          {small ? null : <span className="max-sm:hidden"> · {post.reading_time_minutes} min de leitura</span>}
        </p>
      </div>

      <div
        className={cn(
          "relative shrink-0 self-start overflow-hidden bg-paper-muted",
          small ? "aspect-square w-16" : "aspect-[4/3] w-[7.25rem] sm:aspect-[16/10] sm:w-52",
        )}
      >
        {post.cover_image_url ? (
          <Image
            src={proxiedCoverPath(post.cover_image_url)}
            alt=""
            fill
            sizes={small ? "64px" : "(min-width: 640px) 208px, 116px"}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
          />
        ) : null}
      </div>
    </article>
  );
}
