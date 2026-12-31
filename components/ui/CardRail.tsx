import { Children } from "react";
import { cn } from "@/lib/cn";

// Classes completas por extenso: o Tailwind só gera o que encontra escrito.
const DESKTOP_COLUMNS = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  // No tablet, os dois primeiros lado a lado e o terceiro na linha de baixo, inteira.
  "2+1": "md:grid-cols-2 md:max-lg:[&>*:last-child]:col-span-2 lg:grid-cols-3",
  4: "md:grid-cols-2 lg:grid-cols-4",
} as const;

/**
 * Lista de cards que no celular vira uma faixa de arrastar para o lado e, do
 * tablet para cima, uma grade. A faixa encaixa card a card e deixa o próximo
 * aparecendo na borda, o que mostra ao leitor que há mais para o lado.
 *
 * A faixa vaza até as bordas da tela (-mx-4) para o card cortado encostar
 * nelas, e o scroll-px-4 faz o encaixe respeitar a margem da página.
 */
export function CardRail({
  children,
  columns = 3,
  label,
  className,
}: {
  children: React.ReactNode;
  columns?: keyof typeof DESKTOP_COLUMNS;
  label?: string;
  className?: string;
}) {
  return (
    <div
      role={label ? "region" : undefined}
      aria-label={label}
      className={cn(
        "rise-in-stagger no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1",
        "md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0",
        DESKTOP_COLUMNS[columns],
        className,
      )}
    >
      {Children.toArray(children).map((child, index) => (
        <div key={index} className="w-[80%] shrink-0 snap-start sm:w-[46%] md:w-auto">
          {child}
        </div>
      ))}
    </div>
  );
}
