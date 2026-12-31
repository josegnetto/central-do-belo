import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/ui/SiteLink";
import { cn } from "@/lib/cn";

/** Primeira, última e as vizinhas da atual; `null` marca o salto ("…"). */
function pagesToShow(page: number, total: number): (number | null)[] {
  const shown = Array.from({ length: total }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === total || Math.abs(n - page) <= 1,
  );
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [null, n] : [n]));
}

/** Navegação entre as páginas de uma lista, da mais recente para a mais antiga. */
export function Pager({ path, page, totalPages }: { path: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n === 1 ? path : `${path}?page=${n}`);

  return (
    <nav aria-label="Páginas" className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6 md:mt-10">
      <span className="flex flex-1">
        {page > 1 ? (
          <Link href={href(page - 1)} rel="prev" className="btn btn-line">
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Mais recentes
          </Link>
        ) : null}
      </span>

      <p className="text-sm text-muted sm:hidden">
        {page} de {totalPages}
      </p>
      <ol className="flex items-center gap-2 max-sm:hidden">
        {pagesToShow(page, totalPages).map((n, index) => (
          <li key={index}>
            {n === null ? (
              <span className="px-1 text-muted">…</span>
            ) : (
              <Link
                href={href(n)}
                aria-label={`Página ${n}`}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  "kicker flex h-11 w-11 items-center justify-center border transition-colors duration-300",
                  n === page
                    ? "border-accent-deep bg-accent-deep text-white"
                    : "border-line text-ink-soft hover:border-ink-soft hover:text-ink",
                )}
              >
                {n}
              </Link>
            )}
          </li>
        ))}
      </ol>

      <span className="flex flex-1 justify-end">
        {page < totalPages ? (
          <Link href={href(page + 1)} rel="next" className="btn btn-solid">
            Mais antigas
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        ) : null}
      </span>
    </nav>
  );
}
