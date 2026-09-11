import { cn } from "@/lib/cn";

/**
 * Estrutura da home desenhada enquanto as publicações ainda estão sendo
 * buscadas no banco.
 *
 * As medidas espelham as do conteúdo real (manchete, destaques e grade) de
 * propósito: o que entra depois ocupa exatamente o mesmo espaço, então a
 * página não dá aquele salto de layout quando as notícias chegam.
 */
function Block({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-sm", className)} aria-hidden />;
}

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

function CardSkeleton() {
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

export function HomeSkeleton() {
  return (
    <div
      // Anuncia o carregamento para leitores de tela sem despejar a estrutura
      // visual inteira neles.
      role="status"
      aria-label="Carregando publicações"
    >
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
        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </div>
  );
}
