import { isBotafogo, type Standings } from "@/lib/football";
import { TeamCrest } from "@/components/football/TeamCrest";
import { goalDiff } from "@/lib/football/campaign";
import { cn } from "@/lib/cn";

/**
 * Recorte da tabela para a home: as cinco posições em volta do Belo, para ele
 * aparecer mesmo quando estiver no meio da classificação.
 */
export function MiniStandings({ standings }: { standings: Standings }) {
  // Nos celulares mais estreitos só com os pontos: com jogos e saldo, os nomes viravam "Bo…".
  const wide = "max-[359px]:hidden";
  const { rows } = standings;
  const index = Math.max(0, rows.findIndex((row) => isBotafogo(row.team)));
  const start = Math.min(Math.max(0, index - 2), Math.max(0, rows.length - 5));
  const slice = rows.slice(start, start + 5);

  return (
    <table className="w-full table-fixed border-collapse text-sm tabular-nums">
      <thead>
        <tr className="border-b border-line text-xs text-muted">
          <th scope="col" className="w-7 pb-2 text-left font-semibold">
            #
          </th>
          <th scope="col" className="pb-2 text-left font-semibold">
            Time
          </th>
          <th scope="col" className={cn("w-8 pb-2 text-center font-semibold", wide)} title="Jogos">
            J
          </th>
          <th scope="col" className={cn("w-9 pb-2 text-center font-semibold", wide)} title="Saldo de gols">
            SG
          </th>
          <th scope="col" className="w-8 pb-2 text-center font-bold text-ink" title="Pontos">
            P
          </th>
        </tr>
      </thead>
      <tbody>
        {slice.map((row) => {
          const belo = isBotafogo(row.team);
          return (
            <tr key={row.team.id} className={cn("border-b border-line last:border-b-0", belo && "bg-accent/10")}>
              <td className="py-1.5 pl-1 font-display font-bold text-ink">{row.position}</td>
              <th scope="row" className="py-1.5 text-left font-normal">
                {/* Com algarismos alinhados, o hífen de "Botafogo-PB" ganhava espaço dos lados. */}
                <span className="flex min-w-0 items-center gap-2 normal-nums">
                  <TeamCrest team={row.team} size="xs" />
                  <span className={cn("truncate", belo ? "font-bold text-ink" : "text-ink-soft")}>{row.team.name}</span>
                </span>
              </th>
              <td className={cn("py-1.5 text-center text-ink-soft", wide)}>{row.played}</td>
              <td className={cn("py-1.5 text-center text-ink-soft", wide)}>{goalDiff(row)}</td>
              <td className="py-1.5 text-center font-display font-bold text-ink">{row.points}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
