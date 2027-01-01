import { CalendarDays, ListOrdered } from "lucide-react";
import { ResultSquare } from "@/components/football/FormStrip";
import { MiniStandings } from "@/components/football/MiniStandings";
import { TeamCrest } from "@/components/football/TeamCrest";
import { Trophy } from "@/components/football/Trophy";
import Link from "@/components/ui/SiteLink";
import {
  formatMatchDay,
  getLastResult,
  getOpponent,
  getStandings,
  getUndatedMatches,
  getUpcoming,
  isBotafogo,
  resultForBelo,
  type Fixture,
} from "@/lib/football";
import type { FormResult, Team } from "@/lib/football/types";

/** Um jogo em duas linhas: o que ele é e quando, e embaixo os times. O escudo é sempre o do adversário. */
function MatchRow({
  href,
  opponent,
  label,
  when,
  result,
  children,
}: {
  href: string;
  opponent: Team;
  label: string;
  when: string;
  result?: FormResult | null;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="row-link group flex items-center gap-3 py-2 pl-3 pr-1">
      <TeamCrest team={opponent} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs text-muted">
          <span className="font-semibold text-ink-soft">{label}</span> · {when}
        </span>
        <span className="mt-0.5 block truncate font-display text-sm font-bold text-ink transition-colors group-hover:text-accent">
          {children}
        </span>
      </span>
      {result ? <ResultSquare result={result} /> : null}
    </Link>
  );
}

function LastResult({ fixture }: { fixture: Fixture }) {
  return (
    <MatchRow
      href={`/jogo/${fixture.id}`}
      opponent={getOpponent(fixture)}
      label="Último jogo"
      when={formatMatchDay(fixture.kickoff)}
      result={resultForBelo(fixture)}
    >
      {fixture.home.name} {fixture.homeGoals} × {fixture.awayGoals} {fixture.away.name}
    </MatchRow>
  );
}

/** O jogo depois do próximo: com data, se já saiu; senão, só a rodada. */
async function Following({ fixtures, next }: { fixtures: Fixture[]; next?: Fixture }) {
  const label = next ? "Jogo seguinte" : "Próximo jogo";
  const dated = getUpcoming(fixtures).find((fixture) => fixture !== next);
  if (dated) {
    return (
      <MatchRow
        href={`/jogo/${dated.id}`}
        opponent={getOpponent(dated)}
        label={label}
        when={formatMatchDay(dated.kickoff)}
      >
        {dated.home.name} × {dated.away.name}
      </MatchRow>
    );
  }
  const undated = (await getUndatedMatches())[0];
  if (!undated) return null;
  const { opponent, home, round } = undated;
  return (
    <MatchRow href="/calendario" opponent={opponent} label={label} when={`${round}, data a definir`}>
      {home ? `Botafogo-PB × ${opponent.name}` : `${opponent.name} × Botafogo-PB`}
    </MatchRow>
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
            {ours ? <Trophy mini competition={competition.id} className="h-11 w-auto" /> : null}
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
