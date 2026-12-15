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
    <div className="overflow-hidden border border-line border-t-2 border-t-accent">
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
      <Block className="mt-6 h-3 w-24" />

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
            <Block className="h-3 w-20" />
            <Block className="mt-4 h-10 w-64 max-w-full md:h-12" />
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
