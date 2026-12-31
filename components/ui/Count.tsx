import { cn } from "@/lib/cn";

/**
 * Número que sobe de zero até o valor quando aparece (classe .count, em CSS).
 * O desenho é só para os olhos: o leitor de tela recebe o número pronto.
 */
export function Count({ value, delay = 0, className }: { value: number; delay?: number; className?: string }) {
  return (
    <span className={cn("tabular-nums", className)}>
      <span
        aria-hidden
        className="count"
        style={{ "--to": value, ...(delay > 0 && { "--wait": `${delay}ms` }) } as React.CSSProperties}
      />
      <span className="sr-only">{value}</span>
    </span>
  );
}
