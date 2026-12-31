import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { toView } from "@/components/football/calendar/view";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { NextMatchCard } from "@/components/football/NextMatchCard";
import { SampleDataNotice } from "@/components/football/Notices";
import { TeamCrest } from "@/components/football/TeamCrest";
import { LineupBuilderLoader } from "@/components/lineup/LineupBuilderLoader";
import { PageHeader } from "@/components/public/PageHeader";
import { competitionLine, getFixtures, getVotingFixture, kickoffLine, type Fixture } from "@/lib/football";
import { getSquad } from "@/lib/football/squad";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Monte sua escalação",
  description:
    "Escolha a formação e os 11 do Botafogo-PB para o próximo jogo, compartilhe nas redes e participe da escalação da torcida.",
  alternates: { canonical: "/escalacao" },
};

/** O jogo desta escalação: cartão ao lado do título no computador; no celular, uma linha, para o campo subir. */
function ForMatch({ fixture }: { fixture: Fixture }) {
  return (
    <>
      <NextMatchCard view={toView(fixture)} className="hidden w-[21rem] py-4 lg:block">
        <p className="mt-4 border-t border-line pt-3 text-center text-sm text-ink-soft">
          Envios abertos até o apito inicial
        </p>
      </NextMatchCard>

      <Link
        href={`/jogo/${fixture.id}`}
        className="stripes flex items-center gap-3 border border-line px-4 py-3 lg:hidden"
      >
        <span className="flex shrink-0 gap-1.5">
          <TeamCrest team={fixture.home} size="md" />
          <TeamCrest team={fixture.away} size="md" />
        </span>
        <span className="min-w-0 flex-1 text-sm leading-snug">
          <span className="block font-display font-bold text-ink">
            {fixture.home.name} × {fixture.away.name}
          </span>
          <span className="mt-0.5 block text-ink-soft">
            {kickoffLine(fixture)}{" "}
            <KickoffStatus
              kickoff={fixture.kickoff}
              timeTbd={fixture.timeTbd}
              className="font-semibold text-accent"
            />
          </span>
        </span>
      </Link>
    </>
  );
}

export default async function EscalacaoPage() {
  const [fixtures, squad] = await Promise.all([getFixtures(), getSquad()]);
  const fixture = getVotingFixture(fixtures);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Monte sua escalação" }]}
        label="Monte sua escalação"
        description="Escolha a formação e os 11 que você colocaria em campo. Compartilhe nas redes e envie para o CDB: a mais votada vira a escalação da torcida."
      >
        {fixture ? <ForMatch fixture={fixture} /> : null}
      </PageHeader>

      <SampleDataNotice className="mt-8" />

      {fixture && squad.length >= 11 ? (
        <div className="mt-8 md:mt-10">
          <LineupBuilderLoader
            match={{
              fixtureId: fixture.id,
              matchLine: `${fixture.home.name} × ${fixture.away.name}`,
              details: `${competitionLine(fixture)} · ${kickoffLine(fixture)}`,
            }}
            squad={squad}
          />
        </div>
      ) : (
        <section className="stripes mt-8 border border-line px-5 py-8 md:mt-10 md:px-10 md:py-12">
          <h2 className="display-title max-w-xl text-3xl text-ink md:text-5xl">
            {fixture ? "O elenco está sendo atualizado" : "O próximo jogo ainda não foi marcado"}
            <span className="text-accent">.</span>
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft md:text-base">
            {fixture
              ? "Assim que a lista de jogadores do Belo estiver completa, você monta o time aqui."
              : "Assim que a data da próxima partida do Belo sair, a escalação abre aqui."}
          </p>
          <Link href={fixture ? "/mercado" : "/calendario"} className="btn btn-solid mt-6">
            {fixture ? "Ver o elenco" : "Ver o calendário"}
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        </section>
      )}
    </div>
  );
}
