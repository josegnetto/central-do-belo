import { Breadcrumbs, type Crumb } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn } from "@/lib/cn";

/**
 * Abertura das páginas internas: trilha, título grande com o ponto vermelho e,
 * do notebook para cima, o que a página tiver de mais útil no lado direito, que
 * antes ficava vazio (as competições na Tabela, o próximo jogo na Escalação...).
 */
export function PageHeader({
  crumbs,
  label,
  description,
  period = true,
  children,
  className,
}: {
  crumbs: Crumb[];
  label: string;
  description?: React.ReactNode;
  period?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={className}>
      <Breadcrumbs items={crumbs} />
      <div className={cn("mt-6 flex flex-col gap-7", children && "lg:flex-row lg:items-end lg:justify-between lg:gap-12")}>
        <SectionTitle as="h1" label={label} description={description} period={period} className="min-w-0" />
        {children ? <div className="min-w-0 lg:shrink-0">{children}</div> : null}
      </div>
    </header>
  );
}
