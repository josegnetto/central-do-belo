import Link from "@/components/ui/SiteLink";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { StandingsTable } from "@/components/football/StandingsTable";
import { SampleDataNotice, SeasonOverTag } from "@/components/football/Notices";
import { TeamCrest } from "@/components/football/TeamCrest";
import {
  COMPETITION_LIST,
  getStandings,
  nextEdition,
  standingsNote,
  type CompetitionId,
  type Standings,
} from "@/lib/football";
import { cn } from "@/lib/cn";

/** Entre uma temporada e outra: quem levou o título e o dia em que a próxima edição começa. */
function BetweenSeasons({ standings }: { standings: Standings }) {
  const { competition } = standings;
  const champion = [...standings.rows, ...(standings.stages ?? []).flatMap((stage) => stage.rows)].find(
    (row) => row.team.name === standings.champion,
  )?.team;
  const next = nextEdition(standings);
  if (!champion && !next) return null;

  return (
    <div className="mt-4 flex flex-col divide-y divide-line border border-line bg-paper-muted sm:flex-row sm:divide-x sm:divide-y-0">
      {champion ? (
        <div className="flex flex-1 items-center gap-4 p-4 md:p-5">
          <TeamCrest team={champion} size="md" />
          <div>
            <p className="text-sm text-muted">Campeão de {competition.season}</p>
            <p className="font-display text-xl font-black text-ink">{champion.name}</p>
          </div>
        </div>
      ) : null}
      {next ? (
        <div className="flex flex-1 items-center gap-4 p-4 md:p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-deep text-white">
            <CalendarDays aria-hidden className="h-4.5 w-4.5" />
          </span>
          <div>
            <p className="text-sm text-muted">
              {competition.shortName} {next.season} {next.verb}
            </p>
            <p className="font-display text-xl font-black text-ink">{next.day}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Conteúdo comum de /tabela (Paraibano) e /tabela/serie-c. */
export async function StandingsPage({ competitionId }: { competitionId: CompetitionId }) {
  const standings = await getStandings(competitionId);
  const { competition } = standings;
  const title = `${competition.name} ${competition.season}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Tabela" }]} />
      <SectionTitle
        as="h1"
        label="Tabela"
        description="A classificação das competições que o Belo disputa, atualizada a cada rodada."
        className="mt-6"
      />

      <SampleDataNotice className="mt-8" />

      <nav aria-label="Competições" className="mt-8 flex flex-wrap gap-2">
        {COMPETITION_LIST.map((c) => {
          const active = c.id === competitionId;
          return (
            <Link
              key={c.id}
              href={c.tablePath}
              aria-current={active ? "page" : undefined}
              className={cn(
                "kicker border px-4 py-2.5 transition-colors",
                active
                  ? "border-accent-deep bg-accent-deep text-white"
                  : "border-line text-ink-soft hover:border-accent hover:text-accent",
              )}
            >
              {c.shortName}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
        {standings.closed ? (
          <SeasonOverTag />
        ) : (
          <p className="text-sm text-muted">{standingsNote(standings)}</p>
        )}
      </div>

      {standings.closed ? <BetweenSeasons standings={standings} /> : null}

      {standings.stages?.map((stage) => (
        <section key={stage.name} className="mt-8">
          <h3 className="font-display text-base font-bold text-ink">{stage.name}</h3>
          <div className="mt-3">
            <StandingsTable
              standings={{ competition: { ...competition, zones: stage.zones }, round: stage.round, rows: stage.rows }}
              caption={`${stage.name}, ${title}`}
            />
          </div>
        </section>
      ))}

      {standings.champion ? <h3 className="mt-8 font-display text-base font-bold text-ink">Primeira fase</h3> : null}

      {standings.rows.length > 0 ? (
        <>
          <div className="mt-4">
            <StandingsTable standings={standings} caption={`Classificação do ${title}`} />
          </div>
          <p className="mt-6 max-w-2xl text-sm text-muted">
            {standings.closed
              ? `A tabela de ${competition.season + 1} entra aqui depois da primeira rodada.`
              : competition.formatNote}
          </p>
        </>
      ) : (
        <p className="mt-4 border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          A classificação aparece aqui assim que a tabela do campeonato for publicada.
        </p>
      )}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <p className="text-sm text-muted">Veja quando e onde o Belo joga nas próximas rodadas.</p>
        <Link
          href="/calendario"
          className="kicker group inline-flex items-center gap-2 border border-line px-5 py-3 text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Ver o calendário
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
