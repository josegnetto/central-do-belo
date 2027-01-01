import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllPosts } from "@/lib/posts";
import { AdSlot } from "@/components/public/AdSlot";
import { EditoriaNav } from "@/components/public/EditoriaNav";
import { PageHeader } from "@/components/public/PageHeader";
import { PostFeed, type PageParam } from "@/components/public/PostFeed";
import { PostListSkeleton } from "@/components/public/Skeletons";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Todas as publicações",
  description: "Todas as notícias, raio-x pré-jogo e análises pós-jogo do Botafogo-PB.",
  alternates: { canonical: "/publicacoes" },
};

export default function AllPostsPage({ searchParams }: { searchParams: PageParam }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Todas as publicações" }]}
        label="Todas as publicações"
        description="Notícias, raio-x e análises, tudo em um só lugar."
      >
        <EditoriaNav current="/publicacoes" />
      </PageHeader>

      <Suspense fallback={<PostListSkeleton />}>
        <PostFeed path="/publicacoes" searchParams={searchParams} load={getAllPosts} />
      </Suspense>

      <div className="mt-12">
        <AdSlot slot="publicacoes-bottom" className="min-h-24" />
      </div>
    </div>
  );
}
