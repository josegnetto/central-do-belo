import type { LiveFixtureProps } from "@/components/football/live/types";
import { Count } from "@/components/ui/Count";
import type { LiveStats, Side } from "@/lib/football/live";
import { cn } from "@/lib/cn";

/** Posse, finalizações, escanteios e faltas, um time de cada lado. O Belo é sempre o vermelho. */
export function MatchStats({ stats, fixture }: { stats: LiveStats; fixture: LiveFixtureProps }) {
  const tone = (side: Side) => (side === fixture.beloSide ? "bg-accent" : "bg-white/45");
  const [homePos, awayPos] = stats.possession;
  const rows: { label: string; values: [number, number] }[] = [
    { label: "Finalizações", values: stats.shots },
    { label: "No gol", values: stats.onTarget },
    { label: "Escanteios", values: stats.corners },
    { label: "Faltas", values: stats.fouls },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="border border-line bg-paper-muted/40 p-5 md:p-6">
        <div className="flex items-end justify-between gap-4">
          <span className="font-condensed text-5xl leading-none text-ink md:text-6xl">
            <Count value={homePos} />%
          </span>
          <span className="pb-1 text-sm font-semibold text-muted">Posse de bola</span>
          <span className="font-condensed text-5xl leading-none text-ink md:text-6xl">
            <Count value={awayPos} />%
          </span>
        </div>
        <div className="mt-4 flex h-2.5 gap-1" aria-hidden>
          <span className={cn("grow-x transition-[flex] duration-700", tone("home"))} style={{ flex: homePos }} />
          <span
            className={cn("grow-x transition-[flex] duration-700", tone("away"))}
            style={{ flex: awayPos, transformOrigin: "right" }}
          />
        </div>
        <div className="mt-2 flex justify-between gap-4 font-display text-xs font-bold text-ink-soft">
          <span>{fixture.home.name}</span>
          <span className="text-right">{fixture.away.name}</span>
        </div>
      </div>

      <ul className="mt-2 divide-y divide-line">
        {rows.map(({ label, values }) => {
          const [home, away] = values;
          const max = Math.max(home, away, 1);
          return (
            <li key={label} className="py-4">
              <div className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center">
                <Count value={home} className="font-condensed text-4xl leading-none text-ink" />
                <span className="text-center text-sm font-semibold text-muted">{label}</span>
                <Count value={away} className="text-right font-condensed text-4xl leading-none text-ink" />
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5" aria-hidden>
                <div className="flex justify-end">
                  <span
                    className={cn("grow-x h-1.5 transition-[width] duration-700", tone("home"))}
                    style={{ width: `${(home / max) * 100}%`, transformOrigin: "right" }}
                  />
                </div>
                <div>
                  <span
                    className={cn("grow-x block h-1.5 transition-[width] duration-700", tone("away"))}
                    style={{ width: `${(away / max) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
