import { TeamCrest } from "@/components/football/TeamCrest";
import type { UndatedMatch } from "@/lib/football";
import { cn } from "@/lib/cn";

/**
 * As rodadas que já têm adversário e mando, mas não têm data. Cada placa cresce
 * para dividir a linha por igual: com qualquer quantidade, não sobra buraco.
 */
export function UndatedRounds({ matches }: { matches: UndatedMatch[] }) {
  return (
    <ol className="flex flex-wrap gap-px border border-line bg-line">
      {matches.map((match) => (
        <li
          key={match.id}
          className="flex min-w-0 flex-[1_1_9.5rem] items-center gap-3 bg-paper px-3 py-3.5 md:flex-[1_1_15rem] md:px-4 md:py-4"
        >
          <TeamCrest team={match.opponent} size="md" />
          <span className="min-w-0">
            <span className="block text-xs text-muted">
              {match.round}
              <span className={cn(match.home && "text-ink-soft")}>, {match.home ? "em casa" : "fora"}</span>
            </span>
            <span className="mt-0.5 block font-display text-sm font-bold leading-tight text-ink md:text-base">
              {match.opponent.name}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
