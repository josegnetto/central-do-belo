import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import type { PostListItem } from "@/lib/supabase/types";
import { getCategoryByValue } from "@/lib/constants";
import { getPostUrlPath } from "@/lib/seo";
import { formatRelativeTime } from "@/lib/format";
import { coverObjectPosition } from "@/lib/cover-framing";
import { proxiedCoverPath } from "@/lib/image-proxy";
import { cn } from "@/lib/cn";

/**
 * - `card`: foto em cima, texto embaixo (faixas e grades de três).
 * - `list`: o mesmo cartão do tablet para cima. No celular vira uma linha com a
 *   foto pequena à direita, para caber mais título na tela; num espaço largo (a
 *   sobra da última fila de uma grade), a foto fica ao lado do texto.
 * - `lead`: a publicação que abre uma lista, com foto e título grandes.
 */
export type PostLook = "card" | "list" | "lead";

const SIZES: Record<PostLook, string> = {
  card: "(min-width: 768px) 33vw, 80vw",
  list: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 116px",
  lead: "(min-width: 1024px) 728px, 100vw",
};

/**
 * `headingLevel`: o nível do título do card. Em listas que vêm logo depois do
 * h1 da página (editoria, busca, todas as publicações) use "h2"; dentro de uma
 * seção que já tem h2, o padrão "h3".
 */
export function PostCard({
  post,
  headingLevel: Heading = "h3",
  look = "card",
  showCategory = true,
  priority = false,
}: {
  post: PostListItem;
  headingLevel?: "h2" | "h3";
  look?: PostLook;
  /** Falso na página de uma editoria: repetir o nome dela em cada card não informa nada. */
  showCategory?: boolean;
  /** Foto da primeira tela: o navegador baixa antes das outras. */
  priority?: boolean;
}) {
  const category = getCategoryByValue(post.category);
  const publishedAt = post.published_at ?? post.created_at;
  const list = look === "list";
  const lead = look === "lead";

  return (
    <article
      className={cn(
        "card-lift group flex h-full overflow-hidden border border-line bg-paper-muted/50",
        list
          ? "flex-col max-sm:flex-row-reverse max-sm:gap-4 max-sm:border-0 max-sm:bg-transparent @2xl:flex-row"
          : "flex-col",
        lead && "max-sm:border-0 max-sm:bg-transparent",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-paper-muted",
          lead ? "aspect-[16/10] w-full lg:aspect-auto lg:min-h-80 lg:flex-1" : null,
          list
            ? "aspect-[16/10] w-full max-sm:aspect-[4/3] max-sm:w-[7.25rem] max-sm:shrink-0 max-sm:self-start @2xl:aspect-auto @2xl:min-h-72 @2xl:w-1/2"
            : null,
          look === "card" ? "aspect-[16/10] w-full" : null,
        )}
      >
        {post.cover_image_url ? (
          <Image
            src={proxiedCoverPath(post.cover_image_url)}
            alt=""
            fill
            sizes={SIZES[look]}
            priority={priority}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
          />
        ) : null}
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-col p-5",
          lead ? "max-sm:px-0 max-sm:pb-0 md:p-6" : "flex-1",
          list && "max-sm:p-0 @2xl:justify-center @2xl:p-8",
        )}
      >
        {showCategory ? (
          <p className={cn("kicker mb-3 flex items-center gap-2 text-accent", list && "max-sm:mb-1.5")}>
            <span aria-hidden className="h-3 w-0.5 bg-accent" />
            {category.label}
          </p>
        ) : null}
        <Heading
          className={cn(
            "font-bold text-ink transition-colors duration-300 group-hover:text-accent",
            lead ? "text-balance text-2xl leading-[1.15] md:text-3xl" : "text-lg leading-snug",
            list && "max-sm:text-base @2xl:text-2xl",
          )}
        >
          {/* O ::before estende o link pelo card inteiro. */}
          <Link href={getPostUrlPath(post)} className="before:absolute before:inset-0 before:z-10 before:content-['']">
            {post.title}
          </Link>
        </Heading>
        {post.excerpt ? (
          <p
            className={cn(
              "text-muted",
              lead ? "mt-3 line-clamp-3 text-[0.95rem] leading-relaxed" : "mt-2 line-clamp-2 text-sm",
              list && "max-sm:hidden",
            )}
          >
            {post.excerpt}
          </p>
        ) : null}
        <p
          className={cn("pt-4 text-xs text-muted", list ? "mt-auto max-sm:mt-0 max-sm:pt-2 @2xl:mt-0" : "mt-auto")}
        >
          <time dateTime={publishedAt}>{formatRelativeTime(publishedAt)}</time>
          <span className={cn(list && "max-sm:hidden")}> · {post.reading_time_minutes} min de leitura</span>
        </p>
      </div>
    </article>
  );
}
