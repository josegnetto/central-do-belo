import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { PlayerCircle, StatusTag } from "@/components/mercado/TransferRow";
import { clubTeam } from "@/lib/mercado/clubs";
import { BELO, UNKNOWN_CLUB, otherClub, playerMeta, type Transfer } from "@/lib/mercado/shared";

/**
 * Último anúncio oficial, em destaque no topo, como a manchete do mercado: o
 * nome em letra grande e, ao lado, de onde vem e para onde vai. A seta fica na
 * linha dos escudos (não no meio do bloco escudo + nome), para os três ficarem
 * alinhados.
 */
export function Featured({ transfer: t }: { transfer: Transfer }) {
  return (
    <article className="grid overflow-hidden border border-line md:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="stripes flex flex-col justify-center px-5 py-8 md:px-10 md:py-12">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="font-display font-bold text-ink">{t.direction === "chegada" ? "Chegou" : "Saiu"}</span>
          <span aria-hidden className="h-3 w-px bg-ink-soft/40" />
          <StatusTag status={t.status} />
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
          <PlayerCircle transfer={t} className="h-24 w-24 text-xl md:h-28 md:w-28" px={112} />
          <h2 className="display-title text-[clamp(2rem,10vw,2.75rem)] text-ink md:text-6xl">{t.player_name}</h2>
        </div>
        <p className="mt-3 text-base text-ink-soft md:text-lg">{playerMeta(t)}</p>
        {t.notes ? <p className="mt-2 max-w-xl text-sm text-ink-soft">{t.notes}</p> : null}
        {t.article_url ? (
          <Link href={t.article_url} className="btn btn-solid mt-6 w-fit">
            Leia a matéria
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        ) : null}
      </div>

      <div className="flex items-center justify-center border-t border-line bg-paper-muted px-6 py-8 md:border-l md:border-t-0 md:px-8">
        {otherClub(t) === UNKNOWN_CLUB ? (
          <div className="flex flex-col items-center gap-3">
            <TeamCrest team={clubTeam(BELO)} size="lg" />
            <span className="text-sm font-semibold leading-tight text-ink">{BELO}</span>
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(0,7rem)_auto_minmax(0,7rem)] items-center gap-x-3 gap-y-3 text-center">
            <span className="flex h-20 items-center justify-center">
              <TeamCrest team={clubTeam(t.from_club)} size="lg" />
            </span>
            <ArrowRight aria-hidden className="h-6 w-6 text-accent" />
            <span className="flex h-20 items-center justify-center">
              <TeamCrest team={clubTeam(t.to_club)} size="lg" />
            </span>
            <span className="text-sm font-semibold leading-tight text-ink">{t.from_club}</span>
            <span aria-hidden />
            <span className="text-sm font-semibold leading-tight text-ink">{t.to_club}</span>
          </div>
        )}
      </div>
    </article>
  );
}
