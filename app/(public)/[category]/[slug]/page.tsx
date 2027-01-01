import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import { getCategoryBySlug, resolveByline } from "@/lib/constants";
import { getPostBySlug, getRelatedPosts } from "@/lib/posts";
import { renderTiptapContent } from "@/lib/tiptap-render";
import {
  buildBreadcrumbJsonLd,
  buildNewsArticleJsonLd,
  getPostAbsoluteUrl,
  getSiteUrl,
} from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { coverObjectPosition, stripCoverFraming } from "@/lib/cover-framing";
import { proxiedCoverAbsoluteUrl, proxiedCoverPath } from "@/lib/image-proxy";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { ArticleAside } from "@/components/public/ArticleAside";
import { ArticleTools, ShareInvite } from "@/components/public/ArticleTools";
import { ReadNext } from "@/components/public/ReadNext";
import { AdSlot } from "@/components/public/AdSlot";
import { ArticleSkeleton } from "@/components/public/Skeletons";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: categorySlug, slug } = await params;
  const category = getCategoryBySlug(categorySlug);
  // Dito aqui, antes de a página começar a sair, o endereço responde 404 de
  // verdade; dentro do artigo, já seria um 200 com o aviso no meio.
  if (!category) notFound();

  const post = await getPostBySlug(category.value, slug);
  if (!post) notFound();

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || undefined;
  const url = getPostAbsoluteUrl(post);
  const coverUrl = post.cover_image_url
    ? proxiedCoverAbsoluteUrl(stripCoverFraming(post.cover_image_url), getSiteUrl())
    : null;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images: coverUrl ? [{ url: coverUrl }] : undefined,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: coverUrl ? [coverUrl] : undefined,
    },
  };
}

/**
 * Aqui a publicação inteira depende do banco, então o artigo todo entra por
 * streaming — o cabeçalho do site aparece na hora e o esqueleto segura o
 * espaço do texto até a consulta voltar.
 */
async function Article({ categorySlug, slug }: { categorySlug: string; slug: string }) {
  const category = getCategoryBySlug(categorySlug);
  if (!category) notFound();

  const post = await getPostBySlug(category.value, slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post);
  const html = renderTiptapContent(post.content);
  const byline = resolveByline(post.author_name);
  const shared = { url: getPostAbsoluteUrl(post), title: post.title };

  const jsonLd = buildNewsArticleJsonLd(post);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { label: "Início", path: "/" },
    { label: category.label, path: `/${category.slug}` },
    { label: post.title },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Breadcrumbs
        jsonLd={false}
        items={[
          { label: "Início", href: "/" },
          { label: category.label, href: `/${category.slug}` },
          { label: "Matéria" },
        ]}
      />

      <header className="rise-in mt-6 border-b border-line pb-5">
        <Link
          href={`/${category.slug}`}
          className="kicker inline-flex items-center gap-2 text-accent transition-colors hover:text-accent-dark"
        >
          <span aria-hidden className="h-3 w-0.5 bg-accent" />
          {category.label}
        </Link>

        <h1 className="mt-3 max-w-[58rem] text-balance text-[1.9rem] font-extrabold leading-[1.1] tracking-tight text-ink md:text-5xl md:leading-[1.05]">
          {post.title}
        </h1>

        {post.excerpt ? (
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-soft md:text-xl">{post.excerpt}</p>
        ) : null}

        <p className="mt-6 text-sm leading-relaxed text-muted">
          <span className="max-sm:block">
            Por{" "}
            {byline.isDefault ? (
              <Link
                href="/politica-editorial"
                className="font-semibold text-ink-soft transition-colors hover:text-accent"
              >
                {byline.name}
              </Link>
            ) : (
              <span className="font-semibold text-ink-soft">{byline.name}</span>
            )}
          </span>
          <span className="max-sm:hidden"> · </span>
          {formatDate(post.published_at ?? post.created_at)} · {post.reading_time_minutes} min de leitura
        </p>
        <ArticleTools {...shared} className="mt-5 lg:hidden" />
      </header>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
        <div className="min-w-0">
          {post.cover_image_url ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-paper-muted">
              <Image
                src={proxiedCoverPath(post.cover_image_url)}
                alt={post.title}
                fill
                sizes="(min-width: 1024px) 760px, 100vw"
                className="object-cover"
                style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
                priority
              />
            </div>
          ) : null}

          <div className="mt-8 lg:grid lg:grid-cols-[2.75rem_minmax(0,1fr)] lg:gap-10">
            <div className="max-lg:hidden">
              <ArticleTools {...shared} vertical className="sticky top-28" />
            </div>
            <div className="min-w-0">
              <div
                className="article-body prose prose-lg max-w-none prose-headings:font-display prose-headings:font-extrabold prose-a:text-accent"
                dangerouslySetInnerHTML={{ __html: html }}
              />
              <ShareInvite {...shared} />
            </div>
          </div>

          <div className="mt-10">
            <AdSlot slot="article-bottom" className="min-h-24" />
          </div>

          <ReadNext posts={related} />
        </div>

        <Suspense fallback={null}>
          <ArticleAside post={post} shown={related.map(({ id }) => id)} />
        </Suspense>
      </div>
    </>
  );
}

export default async function PostPage({ params }: PageProps) {
  const { category: categorySlug, slug } = await params;

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <Suspense fallback={<ArticleSkeleton />}>
        <Article categorySlug={categorySlug} slug={slug} />
      </Suspense>
    </article>
  );
}
