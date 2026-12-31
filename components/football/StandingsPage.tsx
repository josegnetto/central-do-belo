import Link from "@/components/ui/SiteLink";
import { ArrowRight, Shirt } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { ChampionPanel } from "@/components/football/ChampionPanel";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { StandingsTable } from "@/components/football/StandingsTable";
import { SampleDataNotice, SeasonOverTag } from "@/components/football/Notices";
import { TeamCrest } from "@/components/football/TeamCrest";
import {
  COMPETITION_LIST,
  getFixtures,
  getNextFixture,
  getStandings,
  isBotafogo,
  kickoffLine,
  nextEdition,
  standingsNote,
  type CompetitionId,
  type Fixture,
  type Standings,
} from "@/lib/football";
import { campaignOf, campaignOfRow, versusByOpponent } from "@/lib/football/campaign";
import { cn } from "@/lib/cn";

/** Até onde o Belo foi numa edição que outro ganhou: a colocação na última fase que ele jogou. */
function lastStageOfBelo({ rows, stages = [] }: Standings): string | null {
  const find = (list: Standings["rows"]) => list.find((row) => isBotafogo(row.team))?.position;
  const stage = stages.findLast((s) => find(s.rows));
  if (stage) return `O Belo terminou em ${find(stage.rows)}º no ${stage.name.replace(" · ", ", ")}`;
  const position = find(rows);
  return position ? `O Belo terminou em ${position}º lugar` : null;
}

function Champion({ standings, matches }: { standings: Standings; matches: Fixture[] }) {
  const { competition, rows, stages = [] } = standings;
  const champion = [...rows, ...stages.flatMap((stage) => stage.rows)].find(
    (row) => row.team.name === standings.champion,
  )?.team;
  if (!champion) return null;

  // Na virada do ano a lista de jogos passa a ter só a temporada nova: aí vale a linha da tabela.
  const own = rows.find((row) => isBotafogo(row.team));
  const campaign = matches.length > 0 ? campaignOf(matches) : own ? campaignOfRow(own) : null;
  if (!campaign || campaign.played === 0) return null;

  return (
    <ChampionPanel
      champion={champion}
      competitionName={competition.name}
      season={competition.season}
      campaign={campaign}
      finals={matches.filter((match) => match.round.startsWith("Final"))}
      reached={isBotafogo(champion) ? null : lastStageOfBelo(standings)}
    />
  );
}

/** Quando a próxima edição começa e, se já estiver marcada, a estreia do Belo nela. */
function NextEditionCard({ standings, opener }: { standings: Standings; opener?: Fixture }) {
  const next = nextEdition(standings);
  if (!next) return null;
  return (
    <section aria-labelledby="proxima-edicao" className="border border-line bg-paper-muted">
      <div className="p-5">
        <h2 id="proxima-edicao" className="text-sm text-muted">
          {standings.competition.shortName} {next.season} {next.verb}
        </h2>
        <p className="display-title mt-1.5 text-3xl text-ink">{next.day}</p>
        <KickoffStatus
          kickoff={`${standings.next!.startsOn}T12:00:00-03:00`}
          timeTbd
          className="mt-2 text-sm font-semibold text-accent-dark"
        />
      </div>
      {opener ? (
        <Link
          href={`/jogo/${opener.id}`}
          className="group block border-t border-line p-5 transition-colors hover:bg-line/40"
        >
          <span className="block text-xs text-muted">Estreia do Belo · {kickoffLine(opener)}</span>
          <span className="mt-3 flex items-center gap-3">
            <TeamCrest team={opener.home} size="md" />
            <span className="text-sm text-muted">×</span>
            <TeamCrest team={opener.away} size="md" />
            <span className="min-w-0 flex-1 font-display text-sm font-bold leading-snug text-ink transition-colors group-hover:text-accent">
              {opener.home.name} × {opener.away.name}
            </span>
          </span>
        </Link>
      ) : null}
    </section>
  );
}

/** Conteúdo comum de /tabela (Paraibano) e /tabela/serie-c. */
export async function StandingsPage({ competitionId }: { competitionId: CompetitionId }) {
  const [standings, fixtures] = await Promise.all([getStandings(competitionId), getFixtures()]);
  const { competition, stages = [] } = standings;
  const title = `${competition.name} ${competition.season}`;
  const matches = fixtures.filter(
    (f) => f.competition.id === competitionId && f.season === competition.season && f.status === "finished",
  );
  const versus = versusByOpponent(matches);
  const next = getNextFixture(fixtures);
  const opener = next?.competition.id === competitionId && next.season === standings.next?.season ? next : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Tabela" }]}
        label="Tabela"
        description="A classificação das competições que o Belo disputa, atualizada a cada rodada."
      >
        <nav aria-label="Competições" className="flex flex-wrap gap-2">
          {COMPETITION_LIST.map((c) => {
            const active = c.id === competitionId;
            return (
              <Link
                key={c.id}
                href={c.tablePath}
                aria-current={active ? "page" : undefined}
                className={cn("btn", active ? "btn-solid" : "btn-line")}
              >
                {c.shortName}
              </Link>
            );
          })}
        </nav>
      </PageHeader>

      <SampleDataNotice className="mt-8" />

      {standings.closed ? (
        <div className="mt-8 md:mt-10">
          <Champion standings={standings} matches={matches} />
        </div>
      ) : null}

      <div className="mt-10 grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="font-display text-xl font-black text-ink md:text-2xl">{title}</h2>
            {standings.closed ? (
              <SeasonOverTag />
            ) : (
              <p className="text-sm text-muted">{standingsNote(standings)}</p>
            )}
          </div>

          {stages.map((stage) => (
            <section key={stage.name} className="mt-7">
              <h3 className="font-display text-base font-bold text-ink">{stage.name}</h3>
              <div className="mt-3">
                <StandingsTable
                  rows={stage.rows}
                  zones={stage.zones}
                  season={competition.season}
                  caption={`${stage.name}, ${title}`}
                  versus={versus}
                />
              </div>
            </section>
          ))}

          {standings.champion ? (
            <h3 className={cn("font-display text-base font-bold text-ink", stages.length > 0 ? "mt-10" : "mt-7")}>
              Primeira fase
            </h3>
          ) : null}

          {standings.rows.length > 0 ? (
            <div className="mt-3">
              <StandingsTable
                rows={standings.rows}
                zones={competition.zones}
                season={competition.season}
                caption={`Classificação do ${title}`}
                versus={versus}
              />
            </div>
          ) : (
            <p className="mt-4 border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              A classificação aparece aqui assim que a tabela do campeonato for publicada.
            </p>
          )}
        </div>

        <aside className="flex flex-col gap-5 sm:grid sm:grid-cols-2 lg:sticky lg:top-24 lg:flex lg:self-start">
          {standings.closed ? <NextEditionCard standings={standings} opener={opener} /> : null}

          <section aria-labelledby="regulamento" className="border border-line p-5">
            <h2 id="regulamento" className="font-display text-sm font-bold text-ink">
              Como funciona
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{competition.formatNote}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Toque num time para ver os números dele e os jogos contra o Belo.
            </p>
          </section>

          <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row lg:flex-col">
            <Link href="/calendario" className="btn btn-solid flex-1">
              Ver o calendário
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
            <Link href="/escalacao" className="btn btn-line flex-1">
              <Shirt aria-hidden className="h-4 w-4" />
              Monte sua escalação
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
