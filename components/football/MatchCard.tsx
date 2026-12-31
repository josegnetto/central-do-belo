import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import {
  competitionLine,
  formatKickoffTime,
  formatRelativeMatchDay,
  isVotingOpen,
  resultForBelo,
  shootoutLine,
  venueLine,
  type Fixture,
} from "@/lib/football";
import { CardTeam } from "@/components/football/CardTeam";
import { KickoffStatus } from "@/components/football/KickoffStatus";
import { RESULT_LABEL, RESULT_TONE } from "@/components/football/result-style";
import { cn } from "@/lib/cn";

/**
 * Cartão de um jogo na home: o próximo (com contagem e atalho para o Raio-X)
 * ou o último (com placar e atalho para a análise).
 */
export function MatchCard({ fixture, kind }: { fixture: Fixture; kind: "next" | "last" }) {
  const result = resultForBelo(fixture);
  const finished = fixture.status === "finished";
  const facts = [finished && formatRelativeMatchDay(fixture.kickoff), venueLine(fixture), shootoutLine(fixture)].filter(Boolean);

  const primary =
    kind === "next"
      ? { href: "/raio-x-pre-jogo", label: "Raio-X do jogo" }
      : { href: "/analise-pos-jogo", label: "Análise pós-jogo" };
  const secondary =
    kind === "next"
      ? isVotingOpen(fixture)
        ? { href: "/escalacao", label: "Monte a escalação" }
        : { href: "/calendario", label: "Calendário" }
      : { href: "/calendario#resultados", label: "Resultados" };

  return (
    <article className="flex h-full flex-col border border-line border-t-2 border-t-accent bg-paper-muted/50 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="kicker text-accent">{kind === "next" ? "Próximo jogo" : "Último resultado"}</h3>
        <p className="text-right text-xs text-muted">{competitionLine(fixture)}</p>
      </div>

      {/* O miolo ocupa o espaço livre do cartão e fica centrado nele: ao lado do
          cartão da classificação, que é mais alto, não sobra um vão no meio. */}
      <div className="@container flex flex-1 flex-col justify-center py-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 @min-[215px]:gap-3">
          <CardTeam team={fixture.home} />
          {finished ? (
            <p className="display-title whitespace-nowrap text-3xl text-ink tabular-nums sm:text-4xl">
              {fixture.homeGoals ?? "–"}
              <span className="mx-1.5 text-muted">×</span>
              {fixture.awayGoals ?? "–"}
            </p>
          ) : (
            <p className="flex flex-col items-center text-center">
              <span className="font-display text-2xl font-black leading-none text-ink sm:text-3xl">
                {fixture.timeTbd ? formatRelativeMatchDay(fixture.kickoff).replace(/^.*, /, "") : formatKickoffTime(fixture.kickoff)}
              </span>
              <span className="mt-1 max-w-20 text-balance text-xs text-muted @min-[215px]:max-w-none">
                {fixture.timeTbd ? "horário a definir" : formatRelativeMatchDay(fixture.kickoff)}
              </span>
            </p>
          )}
          <CardTeam team={fixture.away} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-muted">
          {facts.map((fact) => (
            <span key={String(fact)}>{fact}</span>
          ))}
          {result ? (
            <span className={cn("rounded-sm px-1.5 py-0.5 font-display text-[0.7rem] font-bold", RESULT_TONE[result])}>
              {RESULT_LABEL[result]}
            </span>
          ) : null}
          {!finished ? (
            <KickoffStatus kickoff={fixture.kickoff} timeTbd={fixture.timeTbd} className="font-semibold text-accent" />
          ) : null}
        </div>
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <Link
          href={primary.href}
          className="kicker group inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap bg-accent-deep px-4 py-3 text-white transition-colors hover:bg-accent"
        >
          {primary.label}
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href={secondary.href}
          className="kicker inline-flex flex-auto items-center justify-center whitespace-nowrap border border-line px-4 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
        >
          {secondary.label}
        </Link>
      </div>
    </article>
  );
}

/** O cartão "Próximo jogo" enquanto a próxima partida não é marcada (entre uma temporada e outra). */
export function NoNextMatchCard() {
  return (
    <article className="flex h-full flex-col border border-line border-t-2 border-t-accent bg-paper-muted/50 p-5">
      <h3 className="kicker text-accent">Próximo jogo</h3>
      <div className="flex flex-1 flex-col items-center justify-center py-5 text-center">
        <p className="font-display text-2xl font-black leading-none text-ink sm:text-3xl">A definir</p>
        <p className="mt-3 max-w-60 text-xs text-muted">
          Assim que a próxima partida do Belo for marcada, ela aparece aqui.
        </p>
      </div>
      <Link
        href="/calendario"
        className="kicker inline-flex items-center justify-center whitespace-nowrap border border-line px-4 py-3 text-ink-soft transition-colors hover:border-accent hover:text-accent"
      >
        Calendário
      </Link>
    </article>
  );
}
