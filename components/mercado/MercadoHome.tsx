import { SectionHead } from "@/components/home/SectionHead";
import { TeamCrest } from "@/components/football/TeamCrest";
import { DirectionMark, StatusTag } from "@/components/mercado/TransferRow";
import { getMercado } from "@/lib/mercado/data";
import { clubTeam } from "@/lib/mercado/clubs";
import { NO_CLUB, POSITION_LABEL, UNKNOWN_CLUB, otherClub } from "@/lib/mercado/shared";

/** Bloco "Mercado da Bola" da home: as últimas movimentações. */
export async function MercadoHome() {
  const { transfers, season, isSample } = await getMercado();
  const latest = transfers.filter((t) => t.status !== "encerrado").slice(0, 6);
  if (latest.length === 0) return null;

  return (
    <section aria-label="Mercado da Bola" className="border-t border-line py-10 md:py-14">
      <SectionHead label="Mercado da Bola" href="/mercado" action="Ver o mercado" />
      <p className="mt-4 max-w-xl text-sm text-ink-soft">
        Quem chega, quem sai e o que está em negociação no Belo para {season}.
        {isSample ? " (Prévia com dados de exemplo.)" : null}
      </p>

      <ul className="mt-8 grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-10">
        {latest.map((t) => {
          const club = otherClub(t);
          const arriving = t.direction === "chegada";
          return (
            <li key={t.id} className="@container border-b border-line py-4">
              <div className="flex items-center gap-3.5">
                <DirectionMark direction={t.direction} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-bold text-ink">{t.player_name}</p>
                  <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted">
                    <span className="shrink-0">{POSITION_LABEL[t.position]}</span>
                    {/* Sem o nome do outro clube, a posição já basta. */}
                    {club === NO_CLUB || club === UNKNOWN_CLUB ? null : (
                      <>
                        <span className="shrink-0">· {arriving ? "do" : "para o"}</span>
                        <TeamCrest team={clubTeam(club)} size="xs" />
                        <span className="truncate text-ink-soft">{club}</span>
                      </>
                    )}
                  </p>
                  {/* Em linha estreita a etiqueta desce para baixo do nome, que ganha a largura toda. */}
                  <StatusTag status={t.status} className="mt-2 @min-[368px]:hidden" />
                </div>
                <StatusTag status={t.status} className="@max-[368px]:hidden" />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
