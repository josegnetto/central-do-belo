import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { BallOut } from "@/components/public/BallOut";
import { SearchBox } from "@/components/public/SearchBox";
import { Shortcuts } from "@/components/public/Shortcuts";
import { SectionTitle } from "@/components/ui/SectionTitle";
import Link from "@/components/ui/SiteLink";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <BallOut />

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="min-w-0">
          <SectionTitle
            as="h1"
            label="Bola pra fora"
            period
            description="Esta página não existe ou a matéria saiu do ar. Procure pelo assunto, ou recomece o jogo pelo início."
          />
          <SearchBox large className="mt-8" />
          <Link href="/" className="btn btn-line mt-4">
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Voltar para o início
          </Link>
        </div>

        <section>
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Ou vá direto</h2>
          <Shortcuts />
        </section>
      </div>
    </div>
  );
}
