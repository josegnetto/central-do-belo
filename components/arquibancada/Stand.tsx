import { ranking, totalOf, type Poll } from "@/lib/arquibancada/shared";
import { number } from "@/components/estatisticas/parts";
import { cn } from "@/lib/cn";

const FANS = 20;
const fan = (i: number) => `M${i * 20 + 10} 4a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2zM${i * 20 + 2} 28v-5.5a8 7 0 0 1 16 0V28z`;

/** Uma fileira de vinte torcedores: quantos estão de pé diz quanto aquela resposta tem. */
function Row({ percent, strong, wait }: { percent: number; strong: boolean; wait: number }) {
  const up = percent > 0 ? Math.max(1, Math.round((percent / 100) * FANS)) : 0;
  return (
    <svg aria-hidden viewBox={`0 0 ${FANS * 20} 30`} className="mt-1.5 w-full overflow-visible">
      {Array.from({ length: FANS }, (_, i) => (
        <path
          key={i}
          d={fan(i)}
          fill={i < up ? (strong ? "#e8352b" : "#f4f2ef") : "#2a2a2a"}
          className={i < up ? "stand-up" : undefined}
          style={i < up ? { animationDelay: `${wait + i * 35}ms` } : undefined}
        />
      ))}
    </svg>
  );
}

/** O resultado de uma pergunta, da resposta mais votada para a menos votada. */
export function Stand({ poll, mine, className }: { poll: Poll; mine?: number; className?: string }) {
  const total = totalOf(poll.counts);
  const rows = ranking(poll);
  return (
    <div className={className}>
      <ol className="space-y-5 md:space-y-7">
        {rows.map((row, place) => (
          <li key={row.index}>
            <p className="flex items-end justify-between gap-4">
              <span className={cn("font-display font-bold leading-tight md:text-xl", place === 0 && total > 0 ? "text-ink" : "text-ink-soft")}>
                {row.label}
                {mine === row.index ? <span className="ml-2 whitespace-nowrap text-sm font-semibold text-muted">Seu voto</span> : null}
              </span>
              <span className="display-title shrink-0 text-3xl tabular-nums text-ink md:text-5xl">{row.percent}%</span>
            </p>
            <Row percent={row.percent} strong={place === 0 && row.votes > 0} wait={place * 120} />
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm text-muted">
        {total === 1 ? "1 voto" : `${number(total)} votos`}. Cada torcedor de pé vale 5% deles.
      </p>
    </div>
  );
}
