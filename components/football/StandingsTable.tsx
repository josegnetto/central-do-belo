import { isBotafogo, type FormResult, type Standings, type StandingRow, type StandingZone } from "@/lib/football";
import { TeamCrest } from "@/components/football/TeamCrest";
import { cn } from "@/lib/cn";

const ZONE_BAR: Record<StandingZone["kind"], string> = {
  classificacao: "bg-emerald-500",
  rebaixamento: "bg-accent",
};

const FORM_DOT: Record<FormResult, string> = {
  V: "bg-emerald-500",
  E: "bg-zinc-500",
  D: "bg-accent",
};

const FORM_LABEL: Record<FormResult, string> = { V: "vitória", E: "empate", D: "derrota" };

function zoneFor(position: number, zones: StandingZone[]) {
  return zones.find((zone) => position >= zone.from && position <= zone.to);
}

function goalDiff(row: StandingRow): string {
  const diff = row.goalsFor - row.goalsAgainst;
  return diff > 0 ? `+${diff}` : String(diff);
}

/**
 * Classificação completa. No celular ficam só pontos, jogos, vitórias e saldo,
 * que é o que decide a posição; o resto aparece a partir do tablet.
 */
export function StandingsTable({ standings, caption }: { standings: Standings; caption: string }) {
  const { competition, rows } = standings;

  return (
    <div>
      <div className="overflow-x-auto border border-line">
        <table className="w-full border-collapse text-sm tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-paper-muted text-xs text-muted">
              <th scope="col" className="w-10 py-3 pl-4 text-left font-semibold">
                #
              </th>
              <th scope="col" className="py-3 pl-2 text-left font-semibold">
                Time
              </th>
              <th scope="col" className="px-2 py-3 text-center font-bold text-ink" title="Pontos">
                P
              </th>
              <th scope="col" className="px-2 py-3 text-center font-semibold" title="Jogos">
                J
              </th>
              <th scope="col" className="px-2 py-3 text-center font-semibold" title="Vitórias">
                V
              </th>
              <th scope="col" className="hidden px-2 py-3 text-center font-semibold sm:table-cell" title="Empates">
                E
              </th>
              <th scope="col" className="hidden px-2 py-3 text-center font-semibold sm:table-cell" title="Derrotas">
                D
              </th>
              <th scope="col" className="hidden px-2 py-3 text-center font-semibold md:table-cell" title="Gols pró">
                GP
              </th>
              <th scope="col" className="hidden px-2 py-3 text-center font-semibold md:table-cell" title="Gols contra">
                GC
              </th>
              <th scope="col" className="px-2 py-3 text-center font-semibold" title="Saldo de gols">
                SG
              </th>
              <th scope="col" className="hidden py-3 pl-2 pr-4 text-left font-semibold lg:table-cell">
                Últimos jogos
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const zone = zoneFor(row.position, competition.zones);
              const belo = isBotafogo(row.team);
              return (
                <tr
                  key={row.team.id}
                  className={cn("border-b border-line last:border-b-0", belo ? "bg-accent/10" : "even:bg-paper-muted/30")}
                >
                  <td className="relative py-3 pl-4 font-display font-bold text-ink">
                    {zone ? (
                      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", ZONE_BAR[zone.kind])} />
                    ) : null}
                    {row.position}
                    {zone ? <span className="sr-only"> ({zone.label})</span> : null}
                  </td>
                  <th scope="row" className="py-3 pl-2 text-left font-normal">
                    <span className="flex items-center gap-2.5">
                      <TeamCrest team={row.team} size="sm" />
                      <span className={cn("truncate", belo ? "font-bold text-ink" : "text-ink-soft")}>
                        {row.team.name}
                      </span>
                    </span>
                  </th>
                  <td className="px-2 py-3 text-center font-display font-bold text-ink">{row.points}</td>
                  <td className="px-2 py-3 text-center text-ink-soft">{row.played}</td>
                  <td className="px-2 py-3 text-center text-ink-soft">{row.won}</td>
                  <td className="hidden px-2 py-3 text-center text-ink-soft sm:table-cell">{row.drawn}</td>
                  <td className="hidden px-2 py-3 text-center text-ink-soft sm:table-cell">{row.lost}</td>
                  <td className="hidden px-2 py-3 text-center text-ink-soft md:table-cell">{row.goalsFor}</td>
                  <td className="hidden px-2 py-3 text-center text-ink-soft md:table-cell">{row.goalsAgainst}</td>
                  <td className="px-2 py-3 text-center text-ink-soft">{goalDiff(row)}</td>
                  <td className="hidden py-3 pl-2 pr-4 lg:table-cell">
                    {row.form.length > 0 ? (
                      <span className="flex items-center gap-1">
                        {row.form.map((result, index) => (
                          <span
                            key={index}
                            title={FORM_LABEL[result]}
                            className={cn("h-2.5 w-2.5 rounded-full", FORM_DOT[result])}
                          />
                        ))}
                        <span className="sr-only">{row.form.map((r) => FORM_LABEL[r]).join(", ")}</span>
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
        {competition.zones.map((zone) => (
          <li key={zone.label} className="flex items-center gap-2">
            <span aria-hidden className={cn("h-3 w-1", ZONE_BAR[zone.kind])} />
            {zone.label} ({zone.from}º ao {zone.to}º)
          </li>
        ))}
        <li className="flex items-center gap-2 sm:hidden">P pontos · J jogos · V vitórias · SG saldo de gols</li>
      </ul>
    </div>
  );
}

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
              <td className="py-2.5 pl-1 font-display font-bold text-ink">{row.position}</td>
              <th scope="row" className="py-2.5 text-left font-normal">
                <span className="flex min-w-0 items-center gap-2">
                  <TeamCrest team={row.team} size="xs" />
                  <span className={cn("truncate", belo ? "font-bold text-ink" : "text-ink-soft")}>{row.team.name}</span>
                </span>
              </th>
              <td className={cn("py-2.5 text-center text-ink-soft", wide)}>{row.played}</td>
              <td className={cn("py-2.5 text-center text-ink-soft", wide)}>{goalDiff(row)}</td>
              <td className="py-2.5 text-center font-display font-bold text-ink">{row.points}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
