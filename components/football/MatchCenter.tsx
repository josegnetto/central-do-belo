import Link from "next/link";
import { ArrowRight, CalendarDays, ListOrdered } from "lucide-react";
import {
  COMPETITIONS,
  IS_SAMPLE_DATA,
  getFixtures,
  getLastResult,
  getNextFixture,
  getStandings,
} from "@/lib/football";
import { MatchCard } from "@/components/football/MatchCard";
import { MiniStandings } from "@/components/football/StandingsTable";
import { NewPill } from "@/components/football/Notices";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CardRail } from "@/components/ui/CardRail";

/**
 * Seção "Belo em campo" da home: próximo jogo, último resultado e o recorte da
 * classificação, com atalhos para o calendário e a tabela completos. O texto de
 * abertura apresenta a novidade a quem já conhecia o site só pelas notícias.
 */
export async function MatchCenter() {
  const fixtures = await getFixtures();
  const next = getNextFixture(fixtures);
  const last = getLastResult(fixtures);
  const competitionId = next?.competition ?? last?.competition ?? "paraibano";
  const standings = await getStandings(competitionId);
  const competition = COMPETITIONS[competitionId];

  return (
    <section aria-label="Belo em campo" className="border-t border-line py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <SectionTitle label="Belo em campo" />
          <p className="mt-3 flex max-w-xl items-start gap-2 pl-5 text-sm text-muted md:pl-7">
            <NewPill className="mt-0.5 shrink-0" />
            <span>
              Agora o calendário, os resultados e a classificação do Botafogo-PB ficam aqui no site,
              atualizados a cada rodada.
              {IS_SAMPLE_DATA ? " (Prévia com dados de exemplo.)" : null}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/calendario"
            className="kicker inline-flex items-center gap-2 border border-line px-4 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
          >
            <CalendarDays aria-hidden className="h-4 w-4" />
            Calendário
          </Link>
          <Link
            href="/tabela"
            className="kicker inline-flex items-center gap-2 border border-line px-4 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
          >
            <ListOrdered aria-hidden className="h-4 w-4" />
            Tabela
          </Link>
        </div>
      </div>

      <CardRail label="Belo em campo" className="mt-8">
        {next ? <MatchCard fixture={next} kind="next" /> : null}
        {last ? <MatchCard fixture={last} kind="last" /> : null}
        <article className="flex h-full flex-col border border-line border-t-2 border-t-accent bg-paper-muted/50 p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="kicker text-accent">Classificação</h3>
            <p className="text-right text-xs text-muted">
              {competition.shortName} {competition.season}
              {standings.round > 0 ? ` · ${standings.round}ª rodada` : null}
            </p>
          </div>
          <div className="mt-4">
            <MiniStandings standings={standings} />
          </div>
          <div className="mt-auto pt-6">
            <Link
              href={competition.tablePath}
              className="kicker group inline-flex w-full items-center justify-center gap-2 border border-line px-4 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
            >
              Tabela completa
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </article>
      </CardRail>
    </section>
  );
}
