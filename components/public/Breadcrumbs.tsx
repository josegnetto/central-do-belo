import Link from "@/components/ui/SiteLink";
import { ChevronRight } from "lucide-react";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Trilha de navegação. Por padrão também publica o BreadcrumbList (JSON-LD),
 * que o Google usa para mostrar a trilha nos resultados. A página da matéria
 * monta o próprio e passa `jsonLd={false}` para não duplicar.
 */
export function Breadcrumbs({ items, jsonLd = true }: { items: Crumb[]; jsonLd?: boolean }) {
  return (
    <nav aria-label="breadcrumb" className="flex items-center gap-1 text-xs text-muted">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildBreadcrumbJsonLd(items.map((i) => ({ label: i.label, path: i.href })))),
          }}
        />
      ) : null}
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-1">
          {index > 0 ? <ChevronRight className="h-3 w-3" /> : null}
          {item.href ? (
            <Link href={item.href} className="hover:text-accent transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink-soft">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
