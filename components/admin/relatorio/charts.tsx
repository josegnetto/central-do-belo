import { Frown, Meh, Smile, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { healthLevel } from "@/lib/relatorio/saude";

/**
 * Os desenhos do Relatório. A regra de todos: a pergunta no título, a resposta
 * numa frase, o desenho, e embaixo "Como ler", para quem nunca viu um gráfico.
 */

export const num = (n: number, digits = 0) => n.toLocaleString("pt-BR", { maximumFractionDigits: digits });
export const plural = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;
export const time = (ms: number, options: Intl.DateTimeFormatOptions) =>
  new Date(ms).toLocaleString("pt-BR", { timeZone: "America/Fortaleza", ...options });

export function Card({
  title,
  answer,
  help,
  wide,
  children,
}: {
  title: string;
  answer?: React.ReactNode;
  help?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col border border-line bg-paper p-5 md:p-6", wide && "md:col-span-2")}>
      <h3 className="text-xl font-bold text-ink">{title}</h3>
      {answer ? <p className="mt-1 text-base text-ink-soft">{answer}</p> : null}
      <div className="mt-5 flex flex-1 flex-col justify-center">{children}</div>
      {help ? (
        <p className="mt-5 border-t border-line pt-3 text-sm text-muted">
          <strong className="text-ink-soft">Como ler:</strong> {help}
        </p>
      ) : null}
    </section>
  );
}

/* --------------------------------- Agora ---------------------------------- */

const CROWD = [
  { from: 0, label: "Vazia", range: "0", text: "Ninguém no site nesta meia hora." },
  { from: 1, label: "Chegando", range: "1 a 9", text: "Tem gente chegando." },
  { from: 10, label: "Bom público", range: "10 a 39", text: "Bom público neste momento." },
  { from: 40, label: "Enchendo", range: "40 a 99", text: "A casa está enchendo!" },
  { from: 100, label: "Lotada", range: "100 ou mais", text: "Arquibancada lotada!" },
];
const crowdLevel = (views: number) => CROWD.findLastIndex((c) => views >= c.from);
export const crowdText = (views: number) => CROWD[crowdLevel(views)].text;

/** O movimento do site como uma arquibancada de cinco degraus. */
export function Crowd({ views }: { views: number }) {
  const level = crowdLevel(views);
  return (
    <ol className="grid grid-cols-5 gap-1.5">
      {CROWD.map(({ label, range }, i) => (
        <li key={label} className="min-w-0 text-center" aria-current={i === level ? "true" : undefined}>
          <span aria-hidden className="flex h-28 items-end">
            <span
              className={cn("block w-full rounded-t-sm", i <= level ? "bg-accent" : "bg-white/10")}
              style={{ height: `${20 + i * 20}%` }}
            />
          </span>
          <span className={cn("mt-2 block text-xs leading-tight sm:text-sm", i === level ? "font-bold text-ink" : "text-muted")}>
            {label}
          </span>
          <span className="block text-xs text-muted">{range}</span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------ Dias e horas ------------------------------ */

/** Barras em pé; a maior fica vermelha e é a única que precisa ser lembrada. */
export function Columns({
  rows,
  unit,
}: {
  rows: { key: number; label: string; value: number; showLabel?: boolean }[];
  /** "visitas", para quem ouve a página. */
  unit: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const few = rows.length <= 7;
  return (
    <ol className={cn("flex h-52", few ? "gap-2 md:gap-4" : "gap-0.5 md:gap-1")}>
      {rows.map(({ key, label, value, showLabel = true }, i) => {
        const top = value === max;
        return (
          <li key={key} title={`${label}: ${num(value)} ${unit}`} className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-h-0 flex-1 flex-col items-center justify-end border-b border-line">
              <span
                className={cn(
                  "whitespace-nowrap tabular-nums",
                  few ? "pb-1 text-base" : "pb-0.5 text-sm",
                  top ? "font-bold text-ink" : few ? "text-ink-soft" : "sr-only",
                )}
              >
                {num(value)}
              </span>
              <span
                aria-hidden
                className={cn("w-full rounded-t-sm", few && "max-w-16", top ? "bg-accent" : "bg-white/25")}
                style={{ height: `${(value / max) * 82}%`, minHeight: value ? 3 : 0 }}
              />
            </span>
            <span className={cn("flex h-7 pt-1.5 text-xs leading-tight text-muted", !few && i === rows.length - 1 ? "justify-end" : "justify-center", !few && "whitespace-nowrap")}>
              {showLabel ? label : <span className="sr-only">{label}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* --------------------------------- Listas --------------------------------- */

export interface Row {
  name: string;
  value: number;
  /** O texto à direita: "42%", "3 votos". */
  shown: string;
  hint?: string;
  Icon?: LucideIcon;
}

/** Lista com barra deitada: quanto mais comprida, mais gente. */
export function Ranking({ rows }: { rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ol className="space-y-4">
      {rows.map(({ name, value, shown, hint, Icon }, i) => (
        <li key={name} className="flex items-start gap-3">
          <span
            aria-hidden
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-base font-bold",
              i === 0 ? "bg-accent-deep text-white" : "bg-white/10 text-ink",
            )}
          >
            {Icon ? <Icon className="h-4 w-4" /> : `${i + 1}º`}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-3">
              <span className="truncate font-semibold text-ink" title={name}>
                {name}
              </span>
              <span className="shrink-0 font-bold tabular-nums text-ink">{shown}</span>
            </p>
            <span aria-hidden className="mt-1.5 block h-2.5 rounded-full bg-white/10">
              <span
                className={cn("block h-full rounded-full", i === 0 ? "bg-accent" : "bg-white/40")}
                style={{ width: `${Math.max(2, (value / max) * 100)}%` }}
              />
            </span>
            {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** "8 de cada 10", com dez desenhos. */
export function OutOfTen({ count, Icon, label }: { count: number; Icon: LucideIcon; label: string }) {
  return (
    <div role="img" aria-label={label} className="grid grid-cols-10 gap-1">
      {Array.from({ length: 10 }, (_, i) => (
        <Icon
          key={i}
          aria-hidden
          strokeWidth={1.75}
          className={cn("h-auto w-full max-w-11", i < count ? "text-accent" : "text-white/20")}
        />
      ))}
    </div>
  );
}

/* ---------------------------------- Saúde --------------------------------- */

const MOODS = [
  { Icon: Smile, label: "Está bom", tone: "text-[#2fbf4a]" },
  { Icon: Meh, label: "Dá para melhorar", tone: "text-ink" },
  { Icon: Frown, label: "Precisa de cuidado", tone: "text-accent" },
];

/**
 * Uma pergunta sobre a saúde do site: a carinha responde, e a bolinha mostra o
 * lugar numa pista que vai de bom (esquerda) a ruim (direita).
 */
export function Health({
  question,
  value,
  good,
  bad,
  texts,
}: {
  question: string;
  value: number;
  /** Até aqui está bom; depois de `bad`, ruim. */
  good: number;
  bad: number;
  /** A explicação para bom, mais ou menos e ruim. */
  texts: [string, string, string];
}) {
  const level = healthLevel(value, { good, bad });
  const { Icon, label, tone } = MOODS[level];
  // Cada faixa ocupa um terço da pista, seja qual for a medida.
  const inside = [value / good, (value - good) / (bad - good), Math.min(1, (value - bad) / bad)][level];
  const place = ((level + Math.min(0.92, Math.max(0.08, inside))) / 3) * 100;
  return (
    <li className="flex items-start gap-4">
      <Icon aria-hidden className={cn("mt-0.5 h-11 w-11 shrink-0", tone)} strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink-soft">{question}</p>
        <p className={cn("text-lg font-bold", tone)}>{label}</p>
        <div aria-hidden className="relative my-2.5 grid h-2.5 grid-cols-3 gap-1">
          <span className="rounded-l-full bg-[#2fbf4a]/50" />
          <span className="bg-white/30" />
          <span className="rounded-r-full bg-accent/60" />
          <span
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-paper bg-ink"
            style={{ left: `${place}%` }}
          />
        </div>
        <p className="text-sm text-ink-soft">{texts[level]}</p>
      </div>
    </li>
  );
}
