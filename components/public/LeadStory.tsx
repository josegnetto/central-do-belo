import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PostListItem } from "@/lib/supabase/types";
import { getCategoryByValue } from "@/lib/constants";
import { getPostUrlPath } from "@/lib/seo";
import { formatRelativeTime } from "@/lib/format";
import { coverObjectPosition } from "@/lib/cover-framing";
import { proxiedCoverPath } from "@/lib/image-proxy";
import { cn } from "@/lib/cn";

/**
 * Corpo do título pelo tamanho do texto. Em caixa-alta e peso máximo, uma
 * manchete longa no tamanho de uma curta passaria de dez linhas no celular;
 * aqui ela diminui em vez de ser cortada — título de notícia nunca é truncado.
 */
function titleSize(title: string): string {
  if (title.length <= 55) return "text-[2.5rem] sm:text-6xl lg:text-7xl";
  if (title.length <= 90) return "text-[2rem] sm:text-5xl lg:text-6xl";
  return "text-[1.7rem] sm:text-4xl lg:text-[3.25rem]";
}

/**
 * A manchete: foto da largura da tela em preto e branco com granulação, e o
 * título em caixa-alta por cima — a mesma linguagem das peças do clube.
 *
 * O título continua sendo o `h1` da home: o texto mais importante da página é
 * uma notícia, não o nome do site. A foto volta a ter cor ao passar o mouse.
 */
export function LeadStory({ post }: { post: PostListItem }) {
  const category = getCategoryByValue(post.category);
  const href = getPostUrlPath(post);
  const publishedAt = post.published_at ?? post.created_at;

  return (
    <article className="group grain relative overflow-hidden border-b border-line bg-black">
      {post.cover_image_url ? (
        <Image
          src={proxiedCoverPath(post.cover_image_url)}
          alt=""
          fill
          priority
          sizes="100vw"
          className="ken-burns object-cover brightness-[0.8] contrast-125 grayscale transition-[filter] duration-700 group-hover:grayscale-0"
          style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
        />
      ) : null}

      {/* Escurece embaixo e à esquerda, onde fica o texto, para ele ser legível
          sobre qualquer foto. */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent" aria-hidden />

      <div className="relative z-[2] mx-auto flex min-h-[540px] max-w-6xl flex-col justify-end px-4 pb-10 pt-20 md:min-h-[600px] md:px-6 md:pb-14 lg:min-h-[640px]">
        <div className="max-w-4xl border-l-2 border-accent pl-5 md:pl-8">
          <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-soft">
            <span>Manchete</span>
            <span aria-hidden className="text-accent">
              ·
            </span>
            {/* Acima do link da matéria, que cobre o card inteiro. */}
            <Link
              href={`/${category.slug}`}
              className="relative z-10 text-accent transition-colors hover:text-accent-dark"
            >
              {category.label}
            </Link>
            <span aria-hidden className="text-accent">
              ·
            </span>
            <time dateTime={publishedAt}>{formatRelativeTime(publishedAt)}</time>
          </p>

          <h1 className={cn("display-title mt-4 text-ink", titleSize(post.title))}>
            {/* O ::before estende o link pela manchete inteira: foto e texto
                são um alvo de toque só. */}
            <Link
              href={href}
              className="before:absolute before:inset-0 before:z-[5] before:content-['']"
            >
              {post.title}
            </Link>
          </h1>

          {post.excerpt ? (
            <p className="mt-5 hidden max-w-2xl text-base leading-relaxed text-ink-soft sm:block md:text-lg">
              {post.excerpt}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span
              aria-hidden
              className="eyebrow inline-flex items-center gap-2 bg-accent-deep px-6 py-3.5 text-white transition-colors duration-300 group-hover:bg-accent"
            >
              Ler matéria
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <span className="text-xs text-muted">{post.reading_time_minutes} min de leitura</span>
          </div>
        </div>
      </div>
    </article>
  );
}
