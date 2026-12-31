import Link from "@/components/ui/SiteLink";
import { ArrowRight, CalendarDays, ListOrdered, Shirt } from "lucide-react";
import {
  getFixtures,
  getLastResult,
  getNextFixture,
  getStandings,
  getOpponent,
  getUpcoming,
  getVotingFixture,
  isSampleData,
  nextEdition,
} from "@/lib/football";
import { MatchCard, NoNextMatchCard } from "@/components/football/MatchCard";
import { LiveSwap } from "@/components/football/live/parts";
import { LiveMatchCard } from "@/components/football/live/LiveMatchCard";
import { toLiveFixture } from "@/components/football/live/types";
import { MiniStandings } from "@/components/football/StandingsTable";
import { NewPill, SeasonOverTag } from "@/components/football/Notices";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CardRail } from "@/components/ui/CardRail";

/**
 * Seção "Belo em campo" da home: próximo jogo, último resultado e o recorte da
 * classificação, com atalhos para o calendário e a tabela completos. O texto de
 * abertura apresenta a novidade a quem já conhecia o site só pelas notícias.
 *
 * Entre uma temporada e outra pode faltar um dos três: sem próximo jogo, o
 * cartão diz "a definir"; sem os outros, a grade fecha em duas colunas.
 */
export async function MatchCenter() {
  const fixtures = await getFixtures();
  const next = getNextFixture(fixtures);
  const last = getLastResult(fixtures);
  const voting = getVotingFixture(fixtures);
  // A tabela da competição do momento. As copas não têm: vale a do jogo mais próximo que tenha.
  const nearest = [next, last, ...getUpcoming(fixtures)].find((f) => f?.competition.table);
  const standings = await getStandings(nearest?.competition.table ?? "paraibano");
  const { competition } = standings;
  const hasTable = standings.rows.length > 0;
  const nextSeason = nextEdition(standings);
  // Sem nada para mostrar (a API fora do ar logo na primeira visita), a seção não aparece.
  if (!next && !last && !hasTable) return null;
  const live = next && toLiveFixture(next, isSampleData());

  return (
    <section aria-label="Jogos e classificação" className="border-t border-line py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <SectionTitle label="Belo em campo" />
          <p className="mt-3 flex max-w-xl items-start gap-2 pl-5 text-sm text-muted md:pl-7">
            <NewPill className="mt-0.5 shrink-0" />
            <span>
              Agora o calendário, os resultados e a classificação do Botafogo-PB ficam aqui no site,
              atualizados a cada rodada.
              {isSampleData() ? " (Prévia com dados de exemplo.)" : null}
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

      <CardRail label="Belo em campo" columns={last && hasTable ? "2+1" : 2} className="mt-8">
        {next && live ? (
          <LiveSwap fixture={live} live={<LiveMatchCard fixture={live} />}>
            <MatchCard fixture={next} kind="next" />
          </LiveSwap>
        ) : (
          <NoNextMatchCard />
        )}
        {last ? <MatchCard fixture={last} kind="last" /> : null}
        {hasTable ? (
          <article className="flex h-full flex-col border border-line border-t-2 border-t-accent bg-paper-muted/50 p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="kicker text-accent">Classificação</h3>
              <p className="text-right text-xs text-muted">
                {competition.shortName} {competition.season}
                {standings.closed ? " · 1ª fase" : standings.round > 0 ? ` · ${standings.round}ª rodada` : null}
              </p>
            </div>
            {standings.closed ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <SeasonOverTag />
                {nextSeason ? <p className="text-xs text-ink-soft">{nextSeason.short}</p> : null}
              </div>
            ) : null}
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
        ) : null}
      </CardRail>

      {voting ? (
        <Link
          href="/escalacao"
          className="group mt-6 flex items-center gap-4 border border-accent-deep bg-accent-deep/15 px-5 py-4 transition-colors hover:bg-accent-deep/25 md:px-6"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-deep text-white">
            <Shirt aria-hidden className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 font-display text-base font-bold text-ink md:text-lg">
              Monte sua escalação
              <NewPill />
            </span>
            <span className="mt-0.5 block text-sm text-ink-soft">
              Quem entra contra o {getOpponent(voting).name}?
              Escolha os 11, compartilhe e ajude a formar a escalação da torcida.
            </span>
          </span>
          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </section>
  );
}
