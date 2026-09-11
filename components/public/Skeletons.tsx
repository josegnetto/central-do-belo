import { cn } from "@/lib/cn";

/**
 * Esqueletos de carregamento das páginas que dependem do banco.
 *
 * Todos espelham as medidas do conteúdo real que vão substituir: a ideia é que
 * a página apareça inteira de imediato e o conteúdo entre exatamente onde o
 * esqueleto estava, sem salto de layout. Por isso as alturas e larguras aqui
 * acompanham as classes dos componentes de verdade — se um deles mudar de
 * proporção, o esqueleto correspondente precisa mudar junto.
 */
function Block({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-sm", className)} aria-hidden />;
}

/** Linha de manchete compacta (coluna "Destaques" da home). */
function HeadlineRowSkeleton() {
  return (
    <div className="flex gap-3 py-4">
      <Block className="h-16 w-24 shrink-0 sm:h-[4.5rem] sm:w-28" />
      <div className="min-w-0 flex-1 space-y-2">
        <Block className="h-2.5 w-16" />
        <Block className="h-3.5 w-full" />
        <Block className="h-3.5 w-4/5" />
        <Block className="h-2.5 w-14" />
      </div>
    </div>
  );
}

/** Card de publicação, como o usado nas grades de listagem. */
function PostCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border border-line">
      <Block className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Block className="h-4 w-24 rounded-full" />
        <Block className="h-4 w-full" />
        <Block className="h-4 w-3/4" />
        <Block className="h-3 w-32" />
      </div>
    </div>
  );
}

/** Grade de publicações: categorias, "todas as publicações" e busca. */
export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-label="Carregando publicações"
    >
      {Array.from({ length: count }, (_, index) => (
        <PostCardSkeleton key={index} />
      ))}
    </div>
  );
}

/** Página de uma publicação: título, ficha, capa e corpo do texto. */
export function ArticleSkeleton() {
  return (
    <div role="status" aria-label="Carregando publicação">
      <Block className="h-3 w-56 max-w-full" />
      <Block className="mt-3 h-6 w-28 rounded-full" />

      <div className="mt-3 space-y-2">
        <Block className="h-8 w-full md:h-10" />
        <Block className="h-8 w-3/4 md:h-10" />
      </div>

      <div className="mt-4 space-y-2">
        <Block className="h-5 w-full" />
        <Block className="h-5 w-2/3" />
      </div>

      {/* Assinatura à esquerda e botões de compartilhar à direita, como na ficha real. */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-line py-3">
        <Block className="h-4 w-72 max-w-full" />
        <Block className="h-8 w-44" />
      </div>

      <Block className="mt-6 aspect-[16/9] w-full" />

      <div className="mt-8 space-y-3">
        <Block className="h-4 w-full" />
        <Block className="h-4 w-full" />
        <Block className="h-4 w-5/6" />
        <Block className="h-4 w-full" />
        <Block className="h-4 w-3/4" />
      </div>
    </div>
  );
}

/** Home: manchete, coluna de destaques e grade das últimas. */
export function HomeSkeleton() {
  return (
    <div role="status" aria-label="Carregando publicações">
      <section className="border-b border-line py-6 md:py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Block className="aspect-[16/9] w-full rounded-md lg:aspect-[21/9]" />
            <div className="mt-4 space-y-3">
              <Block className="h-3 w-20" />
              <Block className="h-7 w-11/12 md:h-9" />
              <Block className="h-7 w-3/5 md:h-9" />
              <Block className="h-4 w-full" />
              <Block className="h-4 w-2/3" />
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="mb-1 border-b-2 border-accent pb-2">
              <Block className="h-4 w-28" />
            </div>
            <div className="divide-y divide-line">
              <HeadlineRowSkeleton />
              <HeadlineRowSkeleton />
              <HeadlineRowSkeleton />
              <HeadlineRowSkeleton />
            </div>
          </aside>
        </div>
      </section>

      <div className="pb-12 pt-6">
        <div className="mb-1 flex items-center justify-between gap-3 border-b-2 border-accent pb-2">
          <Block className="h-4 w-44" />
          <Block className="h-4 w-20" />
        </div>
        <PostGridSkeleton count={3} />
      </div>
    </div>
  );
}
