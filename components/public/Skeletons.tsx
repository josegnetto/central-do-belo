import { cn } from "@/lib/cn";
import { CardRail } from "@/components/ui/CardRail";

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

/** Destaque numerado da faixa abaixo da manchete. */
function HeadlineSkeleton() {
  return (
    <div className="border-t-2 border-line pt-4">
      <Block className="aspect-[16/9] w-full rounded-none" />
      <Block className="mt-4 h-3 w-24" />
      <Block className="mt-3 h-4 w-full" />
      <Block className="mt-2 h-4 w-4/5" />
      <Block className="mt-4 h-3 w-16" />
    </div>
  );
}

/** Card de publicação, como o usado nas grades de listagem. */
function PostCardSkeleton() {
  return (
    <div className="overflow-hidden border border-line">
      <Block className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-2.5 p-5">
        <Block className="h-3 w-24" />
        <Block className="h-4 w-full" />
        <Block className="h-4 w-3/4" />
        <Block className="h-3 w-32" />
      </div>
    </div>
  );
}

/** Lista de uma editoria e "todas as publicações": uma grande, duas ao lado e a grade (ver PostList). */
export function PostListSkeleton() {
  return (
    <div
      className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-10 lg:grid-cols-6"
      role="status"
      aria-label="Carregando publicações"
    >
      <div className="flex flex-col sm:col-span-2 sm:border sm:border-line lg:col-span-4 lg:row-span-2">
        <Block className="aspect-[16/10] w-full rounded-none lg:aspect-auto lg:min-h-80 lg:flex-1" />
        <div className="space-y-3 pt-5 sm:p-6">
          <Block className="h-7 w-full" />
          <Block className="h-7 w-2/3" />
          <Block className="h-4 w-4/5" />
        </div>
      </div>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="lg:col-span-2">
          <div className="max-sm:hidden">
            <PostCardSkeleton />
          </div>
          <RowSkeleton className="sm:hidden" />
        </div>
      ))}
    </div>
  );
}

/** Publicação em linha: título à esquerda, foto pequena à direita (lista no celular, busca). */
function RowSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex gap-4", className)}>
      <div className="flex-1 space-y-2.5">
        <Block className="h-4 w-full" />
        <Block className="h-4 w-3/4" />
        <Block className="h-3 w-24" />
      </div>
      <Block className="aspect-[4/3] w-[7.25rem] shrink-0 rounded-none" />
    </div>
  );
}

/** Resultados da busca, em linhas. */
export function SearchSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Buscando">
      {Array.from({ length: 4 }, (_, index) => (
        <RowSkeleton key={index} />
      ))}
    </div>
  );
}

/** Página de uma publicação: título, assinatura, capa e texto, com a coluna lateral no computador. */
export function ArticleSkeleton() {
  return (
    <div role="status" aria-label="Carregando publicação">
      <Block className="h-3 w-40" />

      <div className="mt-6 border-b border-line pb-5">
        <Block className="h-3 w-24" />
        <div className="mt-4 max-w-[58rem] space-y-2.5">
          <Block className="h-8 w-full md:h-11" />
          <Block className="h-8 w-3/4 md:h-11" />
        </div>
        <Block className="mt-5 h-5 w-full max-w-3xl" />
        <Block className="mt-6 h-4 w-72 max-w-full" />
        <Block className="mt-5 h-11 w-full lg:hidden" />
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
        <div>
          <Block className="aspect-[16/9] w-full rounded-none" />
          <div className="mt-8 space-y-3 lg:pl-[5.25rem]">
            <Block className="h-4 w-full" />
            <Block className="h-4 w-full" />
            <Block className="h-4 w-5/6" />
            <Block className="h-4 w-full" />
            <Block className="h-4 w-3/4" />
          </div>
        </div>
        <Block className="h-72 w-full rounded-none max-lg:hidden" />
      </div>
    </div>
  );
}

/** Home: manchete da largura da tela, faixa de destaques e primeira editoria. */
export function HomeSkeleton() {
  return (
    <div role="status" aria-label="Carregando publicações">
      <div className="border-b border-line bg-paper-muted/40">
        <div className="mx-auto flex min-h-[520px] max-w-6xl flex-col justify-end px-4 pb-10 pt-20 md:min-h-[560px] md:px-6 md:pb-14 lg:min-h-[580px]">
          <div className="max-w-4xl border-l-2 border-accent pl-5 md:pl-8">
            <Block className="h-8 w-24 rounded-none" />
            <Block className="mt-5 h-10 w-full md:h-14" />
            <Block className="mt-3 h-10 w-4/5 md:h-14" />
            <Block className="mt-3 h-10 w-3/5 md:h-14" />
            <Block className="mt-7 h-12 w-44 rounded-none" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="py-10 md:py-12">
          <CardRail columns={4}>
            {Array.from({ length: 4 }, (_, index) => (
              <HeadlineSkeleton key={index} />
            ))}
          </CardRail>
        </div>

        <div className="border-t border-line py-12 md:py-16">
          <div className="border-l-2 border-accent pl-5 md:pl-7">
            <Block className="h-10 w-64 max-w-full md:h-12" />
            <Block className="mt-4 h-3 w-72 max-w-full" />
          </div>
          <CardRail className="mt-8">
            {Array.from({ length: 3 }, (_, index) => (
              <PostCardSkeleton key={index} />
            ))}
          </CardRail>
        </div>
      </div>
    </div>
  );
}
