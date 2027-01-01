import Link from "@/components/ui/SiteLink";
import { Check } from "lucide-react";

/** A tela de "deu certo", igual para o jogo e para a planilha. */
export function Saved({ text }: { text: string }) {
  return (
    <div role="status" className="swap-in mt-10 flex flex-col items-center border-y border-line px-4 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-deep">
        <Check aria-hidden className="h-7 w-7 text-white" strokeWidth={3} />
      </span>
      <p className="mt-5 text-2xl font-bold text-ink">Pronto, está salvo</p>
      <p className="mt-2 max-w-md text-ink-soft">{text}</p>
      <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:flex-row">
        <Link href="/admin/estatisticas" className="btn btn-solid">
          Voltar às estatísticas
        </Link>
        <Link href="/estatisticas" target="_blank" className="btn btn-line">
          Ver no site
        </Link>
      </div>
    </div>
  );
}
