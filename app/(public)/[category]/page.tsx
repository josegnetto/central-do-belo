import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORIES, getCategoryBySlug } from "@/lib/constants";
import { getPostsByCategory } from "@/lib/posts";
import { AdSlot } from "@/components/public/AdSlot";
import { EditoriaNav } from "@/components/public/EditoriaNav";
import { PageHeader } from "@/components/public/PageHeader";
import { PostFeed, type PageParam } from "@/components/public/PostFeed";
import { PostListSkeleton } from "@/components/public/Skeletons";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ category: string }>;
  searchParams: PageParam;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);
  if (!category) return {};
  return {
    title: category.label,
    description: category.seoDescription ?? category.description,
    alternates: { canonical: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);
  if (!category) notFound();
  const path = `/${category.slug}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: category.label }]}
        label={category.label}
        description={category.description}
      >
        <EditoriaNav current={path} />
      </PageHeader>

      <Suspense fallback={<PostListSkeleton />}>
        <PostFeed
          path={path}
          searchParams={searchParams}
          load={(page) => getPostsByCategory(category.value, page)}
          showCategory={false}
        />
      </Suspense>

      <div className="mt-12">
        <AdSlot slot="category-bottom" className="min-h-24" />
      </div>
    </div>
  );
}
