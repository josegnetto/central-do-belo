import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import type { PostListItem } from "@/lib/supabase/types";
import { getCategoryByValue } from "@/lib/constants";
import { getPostUrlPath } from "@/lib/seo";
import { formatRelativeTime } from "@/lib/format";
import { coverObjectPosition } from "@/lib/cover-framing";
import { proxiedCoverPath } from "@/lib/image-proxy";

/**
 * Destaque numerado da faixa logo abaixo da manchete: miniatura, numeral em
 * contorno, editoria, título e horário. O filete do topo fica vermelho ao
 * passar o mouse ou ao focar pelo teclado.
 */
export function Headline({ post, position }: { post: PostListItem; position: number }) {
  const category = getCategoryByValue(post.category);
  const href = getPostUrlPath(post);
  const publishedAt = post.published_at ?? post.created_at;

  return (
    <article className="group relative flex h-full flex-col border-t-2 border-line pt-4 transition-colors duration-300 hover:border-accent focus-within:border-accent">
      <div className="relative aspect-[16/9] overflow-hidden bg-paper-muted">
        {post.cover_image_url ? (
          <Image
            src={proxiedCoverPath(post.cover_image_url)}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 80vw"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" aria-hidden />
        <span aria-hidden className="numeral-outline absolute bottom-1 left-3 text-5xl leading-none">
          {String(position).padStart(2, "0")}
        </span>
      </div>

      <p className="kicker mt-4 flex items-center gap-2 text-accent">
        <span aria-hidden className="h-3 w-0.5 bg-accent" />
        {category.label}
      </p>
      <h3 className="mt-2 text-[1.05rem] font-bold leading-snug text-ink transition-colors duration-200 group-hover:text-accent">
        <Link href={href} className="before:absolute before:inset-0 before:content-['']">
          {post.title}
        </Link>
      </h3>
      <p className="mt-auto pt-3 text-xs text-muted">
        <time dateTime={publishedAt}>{formatRelativeTime(publishedAt)}</time>
      </p>
    </article>
  );
}
