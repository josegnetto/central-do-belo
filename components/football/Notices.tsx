import { Info } from "lucide-react";
import { IS_SAMPLE_DATA } from "@/lib/football";
import { cn } from "@/lib/cn";

export { NewPill } from "@/components/ui/NewPill";

/**
 * Aviso de que os jogos e a classificação são de exemplo. Some sozinho quando
 * `IS_SAMPLE_DATA` virar `false`, com a API-Football no ar.
 */
export function SampleDataNotice({ className }: { className?: string }) {
  if (!IS_SAMPLE_DATA) return null;
  return (
    <p
      role="note"
      className={cn(
        "flex items-start gap-2.5 border border-dashed border-line bg-paper-muted/60 px-4 py-3 text-sm text-ink-soft",
        className,
      )}
    >
      <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <span>
        <strong className="text-ink">Dados de exemplo.</strong> Jogos, placares e classificação desta
        prévia são fictícios e servem só para mostrar como a página vai ficar. Os dados oficiais entram
        em breve.
      </span>
    </p>
  );
}
