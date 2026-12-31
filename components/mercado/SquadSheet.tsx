import Link from "@/components/ui/SiteLink";
import { Plus } from "lucide-react";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { POSITION_LABEL, type PlayerPosition, type SquadPlayer } from "@/lib/football/lineup";

const SECTORS: { label: string; positions: PlayerPosition[] }[] = [
  { label: "Goleiros", positions: ["GOL"] },
  { label: "Defesa", positions: ["LAT", "ZAG"] },
  { label: "Meio-campo", positions: ["VOL", "MEI"] },
  { label: "Ataque", positions: ["ATA"] },
];

/** O endereço que abre o montador já com o jogador em campo (ver LineupBuilder). */
const lineupHref = (player: SquadPlayer) => `/escalacao#escalar-${player.id}`;

/** O elenco por setor, como numa ficha de jogo. Com a escalação aberta, cada nome leva o jogador para o campo. */
export function SquadSheet({ squad, voting }: { squad: SquadPlayer[]; voting: boolean }) {
  return (
    <div className="border-b border-line">
      {SECTORS.map(({ label, positions }) => {
        const players = positions.flatMap((position) => squad.filter((player) => player.position === position));
        if (players.length === 0) return null;
        return (
          <section
            key={label}
            aria-label={label}
            className="reveal grid gap-x-8 gap-y-3 border-t border-line py-6 md:grid-cols-[15rem_minmax(0,1fr)] md:py-8"
          >
            <h3 className="flex items-baseline gap-3 md:flex-col md:gap-1.5">
              <span className="display-title text-2xl text-ink md:text-3xl">{label}</span>
              <span className="text-sm text-muted">
                {players.length} {players.length === 1 ? "jogador" : "jogadores"}
              </span>
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
              {players.map((player) => {
                const card = (
                  <>
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-paper-muted font-display text-sm font-black text-ink transition-colors duration-300 group-hover:border-accent-deep group-hover:bg-accent-deep group-hover:text-white">
                      <PlayerFace player={player} px={44} />
                      {voting ? (
                        <span
                          aria-hidden
                          className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent-deep text-white"
                        >
                          <Plus className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-sm font-bold leading-tight text-ink transition-colors group-hover:text-accent md:text-[0.95rem]">
                        {player.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {/* Com a foto no círculo, a camisa vem para junto da posição. */}
                        {player.photo && player.number > 0 ? `${player.number} · ` : null}
                        {POSITION_LABEL[player.position]}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={player.id}>
                    {voting ? (
                      <Link href={lineupHref(player)} className="group flex min-h-14 items-center gap-3 py-1.5">
                        {card}
                        <span className="sr-only">Pôr na minha escalação</span>
                      </Link>
                    ) : (
                      <div className="flex min-h-14 items-center gap-3 py-1.5">{card}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
