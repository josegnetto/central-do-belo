import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { clubTeam } from "@/lib/mercado/clubs";
import { POSITION_LABEL, STATUS_LABEL, kindLabel, type Transfer, type TransferStatus } from "@/lib/mercado/shared";
import { cn } from "@/lib/cn";

const STATUS_STYLE: Record<TransferStatus, string> = {
  negociando: "bg-amber-400 text-black",
  confirmado: "bg-emerald-500 text-black",
  encerrado: "bg-white/10 text-ink-soft",
};

export function StatusBadge({ status, className }: { status: TransferStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 font-display text-[0.65rem] font-bold uppercase leading-none tracking-wide",
        STATUS_STYLE[status],
        className,
      )}
    >
      {status === "negociando" ? <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-black/70" /> : null}
      {STATUS_LABEL[status]}
    </span>
  );
}

function formatDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)))
    .replace(".", "");
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Card de uma movimentação: quem, de onde para onde, como e em que pé está. */
export function TransferCard({ transfer: t }: { transfer: Transfer }) {
  const arriving = t.direction === "chegada";
  return (
    <article
      className={cn(
        "flex h-full flex-col border bg-paper-muted/40 p-4",
        t.status === "negociando" ? "border-dashed border-amber-400/50" : "border-line",
        t.status === "encerrado" && "opacity-70",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-black ring-2",
            arriving ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/40" : "bg-accent/15 text-accent ring-accent/40",
          )}
        >
          {initials(t.player_name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-display text-lg font-bold leading-tight text-ink">{t.player_name}</h3>
            <StatusBadge status={t.status} />
          </div>
          <p className="mt-0.5 text-sm text-muted">
            {POSITION_LABEL[t.position]}
            {t.age ? ` · ${t.age} anos` : null}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 text-ink-soft">
          <TeamCrest team={clubTeam(t.from_club)} size="xs" />
          <span className="truncate">{t.from_club}</span>
        </span>
        <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted" />
        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink">
          <TeamCrest team={clubTeam(t.to_club)} size="xs" />
          <span className="truncate">{t.to_club}</span>
        </span>
      </div>

      <p className="mt-2 text-xs text-muted">
        {kindLabel(t.direction, t.kind)} · <time dateTime={t.happened_on}>{formatDay(t.happened_on)}</time>
      </p>
      {t.notes ? <p className="mt-2 text-sm text-ink-soft">{t.notes}</p> : null}

      {t.article_url || t.source_url ? (
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-sm">
          {t.article_url ? (
            <Link href={t.article_url} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">
              Leia no CDB
              <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          ) : null}
          {t.source_url ? (
            <a
              href={t.source_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-ink-soft hover:text-accent"
            >
              Fonte
              <ExternalLink aria-hidden className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
