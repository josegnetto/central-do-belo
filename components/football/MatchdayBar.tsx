import Link from "@/components/ui/SiteLink";
import { CalendarDays, ChevronRight, ListOrdered, Shirt } from "lucide-react";
import {
  competitionLine,
  formatKickoffTime,
  formatRelativeMatchDay,
  getSpotlight,
  isSampleData,
  kickoffLine,
} from "@/lib/football";
import { TeamCrest } from "@/components/football/TeamCrest";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { LiveSwap } from "@/components/football/live/parts";
import { LiveBar } from "@/components/football/live/LiveBar";
import { toLiveFixture } from "@/components/football/live/types";
import { cn } from "@/lib/cn";

/** Os atalhos à direita da faixa; no celular, a seta de que ela é um toque só. */
function Shortcuts({ matchday }: { matchday: boolean }) {
  return (
    <>
      <nav aria-label="Jogos e tabela" className="ml-auto hidden items-center gap-1 md:flex">
        <Link
          href="/calendario"
          className={cn(
            "flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1.5 font-display text-xs font-bold transition-colors",
            matchday ? "hover:bg-white/15" : "hover:bg-paper hover:text-accent",
          )}
        >
          <CalendarDays aria-hidden className="h-3.5 w-3.5" />
          Calendário
        </Link>
        <Link
          href="/tabela"
          className={cn(
            "flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1.5 font-display text-xs font-bold transition-colors",
            matchday ? "hover:bg-white/15" : "hover:bg-paper hover:text-accent",
          )}
        >
          <ListOrdered aria-hidden className="h-3.5 w-3.5" />
          Tabela
        </Link>
        <Link
          href="/escalacao"
          className={cn(
            "flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1.5 font-display text-xs font-bold transition-colors",
            matchday ? "bg-white text-accent-deep hover:bg-white/90" : "hover:bg-paper hover:text-accent",
          )}
        >
          <Shirt aria-hidden className="h-3.5 w-3.5" />
          Monte sua escalação
        </Link>
      </nav>

      <ChevronRight aria-hidden className="ml-auto h-4 w-4 shrink-0 md:hidden" />
    </>
  );
}

/**
 * Faixa logo abaixo do cabeçalho, em todas as páginas públicas, com o próximo
 * jogo do Belo. No dia do jogo ela fica vermelha e ganha a contagem para o
 * apito inicial. Tocar no confronto leva ao calendário; do tablet para cima,
 * os atalhos de calendário e tabela ficam à direita. Entre 768 e 1023 px os
 * atalhos disputam espaço com o confronto: ali ele usa as siglas e some a
 * contagem, para não cortar o adversário. Sem jogo marcado (entre uma
 * temporada e outra), a faixa continua, com os mesmos atalhos.
 */
export async function MatchdayBar() {
  const spotlight = await getSpotlight();
  if (!spotlight) {
    return (
      <section aria-label="Próximo jogo do Botafogo-PB" className="relative border-b border-line bg-paper-muted text-ink-soft">
        <div className="mx-auto flex h-11 max-w-6xl items-center gap-3 px-4 text-sm md:px-6">
          <span className="shrink-0 font-display text-xs font-bold text-accent-dark">Próximo jogo</span>
          <Link
            href="/calendario"
            className="font-display font-bold before:absolute before:inset-0 before:content-[''] md:before:content-none"
          >
            a definir
            <span className="sr-only">. Ver calendário</span>
          </Link>
          <Shortcuts matchday={false} />
        </div>
      </section>
    );
  }

  const { fixture: next, isMatchday: matchday } = spotlight;
  const live = toLiveFixture(next, isSampleData());

  return (
    <LiveSwap fixture={live} live={<LiveBar fixture={live} />}>
      <section
        aria-label="Próximo jogo do Botafogo-PB"
        className={cn(
          "relative border-b",
          matchday ? "border-accent-deep bg-accent-deep text-white" : "border-line bg-paper-muted text-ink-soft",
        )}
      >
        <div className="mx-auto flex h-11 max-w-6xl items-center gap-3 px-4 text-sm md:px-6">
          <span
            className={cn(
              "shrink-0 font-display text-xs font-bold",
              matchday ? "rounded-sm bg-white px-2 py-1 text-accent-deep" : "text-accent-dark",
            )}
          >
            {matchday ? (
              "Dia de jogo"
            ) : (
              <>
                {/* Em telas de 320px, "Próximo jogo" e a data não cabem juntos. */}
                Próximo<span className="max-[359px]:hidden"> jogo</span>
              </>
            )}
          </span>

          <Link
            href="/calendario"
            className="group flex min-w-0 shrink-0 items-center gap-2 font-display sm:shrink font-bold before:absolute before:inset-0 before:content-[''] md:before:content-none"
          >
            <TeamCrest team={next.home} size="xs" className="max-[389px]:hidden" />
            <span className="truncate">
              <span className="sm:hidden md:inline lg:hidden">{next.home.short}</span>
              <span className="hidden sm:inline md:hidden lg:inline">{next.home.name}</span>
              <span className={cn("mx-1.5 font-normal", matchday ? "text-white/70" : "text-muted")}>×</span>
              <span className="sm:hidden md:inline lg:hidden">{next.away.short}</span>
              <span className="hidden sm:inline md:hidden lg:inline">{next.away.name}</span>
            </span>
            <TeamCrest team={next.away} size="xs" className="max-[389px]:hidden" />
            {/* O nome acessível parte do texto visível (as siglas, no celular) e
              acrescenta o dia e a hora. */}
            <span className="sr-only">
              , {kickoffLine(next)}. Ver calendário
            </span>
          </Link>

          <span className={cn("hidden shrink-0 2xl:inline", matchday ? "text-white/80" : "text-muted")}>
            {[competitionLine(next), next.venue].filter(Boolean).join(" · ")}
          </span>

          {/* No celular, em dia de jogo, o "Hoje" já está dito no selo vermelho. */}
          <span className={cn("shrink-0 whitespace-nowrap", matchday ? "text-white/90" : "text-ink-soft")}>
            {next.timeTbd ? (
              formatRelativeMatchDay(next.kickoff)
            ) : (
              <>
                <span className={matchday ? "hidden sm:inline" : undefined}>{formatRelativeMatchDay(next.kickoff)}, </span>
                {formatKickoffTime(next.kickoff)}
              </>
            )}
          </span>

          <span
            className={cn("hidden font-semibold sm:inline md:hidden lg:inline", matchday ? "text-white" : "text-ink")}
          >
            <KickoffStatus kickoff={next.kickoff} timeTbd={next.timeTbd} />
          </span>

          {isSampleData() ? (
            <span
              title="Dados de exemplo"
              className={cn(
                "hidden shrink-0 rounded-sm border px-1.5 py-0.5 text-[0.65rem] 2xl:inline",
                matchday ? "border-white/40 text-white/80" : "border-line text-muted",
              )}
            >
              exemplo
            </span>
          ) : null}

          <Shortcuts matchday={matchday} />
        </div>
      </section>
    </LiveSwap>
  );
}
