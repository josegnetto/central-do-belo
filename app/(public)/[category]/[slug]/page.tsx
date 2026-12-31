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
import { ShareButtons } from "@/components/public/ShareButtons";
import { RelatedPosts } from "@/components/public/RelatedPosts";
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

      <div className="rise-in">
        <Breadcrumbs
          jsonLd={false}
          items={[
            { label: "Início", href: "/" },
            { label: category.label, href: `/${category.slug}` },
            { label: post.title },
          ]}
        />

        <Link
          href={`/${category.slug}`}
          className="kicker mt-6 inline-flex items-center gap-2 text-accent transition-colors hover:text-accent-dark"
        >
          <span aria-hidden className="h-3 w-0.5 bg-accent" />
          {category.label}
        </Link>

        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink md:text-[2.75rem] md:leading-[1.1]">
          {post.title}
        </h1>

        {post.excerpt ? <p className="mt-4 text-lg text-muted">{post.excerpt}</p> : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-line py-3 text-sm text-muted">
          <span>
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
            )}{" "}
            · {formatDate(post.published_at ?? post.created_at)} · {post.reading_time_minutes} min de
            leitura
          </span>
          <ShareButtons url={getPostAbsoluteUrl(post)} title={post.title} />
        </div>

        {post.cover_image_url ? (
          <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-sm">
            <Image
              src={proxiedCoverPath(post.cover_image_url)}
              alt={post.title}
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover"
              style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
              priority
            />
          </div>
        ) : null}

        <div
          className="article-body prose prose-lg mt-8 max-w-none prose-headings:font-sans prose-headings:font-bold prose-a:text-accent"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>

      <div className="mt-10">
        <AdSlot slot="article-bottom" className="min-h-24" />
      </div>

      <RelatedPosts posts={related} />
    </>
  );
}

export default async function PostPage({ params }: PageProps) {
  const { category: categorySlug, slug } = await params;

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 md:px-6">
      <Suspense fallback={<ArticleSkeleton />}>
        <Article categorySlug={categorySlug} slug={slug} />
      </Suspense>
    </article>
  );
}
