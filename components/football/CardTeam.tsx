import { TeamCrest } from "@/components/football/TeamCrest";
import type { Team } from "@/lib/football/types";

/**
 * Um time nos cartões de jogo da home: escudo em cima, nome embaixo. O nome
 * avança um pouco para os lados da coluna, no espaço que sobra abaixo do
 * placar, para "Campinense" e "Botafogo-PB" caberem também em cartão estreito.
 */
export function CardTeam({ team }: { team: Team }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <TeamCrest team={team} size="card" />
      <span className="-mx-4 self-stretch font-display text-sm font-bold leading-tight text-ink @min-[215px]:-mx-2">
        {team.name}
      </span>
    </div>
  );
}
