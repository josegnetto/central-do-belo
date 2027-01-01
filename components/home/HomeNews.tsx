import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PostRow } from "@/components/public/PostRow";
import Link from "@/components/ui/SiteLink";
import { getCategoryByValue } from "@/lib/constants";
import { coverObjectPosition } from "@/lib/cover-framing";
import { formatRelativeTime } from "@/lib/format";
import { proxiedCoverPath } from "@/lib/image-proxy";
import { getPostUrlPath } from "@/lib/seo";
import type { PostListItem } from "@/lib/supabase/types";

/** A mais nova da abertura: linha com foto pequena no celular; no computador, a foto ocupa o que sobra de altura. */
function Lead({ post }: { post: PostListItem }) {
  const publishedAt = post.published_at ?? post.created_at;
  return (
    <article className="group relative flex gap-4 lg:flex-1 lg:flex-col lg:gap-0">
      <div className="relative order-2 aspect-[4/3] w-[7.25rem] shrink-0 self-start overflow-hidden bg-paper-muted sm:max-lg:w-44 lg:order-none lg:aspect-auto lg:min-h-40 lg:w-full lg:flex-1">
        {post.cover_image_url ? (
          <Image
            src={proxiedCoverPath(post.cover_image_url)}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 340px, 176px"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1 lg:flex-none lg:pt-3">
        <p className="kicker text-accent">{getCategoryByValue(post.category).label}</p>
        <h3 className="mt-1.5 text-balance text-lg font-bold leading-snug text-ink transition-colors duration-300 group-hover:text-accent lg:text-[1.35rem] lg:leading-tight">
          <Link href={getPostUrlPath(post)} className="before:absolute before:inset-0 before:z-10 before:content-['']">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 text-xs text-muted">
          <time dateTime={publishedAt}>{formatRelativeTime(publishedAt)}</time>
        </p>
      </div>
    </article>
  );
}

/** As últimas publicações, no primeiro terço da página inicial. */
export function HomeNews({ posts: [lead, ...others] }: { posts: PostListItem[] }) {
  if (!lead) {
    return (
      <p className="border-y border-line py-6 text-sm text-muted">
        Nenhuma publicação ainda. A primeira aparece aqui assim que sair.
      </p>
    );
  }
  return (
    <>
      <Lead post={lead} />
      {/* Numa tela baixa de notebook, a última linha sai para a abertura caber inteira. */}
      <ul className="mt-4 divide-y divide-line border-t border-line lg:mt-3 lg:[@media(max-height:820px)]:[&>:nth-child(3)]:hidden">
        {others.map((post) => (
          <li key={post.id}>
            <PostRow post={post} small plain />
          </li>
        ))}
      </ul>
      <Link href="/publicacoes" className="btn btn-line mt-4 w-full">
        Todas as publicações
        <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
      </Link>
    </>
  );
}
