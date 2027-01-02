import type { Metadata } from "next";
import { Ballot } from "@/components/arquibancada/Ballot";
import { Stand } from "@/components/arquibancada/Stand";
import { HistoryPhoto } from "@/components/historia/HistoryPhoto";
import { ClubNext } from "@/components/clube/ClubNext";
import { FanBar } from "@/components/minigames/FanBar";
import { PageHeader } from "@/components/public/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getPolls } from "@/lib/arquibancada/data";
import { cn } from "@/lib/cn";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Arquibancada: a pergunta da semana",
  description: "Uma pergunta por semana para a torcida do Botafogo-PB. Vote sem cadastro e veja na hora o que a arquibancada pensa.",
  alternates: { canonical: "/arquibancada" },
};

export default async function ArquibancadaPage() {
  const [open, ...past] = (await getPolls()) ?? [];
  const closed = past.filter((poll) => poll.counts.some(Boolean));
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Arquibancada" }]}
        label="Arquibancada"
        description="Toda semana, uma pergunta. Quem responde é a torcida."
      />
      <FanBar className="mt-7" />
      <div className="mt-9 md:mt-14">
        {open ? (
          <>
            <Ballot key={open.id} poll={open} />
            <figure className="mt-12 md:mt-16">
              <div className="h-64 overflow-hidden md:h-[26rem]">
                <HistoryPhoto id="torcida-2026" sizes="(min-width: 1152px) 1104px, 130vw" lazy />
              </div>
              <figcaption className="mt-2 text-xs text-muted">A torcida do Belo na final de 2026. Foto: João Neto/Botafogo-PB.</figcaption>
            </figure>
          </>
        ) : (
          <div>
            <div className="h-[22rem] overflow-hidden md:h-[30rem]">
              <HistoryPhoto id="torcida-2026" sizes="(min-width: 1152px) 1104px, 130vw" />
            </div>
            <div className="bg-accent-deep px-5 py-6 text-white md:flex md:items-end md:justify-between md:gap-10 md:px-9 md:py-8">
              <p className="display-title text-3xl md:text-5xl">A pergunta está a caminho</p>
              <p className="mt-2 max-w-sm leading-relaxed md:mt-0">A próxima votação abre em breve. Volte daqui a pouco para dar o seu voto.</p>
            </div>
            <p className="mt-2 text-xs text-muted">A torcida do Belo na final de 2026. Foto: João Neto/Botafogo-PB.</p>
          </div>
        )}
      </div>
      {closed.length > 0 ? (
        <section aria-label="O que a torcida já decidiu" className="mt-16 md:mt-24">
          <SectionTitle label="A torcida já decidiu" period />
          <ul className={cn("mt-8 grid gap-x-12 gap-y-10", closed.length > 1 && "md:grid-cols-2")}>
            {closed.map((poll) => (
              <li key={poll.id} className="border-t border-line pt-6">
                <h3 className="font-display text-xl font-black leading-tight text-ink md:text-2xl">{poll.question}</h3>
                <Stand poll={poll} className="mt-5" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <ClubNext current="/arquibancada" />
    </div>
  );
}
