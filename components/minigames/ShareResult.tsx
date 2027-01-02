import { Send } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cn } from "@/lib/cn";

/** Manda o resultado no WhatsApp ou copia. Nunca conta a resposta. */
export function ShareResult({ path, text, className }: { path: string; text: string; className?: string }) {
  const message = `${text}\nhttps://centraldobelo.com.br${path}`;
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
