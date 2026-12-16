import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { NewPill } from "@/components/ui/NewPill";
import { TeamCrest } from "@/components/football/TeamCrest";
import { StatusBadge } from "@/components/mercado/TransferCard";
import { getMercado, summarize } from "@/lib/mercado/data";
import { clubTeam } from "@/lib/mercado/clubs";
import { POSITION_LABEL, otherClub } from "@/lib/mercado/shared";
import { cn } from "@/lib/cn";

/** Bloco "Mercado da Bola" da home: o placar da janela e as últimas movimentações. */
export async function MercadoHome() {
  const { transfers, season, isSample } = await getMercado();
  const latest = transfers.filter((t) => t.status !== "encerrado").slice(0, 6);
  if (latest.length === 0) return null;
  const summary = summarize(transfers);

  return (
    <section aria-label="Mercado da Bola" className="border-t border-line py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <SectionTitle label="Mercado da Bola" />
          <p className="mt-3 flex max-w-xl items-start gap-2 pl-5 text-sm text-muted md:pl-7">
            <NewPill className="mt-0.5 shrink-0" />
            <span>
              Quem chega, quem sai e o que está em negociação no Belo para {season}.
              {isSample ? " (Prévia com dados de exemplo.)" : null}
            </span>
          </p>
        </div>
        <dl className="flex gap-6 font-display">
          <div>
            <dt className="text-xs font-semibold text-muted">Chegadas</dt>
            <dd className="text-3xl font-black text-emerald-400">{summary.arrivals}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted">Saídas</dt>
            <dd className="text-3xl font-black text-accent">{summary.departures}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted">Negociando</dt>
            <dd className="text-3xl font-black text-amber-400">{summary.negotiating}</dd>
          </div>
        </dl>
      </div>

      <ul className="mt-8 grid gap-x-8 border-t border-line md:grid-cols-2">
        {latest.map((t) => {
          const arriving = t.direction === "chegada";
          return (
            <li key={t.id} className="flex items-center gap-3 border-b border-line py-3.5">
              <span
                className={cn(
                  "w-14 shrink-0 text-[0.7rem] font-bold uppercase tracking-wide",
                  arriving ? "text-emerald-400" : "text-accent",
                )}
              >
                {arriving ? "Chega" : "Sai"}
              </span>
              <TeamCrest team={clubTeam(otherClub(t))} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{t.player_name}</p>
                <p className="truncate text-xs text-muted">
                  {POSITION_LABEL[t.position]} · {arriving ? "do" : "para o"} {otherClub(t)}
                </p>
              </div>
              <StatusBadge status={t.status} />
            </li>
          );
        })}
      </ul>

      <Link
        href="/mercado"
        className="kicker mt-6 inline-flex items-center gap-2 border border-line px-5 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
      >
        Ver o mercado completo
        <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </section>
  );
}
