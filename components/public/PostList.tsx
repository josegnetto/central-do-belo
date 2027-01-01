import { PostCard } from "@/components/public/PostCard";
import type { PostListItem } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

/** Quantas abrem a lista: uma grande e duas ao lado. */
const OPENING = 3;

/**
 * Lista de publicações. No computador são três por fila; com `lead`, a primeira
 * abre grande com duas ao lado. A última fila nunca deixa buraco: duas dividem a
 * largura, e uma sozinha vira um card deitado de ponta a ponta. No celular a
 * lista é de linhas, para passar o olho nos títulos.
 */
export function PostList({
  posts,
  lead = false,
  showCategory = true,
  className,
}: {
  posts: PostListItem[];
  lead?: boolean;
  showCategory?: boolean;
  className?: string;
}) {
  const opens = lead && posts.length >= OPENING;
  const rows = posts.length - (opens ? OPENING : 0);
  const leftover = rows % 3;
  // No tablet são duas por fila, e a de abertura ocupa a dela inteira.
  const alone = (posts.length - (opens ? 1 : 0)) % 2 === 1;

  function cell(index: number): string {
    if (opens && index === 0) return "sm:col-span-2 lg:col-span-4 lg:row-span-2";
    const last = index === posts.length - 1;
    const inLastRow = index >= posts.length - leftover;
    return cn(
      leftover === 1 && last ? "lg:col-span-6" : leftover === 2 && inLastRow ? "lg:col-span-3" : "lg:col-span-2",
      alone && last && "sm:max-lg:col-span-2",
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 max-sm:divide-y max-sm:divide-line sm:grid-cols-2 sm:gap-6 lg:grid-cols-6",
        className,
      )}
    >
      {posts.map((post, index) => {
        const first = opens && index === 0;
        return (
          <div
            key={post.id}
            className={cn(
              "@container",
              cell(index),
              first ? "max-sm:pb-6" : "max-sm:py-5",
              // Quem abre a página entra junto; o resto sobe conforme a rolagem chega.
              index < OPENING ? "rise-in" : "reveal",
            )}
            style={index > 0 && index < OPENING ? { animationDelay: `${index * 80}ms` } : undefined}
          >
            <PostCard
              post={post}
              headingLevel="h2"
              look={first ? "lead" : "list"}
              showCategory={showCategory}
              priority={first}
            />
          </div>
        );
      })}
    </div>
  );
}
