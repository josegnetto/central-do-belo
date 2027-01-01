import Link from "@/components/ui/SiteLink";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Check, ExternalLink, X } from "lucide-react";
import { TeamCrest } from "@/components/football/TeamCrest";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { clubTeam } from "@/lib/mercado/clubs";
import { BELO, UNKNOWN_CLUB, otherClub, playerMeta, type Transfer, type TransferStatus } from "@/lib/mercado/shared";
import { cn } from "@/lib/cn";

/**
 * Peças visuais do Mercado da Bola. A paleta é a do site (preto, branco e o
 * vermelho do Belo): o status se lê pelo texto e por um detalhe, não por
 * blocos de cor, como nos rastreadores de transferências dos grandes portais.
 */

/** Selo de status. Confirmado: check vermelho. Negociando: contorno reto com um ponto pulsando. */
export function StatusTag({ status, className }: { status: TransferStatus; className?: string }) {
  if (status === "confirmado") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 font-display text-[0.8rem] font-bold text-ink",
          className,
        )}
      >
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-deep">
          <Check aria-hidden className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
        </span>
        Oficial
      </span>
    );
  }
  if (status === "negociando") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-2 font-display text-[0.8rem] font-bold text-ink-soft",
          className,
        )}
      >
        <span aria-hidden className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
        Negociando
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 font-display text-[0.8rem] font-bold text-muted",
        className,
      )}
    >
      <X aria-hidden className="h-3 w-3" strokeWidth={3} />
      Não fechou
    </span>
  );
}

/**
 * Etiqueta do sentido da movimentação, com a palavra e a seta: "Chega"
 * (preenchida, no vermelho do Belo) ou "Sai" (em contorno). A seta sozinha não
 * se explicava: dependia de o torcedor saber a convenção.
 */
export function DirectionMark({ direction, size = "md" }: { direction: Transfer["direction"]; size?: "sm" | "md" }) {
  const arriving = direction === "chegada";
  const Icon = arriving ? ArrowDownLeft : ArrowUpRight;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 font-display font-bold",
        size === "md" ? "h-7 w-[4.75rem] text-[0.8rem]" : "h-6 w-[4rem] text-xs",
        arriving ? "bg-accent-deep text-white" : "border border-white/25 text-ink-soft",
      )}
    >
      <Icon aria-hidden className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} strokeWidth={3} />
      {arriving ? "Chega" : "Sai"}
    </span>
  );
}

function ClubName({ name, strong }: { name: string; strong?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2", strong ? "text-ink" : "text-ink-soft")}>
      <TeamCrest team={clubTeam(name)} size="sm" />
      <span className={cn("truncate text-sm", strong && "font-semibold")}>{name}</span>
    </span>
  );
}

/**
 * Origem → destino, com o clube do outro lado (não o Belo) em destaque. Se ele
 * ainda não foi divulgado, fica só o Belo: um círculo vazio pareceria escudo faltando.
 */
export function ClubRoute({ transfer: t }: { transfer: Transfer }) {
  const arriving = t.direction === "chegada";
  if (otherClub(t) === UNKNOWN_CLUB) {
    return (
      <span className="flex min-w-0 items-center gap-2 text-sm text-ink-soft">
        <TeamCrest team={clubTeam(BELO)} size="sm" />
        {arriving ? "Chega ao" : "Deixa o"} {BELO}
      </span>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <ClubName name={t.from_club} strong={arriving} />
      <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-muted" />
      <ClubName name={t.to_club} strong={!arriving} />
    </div>
  );
}

/** A foto do jogador num círculo; sem foto, as iniciais. */
export function PlayerCircle({ transfer: t, className, px }: { transfer: Transfer; className?: string; px: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-paper-muted font-display text-sm font-black text-ink",
        className,
      )}
    >
      <PlayerFace player={{ name: t.player_name, number: 0, photo: t.photo }} px={px} />
    </span>
  );
}

/**
 * Uma movimentação numa linha do rastreador. No computador, colunas: etiqueta
 * (chega/sai), jogador, clubes, status. No celular, empilha: etiqueta e status
 * na primeira linha, depois o jogador e os clubes, cada um com a largura toda.
 */
export function TransferRow({ transfer: t }: { transfer: Transfer }) {
  const settled = t.status === "encerrado";
  return (
    <article
      className={cn(
        "grid grid-cols-2 items-center gap-x-4 gap-y-3 py-5 md:grid-cols-[auto_minmax(0,1fr)_19.5rem_8rem] lg:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1fr)_8.5rem] lg:gap-x-6",
        settled && "opacity-60",
      )}
    >
      <div className="col-start-1 row-start-1 justify-self-start md:col-start-auto md:row-start-auto">
        <DirectionMark direction={t.direction} />
      </div>

      <div className="col-span-2 row-start-2 flex min-w-0 items-start gap-3 md:col-span-1 md:row-start-auto md:gap-4">
        <PlayerCircle transfer={t} className="h-14 w-14" px={56} />
        <div className="min-w-0">
        <h3 className={cn("font-display text-lg font-bold leading-tight text-ink md:text-xl", settled && "line-through decoration-white/30")}>
          {t.player_name}
        </h3>
        <p className="mt-1 text-sm text-muted">
          {playerMeta(t)}
        </p>
        {t.notes ? <p className="mt-1.5 text-sm text-ink-soft">{t.notes}</p> : null}
        {t.article_url || t.source_url ? (
          <p className="mt-1.5 flex flex-wrap gap-x-4 text-sm">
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
                className="inline-flex items-center gap-1 text-muted hover:text-accent"
              >
                Fonte
                <ExternalLink aria-hidden className="h-3 w-3" />
              </a>
            ) : null}
          </p>
        ) : null}
        </div>
      </div>

      <div className="col-span-2 row-start-3 min-w-0 md:col-span-1 md:row-start-auto">
        <ClubRoute transfer={t} />
      </div>

      <div className="col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto">
        <StatusTag status={t.status} />
      </div>
    </article>
  );
}
