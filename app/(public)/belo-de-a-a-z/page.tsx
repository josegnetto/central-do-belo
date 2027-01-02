import type { Metadata } from "next";
import { Alphabet } from "@/components/clube/Alphabet";
import { ClubNext } from "@/components/clube/ClubNext";
import { FanBar } from "@/components/minigames/FanBar";
import { PageHeader } from "@/components/public/PageHeader";
import { ENTRIES } from "@/lib/clube/letras";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Belo de A a Z: o guia do torcedor",
  description: "Apelidos, rivais, mascote, estádio e campeonatos: tudo o que quem começou a torcer pelo Botafogo-PB precisa saber, letra por letra.",
  alternates: { canonical: "/belo-de-a-a-z" },
};

export default function BeloDeAaZPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Belo de A a Z" }]}
        label="Belo de A a Z"
        description="Começou a torcer agora? Toque numa letra."
      />
      <FanBar className="mt-7" />
      <div className="mt-5 md:mt-7">
        <Alphabet />
      </div>
      {/* O Google não toca em botões: o guia inteiro também está escrito na página. */}
      <details className="fold mt-10 border-y border-line">
        <summary className="flex min-h-14 items-center font-display font-bold text-ink">Ler tudo de uma vez</summary>
        <dl className="grid gap-x-10 gap-y-5 pb-8 pt-2 md:grid-cols-2">
          {ENTRIES.map((entry) => (
            <div key={entry.letter}>
              <dt className="font-display font-black text-ink">{entry.word}</dt>
              <dd className="mt-1 leading-relaxed text-ink-soft">{entry.text}</dd>
            </div>
          ))}
        </dl>
      </details>
      <ClubNext current="/belo-de-a-a-z" />
    </div>
  );
}
