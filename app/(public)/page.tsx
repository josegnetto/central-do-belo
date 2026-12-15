import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { getHomePosts } from "@/lib/posts";
import { PostCard } from "@/components/public/PostCard";
import { HeroCarousel, type HeroSlide } from "@/components/public/HeroCarousel";
import { Headline } from "@/components/public/Headline";
import { AdSlot } from "@/components/public/AdSlot";
import { WelcomeStrip } from "@/components/public/WelcomeStrip";
import { HomeSkeleton } from "@/components/public/Skeletons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import {
  CATEGORIES,
  SITE_DESCRIPTION,
  SITE_NAME,
  getCategoryByValue,
  type CategoryDefinition,
} from "@/lib/constants";
import type { PostListItem } from "@/lib/supabase/types";
import { buildWebSiteJsonLd, getPostUrlPath } from "@/lib/seo";
import { formatRelativeTime } from "@/lib/format";
import { coverObjectPosition } from "@/lib/cover-framing";
import { proxiedCoverPath } from "@/lib/image-proxy";

export const revalidate = 60;

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const HERO_SIZE = 4;
const RAIL_SIZE = 4;
const POSTS_PER_SECTION = 3;

function toHeroSlide(post: PostListItem): HeroSlide {
  const category = getCategoryByValue(post.category);
  const publishedAt = post.published_at ?? post.created_at;
  return {
    id: post.id,
    href: getPostUrlPath(post),
    title: post.title,
    excerpt: post.excerpt,
    categoryLabel: category.label,
    categoryHref: `/${category.slug}`,
    publishedAt,
    relativeTime: formatRelativeTime(publishedAt),
    readingMinutes: post.reading_time_minutes,
    imageSrc: post.cover_image_url ? proxiedCoverPath(post.cover_image_url) : null,
    imagePosition: coverObjectPosition(post.cover_image_url),
  };
}

function WebSiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebSiteJsonLd()) }}
    />
  );
}

function EditoriaSection({ category, posts }: { category: CategoryDefinition; posts: PostListItem[] }) {
  return (
    <section className="border-t border-line py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <SectionTitle eyebrow="Editoria" label={category.label} description={category.description} />
        <Link
          href={`/${category.slug}`}
          className="eyebrow group inline-flex items-center gap-2 text-accent transition-colors hover:text-accent-dark"
        >
          Ver tudo
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="rise-in-stagger mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}

/**
 * O feed fica num componente à parte para que só ele espere o banco: o
 * cabeçalho e o filete são enviados ao navegador na hora, e as notícias entram
 * em seguida por streaming, no lugar do esqueleto.
 */
async function HomeFeed() {
  const posts = await getHomePosts();

  if (posts.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center md:px-6">
        <h1 className="text-2xl font-bold text-ink">{SITE_NAME}</h1>
        <p className="mt-3 text-muted">
          Nenhuma publicação ainda. Assim que o primeiro conteúdo for publicado, ele aparece aqui.
        </p>
      </div>
    );
  }

  const hero = posts.slice(0, HERO_SIZE);
  const rest = posts.slice(HERO_SIZE);
  const rail = rest.slice(0, RAIL_SIZE);
  const shown = new Set([...hero, ...rail].map((post) => post.id));

  // Cada editoria mostra as próximas publicações dela que ainda não apareceram
  // na manchete nem nos destaques. Só ganha seção própria quem tem material
  // para fechar a linha: uma seção com um card só deixa dois terços da largura
  // vazios. As publicações das editorias que ficaram de fora vão para a grade
  // final, em vez de sumirem da home.
  const candidates = CATEGORIES.map((category) => ({
    category,
    posts: rest
      .filter((post) => post.category === category.value && !shown.has(post.id))
      .slice(0, POSTS_PER_SECTION),
  }));
  const sections = candidates.filter((section) => section.posts.length === POSTS_PER_SECTION);
  const remaining = candidates
    .filter((section) => section.posts.length < POSTS_PER_SECTION)
    .flatMap((section) => section.posts)
    .sort((a, b) => ((b.published_at ?? b.created_at) > (a.published_at ?? a.created_at) ? 1 : -1));
  // Só linhas completas: a grade final existe para não perder conteúdo, não
  // para repetir o vazio que a regra acima evita. O que sobra continua a um
  // clique, na página da editoria e em "Todas as publicações".
  const leftovers = remaining.slice(
    0,
    Math.floor(remaining.length / POSTS_PER_SECTION) * POSTS_PER_SECTION,
  );

  return (
    <>
      <HeroCarousel slides={hero.map(toHeroSlide)} />

      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {rail.length > 0 ? (
          <section aria-label="Destaques" className="py-10 md:py-12">
            {/* No celular a faixa rola de lado, como um carrossel; do tablet
                para cima vira grade. */}
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-4">
              {rail.map((post, index) => (
                <div key={post.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] md:w-auto">
                  <Headline post={post} position={index + 1} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="pb-10">
          <AdSlot slot="home-top" className="min-h-24" />
        </div>

        {sections.map(({ category, posts: sectionPosts }) => (
          <EditoriaSection key={category.value} category={category} posts={sectionPosts} />
        ))}

        {leftovers.length > 0 ? (
          <section className="border-t border-line py-12 md:py-16">
            <SectionTitle eyebrow="Continue lendo" label="Mais publicações" />
            <div className="rise-in-stagger mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {leftovers.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="border-t border-line py-12 text-center">
          <Link
            href="/publicacoes"
            className="eyebrow group inline-flex items-center gap-2 border border-line px-7 py-4 text-ink transition-colors duration-300 hover:border-accent hover:text-accent"
          >
            Todas as publicações
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <div>
      <WebSiteJsonLd />
      <WelcomeStrip />

      <Suspense fallback={<HomeSkeleton />}>
        <HomeFeed />
      </Suspense>
    </div>
  );
}
