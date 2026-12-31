"use client";

import { useEffect } from "react";
import { ArrowRight, RotateCw } from "lucide-react";
import { BallOut } from "@/components/public/BallOut";
import { Shortcuts } from "@/components/public/Shortcuts";
import { SectionTitle } from "@/components/ui/SectionTitle";
import Link from "@/components/ui/SiteLink";

/**
 * Tela de erro própria. Garante que uma falha pontual (Supabase fora do ar,
 * por exemplo) não vire uma página em branco sem navegação durante a análise
 * do Google.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <BallOut />

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="min-w-0">
          <SectionTitle
            as="h1"
            label="Jogo parado"
            period
            description="Não conseguimos carregar esta página. É uma falha temporária do nosso lado: tente de novo em instantes."
          />
          <div className="mt-8 flex flex-wrap gap-2">
            <button type="button" onClick={reset} className="btn btn-solid">
              <RotateCw aria-hidden className="h-4 w-4" />
              Tentar de novo
            </button>
            <Link href="/" className="btn btn-line">
              Ir para o início
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
          </div>
          <p className="mt-6 text-sm text-muted">
            Continua sem abrir?{" "}
            <Link
              href="/contato"
              className="font-semibold text-ink underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
            >
              Avise a redação
            </Link>
            .
          </p>
        </div>

        <section>
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Enquanto isso</h2>
          <Shortcuts />
        </section>
      </div>
    </div>
  );
}
