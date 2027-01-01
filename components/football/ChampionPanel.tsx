import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { Trophy } from "@/components/football/Trophy";
import { Count } from "@/components/ui/Count";
import { PlayOnView } from "@/components/ui/PlayOnView";
import type { Campaign } from "@/lib/football/campaign";
import { isBotafogo } from "@/lib/football/fixture";
import type { CompetitionId, Fixture, Team } from "@/lib/football/types";
import { cn } from "@/lib/cn";

const SPLIT = [
  { key: "won", one: "vitória", many: "vitórias", tone: "bg-emerald-600" },
  { key: "drawn", one: "empate", many: "empates", tone: "bg-zinc-500" },
  { key: "lost", one: "derrota", many: "derrotas", tone: "bg-accent-deep" },
] as const;

/** Vitórias, empates e derrotas numa barra só, com o tamanho de cada parte proporcional. */
export function CampaignBar({ campaign }: { campaign: Campaign }) {
  const parts = SPLIT.map((part) => ({ ...part, value: campaign[part.key] })).filter((part) => part.value > 0);
  if (parts.length === 0) return null;
  return (
    <div>
      <div aria-hidden className="grow-x flex h-2.5 gap-0.5">
        {parts.map((part) => (
          <span key={part.key} className={part.tone} style={{ flexGrow: part.value }} />
        ))}
      </div>
      <ul className="mt-3 flex gap-6">
        {parts.map((part, index) => (
          <li key={part.key}>
            <Count value={part.value} delay={index * 120} className="display-title text-4xl text-ink md:text-5xl" />
            <span className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <span aria-hidden className={cn("h-2 w-2", part.tone)} />
              {part.value === 1 ? part.one : part.many}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Um jogo da final: mandante, placar, visitante. Leva à página dele. */
function FinalLink({ match, label }: { match: Fixture; label: string }) {
  return (
    <Link
      href={`/jogo/${match.id}`}
      className="group flex min-h-11 items-center gap-1.5 py-1.5 text-sm transition-colors md:gap-2 md:border md:border-line md:bg-paper md:px-3 md:hover:border-accent"
    >
      <span className="w-8 shrink-0 text-xs text-muted md:w-auto">{label}</span>
      <TeamCrest team={match.home} size="xs" className="max-[379px]:hidden" />
      <span className="whitespace-nowrap font-display font-bold text-ink tabular-nums transition-colors group-hover:text-accent">
        {match.home.short} {match.homeGoals} × {match.awayGoals} {match.away.short}
      </span>
      <TeamCrest team={match.away} size="xs" className="max-[379px]:hidden" />
      <span className="sr-only">
        Final, {match.home.name} e {match.away.name}. Ver o jogo
      </span>
      <ArrowRight
        aria-hidden
        className="hidden h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-0.5 group-hover:text-accent md:block"
      />
    </Link>
  );
}

/**
 * O campeão de uma edição encerrada: o troféu, o nome em letra grande e a
 * campanha do Belo nela. Com o título, a campanha é a do campeão; sem ele,
 * o painel conta até onde o Belo foi.
 */
export function ChampionPanel({
  champion,
  competition,
  competitionName,
  season,
  campaign,
  finals,
  reached,
}: {
  champion: Team;
  competition: CompetitionId;
  competitionName: string;
  season: number;
  campaign: Campaign;
  /** Os jogos da final, quando o Belo a disputou. */
  finals: Fixture[];
  /** Até onde o Belo foi, quando o título é de outro: "O Belo terminou em 4º no Quadrangular, Grupo B". */
  reached: string | null;
}) {
  const belo = isBotafogo(champion);

  return (
    <PlayOnView
      as="section"
      aria-labelledby="campeao"
      className={cn(
        "stripes grid overflow-hidden border border-line",
        "grid-cols-[minmax(0,1fr)_auto] [grid-template-areas:'nome_nome'_'final_trofeu'_'campanha_campanha']",
        "md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-[1fr_auto_auto_1fr] md:[grid-template-areas:'trofeu_.'_'trofeu_nome'_'trofeu_final'_'trofeu_.'_'campanha_campanha']",
        "lg:grid-cols-[auto_minmax(0,1fr)_19rem] lg:[grid-template-areas:'trofeu_._campanha'_'trofeu_nome_campanha'_'trofeu_final_campanha'_'trofeu_._campanha']",
      )}
    >
      <div className="px-5 pt-6 [grid-area:nome] md:px-0 md:pr-6 md:pt-0">
        <p className="flex items-center gap-2.5 text-sm text-ink-soft">
          <TeamCrest team={champion} size="sm" />
          {competitionName} {season}
        </p>
        <h2 id="campeao" className="display-title mt-3 text-[clamp(1.6rem,9.6vw,2.75rem)] text-ink md:text-5xl lg:text-6xl">
          <span className="block">{champion.name}</span>
          <span className={cn("block", belo && "text-accent")}>campeão.</span>
        </h2>
      </div>

      <div className="self-end pb-5 pl-5 [grid-area:final] md:self-auto md:pb-0 md:pl-0 md:pr-6 md:pt-6">
        {finals.length > 0 ? (
          <div className="flex flex-col md:flex-row md:flex-wrap md:gap-2">
            {finals.map((match, index) => (
              <FinalLink
                key={match.id}
                match={match}
                label={finals.length === 2 ? (index === 0 ? "Ida" : "Volta") : "Final"}
              />
            ))}
          </div>
        ) : reached ? (
          <p className="max-w-xs text-sm leading-relaxed text-ink-soft md:text-base">{reached}.</p>
        ) : null}
      </div>

      <div className="self-end pl-1 pr-5 pt-5 [grid-area:trofeu] md:self-center md:px-10 md:py-9">
        <Trophy competition={competition} className="h-40 w-auto max-[359px]:h-32 md:h-64" />
      </div>

      <div className="border-t border-line bg-paper-muted p-5 [grid-area:campanha] md:px-10 md:py-6 lg:flex lg:flex-col lg:justify-center lg:border-l lg:border-t-0 lg:px-7">
        <p className="font-display text-sm font-bold text-ink">
          {belo ? "A campanha do título" : "A campanha do Belo"}
          <span className="font-sans font-normal text-muted"> · {campaign.played} jogos</span>
        </p>
        <div className="mt-4">
          <CampaignBar campaign={campaign} />
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          {campaign.goalsFor} gols marcados, {campaign.goalsAgainst} sofridos.
        </p>
      </div>
    </PlayOnView>
  );
}
