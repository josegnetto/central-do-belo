import { cn } from "@/lib/cn";

/** O cartão do juiz. */
export function CardIcon({ type, className }: { type: "amarelo" | "vermelho"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block h-4 w-3 shrink-0 rounded-[2px]",
        type === "amarelo" ? "bg-amber-400" : "bg-red-600 ring-1 ring-white/30",
        className,
      )}
    />
  );
}
