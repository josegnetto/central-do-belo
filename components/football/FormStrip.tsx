import { RESULT_LABEL, RESULT_TONE } from "@/components/football/result-style";
import type { FormResult } from "@/lib/football/types";
import { cn } from "@/lib/cn";

/** Um resultado num quadradinho: V, E ou D, na cor dele. */
export function ResultSquare({ result, className }: { result: FormResult; className?: string }) {
  return (
    <span
      aria-hidden
      title={RESULT_LABEL[result]}
      className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] font-display text-[0.65rem] font-bold leading-none",
        RESULT_TONE[result],
        className,
      )}
    >
      {result}
    </span>
  );
}

/** Os últimos resultados, do mais antigo para o mais recente. */
export function FormStrip({ form, className }: { form: FormResult[]; className?: string }) {
  if (form.length === 0) return <span className="text-muted">—</span>;
  return (
    <span className={cn("flex items-center gap-1", className)}>
      {form.map((result, index) => (
        <ResultSquare key={index} result={result} />
      ))}
      <span className="sr-only">{form.map((result) => RESULT_LABEL[result].toLowerCase()).join(", ")}</span>
    </span>
  );
}
