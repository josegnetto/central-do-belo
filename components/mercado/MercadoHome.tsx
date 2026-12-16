import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { NewPill } from "@/components/ui/NewPill";
import { TeamCrest } from "@/components/football/TeamCrest";
import { DirectionMark, StatusTag } from "@/components/mercado/TransferRow";
import { getMercado, summarize } from "@/lib/mercado/data";
import { clubTeam } from "@/lib/mercado/clubs";
import { POSITION_LABEL, otherClub } from "@/lib/mercado/shared";

/** Bloco "Mercado da Bola" da home: o placar da janela e as últimas movimentações. */
export async function MercadoHome() {
  const { transfers, season, isSample } = await getMercado();
  const latest = transfers.filter((t) => t.status !== "encerrado").slice(0, 6);
  if (latest.length === 0) return null;
  const summary = summarize(transfers);

  return (
    <section aria-label="Mercado da Bola" className="border-t border-line py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-6">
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
        <dl className="flex divide-x divide-line font-display">
          {[
            { label: "Chegaram", value: summary.arrivals },
            { label: "Saíram", value: summary.departures },
            { label: "Negociando", value: summary.negotiating },
          ].map((item) => (
            <div key={item.label} className="px-5 first:pl-0 last:pr-0">
              <dt className="kicker text-muted">{item.label}</dt>
              <dd className="mt-1 text-4xl font-black leading-none text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ul className="mt-8 grid border-t border-line md:grid-cols-2 md:gap-x-10">
        {latest.map((t) => {
          const club = otherClub(t);
          const arriving = t.direction === "chegada";
          return (
            <li key={t.id} className="flex items-center gap-3.5 border-b border-line py-4">
              <DirectionMark direction={t.direction} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-bold text-ink">{t.player_name}</p>
                <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted">
                  <span className="shrink-0">{POSITION_LABEL[t.position]} ·</span>
                  <span className="shrink-0">{arriving ? "do" : "para o"}</span>
                  <TeamCrest team={clubTeam(club)} size="xs" />
                  <span className="truncate text-ink-soft">{club}</span>
                </p>
              </div>
              <StatusTag status={t.status} />
            </li>
          );
        })}
      </ul>

      <Link
        href="/mercado"
        className="kicker mt-6 inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-accent"
      >
        Ver o mercado completo
        <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </section>
  );
}
