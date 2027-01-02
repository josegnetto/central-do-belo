import { Send } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import type { MinigameSlug } from "@/lib/minigames/games";
import { cn } from "@/lib/cn";

/** Manda o resultado no WhatsApp ou copia. Nunca conta a resposta. */
export function ShareResult({ slug, text, className }: { slug: MinigameSlug; text: string; className?: string }) {
  const message = `${text}\nhttps://centraldobelo.com.br/minigames/${slug}`;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-solid max-sm:flex-1"
      >
        <Send aria-hidden className="h-4 w-4" />
        Mandar no WhatsApp
      </a>
      <CopyButton text={message} label="Copiar" done="Copiado" className="btn btn-line" />
    </div>
  );
}
