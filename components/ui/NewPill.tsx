import { cn } from "@/lib/cn";

/** Selo "Novo" para anunciar as páginas de jogos e tabela. */
export function NewPill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-accent-deep px-2 py-0.5 font-display text-[0.65rem] font-bold leading-none text-white",
        className,
      )}
    >
      Novo
    </span>
  );
}
