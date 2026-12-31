import { CalendarDays, ListOrdered } from "lucide-react";
import { ResultSquare } from "@/components/football/FormStrip";
import { MiniStandings } from "@/components/football/MiniStandings";
import { TeamCrest } from "@/components/football/TeamCrest";
import { Trophy } from "@/components/football/Trophy";
import Link from "@/components/ui/SiteLink";
import {
  formatMatchDay,
  getLastResult,
  getStandings,
  getUndatedMatches,
  getUpcoming,
  isBotafogo,
  resultForBelo,
  type Fixture,
} from "@/lib/football";

const ROW = "row-link group flex min-h-11 items-center gap-3 py-1.5 pl-3 pr-1 text-sm lg:min-h-10";

function LastResult({ fixture }: { fixture: Fixture }) {
  const result = resultForBelo(fixture);
  return (
    <Link href={`/jogo/${fixture.id}`} className={ROW}>
      {result ? <ResultSquare result={result} /> : null}
      <span className="min-w-0 flex-1 truncate font-display font-bold text-ink transition-colors group-hover:text-accent">
        {fixture.home.name} {fixture.homeGoals} × {fixture.awayGoals} {fixture.away.name}
      </span>
      <span className="shrink-0 text-xs text-muted">{formatMatchDay(fixture.kickoff)}</span>
    </Link>
  );
}

/** O jogo depois do próximo: com data, se já saiu; senão, só a rodada. */
async function Following({ fixtures, next }: { fixtures: Fixture[]; next?: Fixture }) {
  const dated = getUpcoming(fixtures).find((fixture) => fixture !== next);
  const undated = dated ? undefined : (await getUndatedMatches())[0];
  const team = dated ? (isBotafogo(dated.home) ? dated.away : dated.home) : undated?.opponent;
  if (!team) return null;
  const home = dated ? isBotafogo(dated.home) : undated!.home;

  return (
    <Link href={dated ? `/jogo/${dated.id}` : "/calendario"} className={ROW}>
      <TeamCrest team={team} size="xs" />
      <span className="min-w-0 flex-1 truncate font-display font-bold text-ink transition-colors group-hover:text-accent">
        {team.name}
        <span className="font-sans font-normal text-muted">, {home ? "em casa" : "fora"}</span>
      </span>
      <span className="shrink-0 text-xs text-muted">{dated ? formatMatchDay(dated.kickoff) : undated!.round}</span>
    </Link>
  );
}

/** O que vem antes e depois do próximo jogo, e a classificação da competição do momento. */
export async function HomeTable({ fixtures, next }: { fixtures: Fixture[]; next?: Fixture }) {
  const last = getLastResult(fixtures);
  // As copas não têm tabela: vale a do jogo mais próximo que tenha.
  const nearest = [next, last, ...getUpcoming(fixtures)].find((fixture) => fixture?.competition.table);
  const standings = await getStandings(nearest?.competition.table ?? "paraibano");
  const { competition, closed, round, champion, rows } = standings;
  const ours = closed && rows.some((row) => row.team.name === champion && isBotafogo(row.team));

  return (
    <>
      <ul className="divide-y divide-line border-b border-line max-lg:border-t">
        {last ? (
          <li>
            <LastResult fixture={last} />
          </li>
        ) : null}
        <li className="empty:hidden">
          <Following fixtures={fixtures} next={next} />
        </li>
      </ul>

      {rows.length > 0 ? (
        <div className="mt-4 lg:mt-3">
          <Link href={competition.tablePath} className="group mb-1 flex items-center gap-2.5">
            {ours ? <Trophy belo className="h-9 w-auto" /> : null}
            <span className="min-w-0 flex-1 font-display text-sm font-bold text-ink transition-colors group-hover:text-accent">
              {ours ? "Campeão " : null}
              {competition.shortName} {competition.season}
            </span>
            <span className="text-xs text-muted">{closed ? "1ª fase" : round > 0 ? `${round}ª rodada` : null}</span>
          </Link>
          <MiniStandings standings={standings} />
        </div>
      ) : null}

      <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
        <Link href="/calendario" className="btn btn-line">
          <CalendarDays aria-hidden className="h-4 w-4" />
          Calendário
        </Link>
        <Link href={competition.tablePath} className="btn btn-line">
          <ListOrdered aria-hidden className="h-4 w-4" />
          Tabela
        </Link>
      </div>
    </>
  );
}
