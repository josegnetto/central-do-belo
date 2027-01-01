import { Plus } from "lucide-react";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { compactName, nameRoom, type Slot } from "@/lib/football/lineup";
import { GRASS_BAND, GRASS_COLOR } from "@/lib/football/colors";
import { cn } from "@/lib/cn";

export interface PitchSpot {
  slot: Slot;
  player?: { name: string; number: number; photo?: string } | null;
  captain?: boolean;
  /** Texto pequeno abaixo do nome, como "62%" na escalação da torcida. */
  note?: string;
}

const ROLE_SHORT: Record<string, string> = {
  GOL: "GOL",
  LD: "LD",
  LE: "LE",
  ZAG: "ZAG",
  VOL: "VOL",
  MEI: "MEI",
  MD: "MD",
  ME: "ME",
  PD: "PD",
  PE: "PE",
  ATA: "ATA",
};

/** Linhas do campo, em SVG, desenhadas por cima do gramado. */
function PitchLines() {
  return (
    <svg aria-hidden viewBox="0 0 68 90" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.35">
        <rect x="2" y="2" width="64" height="86" />
        <line x1="2" y1="2" x2="66" y2="2" />
        {/* Grande área e pequena área do nosso gol (embaixo) */}
        <rect x="14" y="72" width="40" height="16" />
        <rect x="24.5" y="82.5" width="19" height="5.5" />
        <path d="M 27 72 A 8 8 0 0 1 41 72" />
        {/* Área do adversário (em cima) */}
        <rect x="14" y="2" width="40" height="16" />
        <rect x="24.5" y="2" width="19" height="5.5" />
        <path d="M 27 18 A 8 8 0 0 0 41 18" />
        {/* Meio-campo */}
        <line x1="2" y1="45" x2="66" y2="45" />
        <circle cx="34" cy="45" r="8" />
      </g>
    </svg>
  );
}

/**
 * Campo com as vagas da formação. Com `onSlotClick`, cada vaga vira um botão
 * (montador do torcedor); sem ele, é só leitura (escalação da torcida). Ao mudar
 * de formação, cada vaga desliza até o lugar novo: a chave é a ordem dela no
 * time (do gol ao ataque), que não muda, e não a posição.
 */
export function Pitch({
  spots,
  selectedSlot,
  onSlotClick,
  className,
}: {
  spots: PitchSpot[];
  selectedSlot?: string | null;
  onSlotClick?: (slotId: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "@container relative aspect-[68/90] w-full overflow-hidden rounded-lg border border-line",
        className,
      )}
      style={{ backgroundImage: `repeating-linear-gradient(180deg, ${GRASS_COLOR} 0 10%, ${GRASS_BAND} 10% 20%)` }}
    >
      <PitchLines />

      {spots.map(({ slot, player, note, captain }, index) => {
        const selected = selectedSlot === slot.id;
        // Com a foto no círculo, a camisa vem para junto do nome.
        const shirt = player?.photo && player.number > 0 ? `${player.number} ` : "";
        const long = player && (shirt + player.name).length > 17;
        const room = nameRoom(slot, spots.map((spot) => spot.slot));
        const content = (
          <>
            <span
              key={player?.name ?? "vaga"}
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-black transition-all duration-200 sm:h-12 sm:w-12 sm:text-base",
                player
                  ? "spot-in bg-accent-deep text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.9)] ring-2 ring-white/80"
                  : "border-2 border-dashed border-white/70 bg-black/45 text-white",
                selected && "scale-110 ring-4 ring-white",
              )}
            >
              {player ? <PlayerFace player={player} px={48} /> : <Plus aria-hidden className="h-4 w-4" />}
              {captain ? (
                <span
                  aria-label="Capitão"
                  className="spot-in absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white font-display text-[0.65rem] font-black text-black ring-2 ring-black/60"
                >
                  C
                </span>
              ) : null}
            </span>
            {/* Num navegador antigo, sem a medida cqw, vale a largura da classe. */}
            <span
              style={{ maxWidth: `${room}cqw` }}
              className={cn(
                "mt-1 max-w-[4.75rem] truncate rounded-sm px-1.5 py-0.5 text-center font-display text-[0.65rem] font-bold leading-tight sm:text-xs",
                player ? "bg-black/70 text-white" : "text-white",
              )}
            >
              {player ? (
                <>
                  {shirt ? <span className="text-white/70">{shirt}</span> : null}
                  {/* Num campo estreito, ou com nome comprido, fica só o sobrenome. */}
                  <span className={cn(!long && "@lg:hidden")}>{compactName(player.name)}</span>
                  {long ? null : <span className="hidden @lg:inline">{player.name}</span>}
                </>
              ) : (
                ROLE_SHORT[slot.role]
              )}
            </span>
            {note ? <span className="mt-0.5 text-[0.65rem] font-semibold text-white/80 sm:text-xs">{note}</span> : null}
          </>
        );

        const style = { left: `${slot.x}%`, top: `${slot.y}%` };
        const base =
          "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-[left,top] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

        return onSlotClick ? (
          <button
            key={index}
            type="button"
            onClick={() => onSlotClick(slot.id)}
            aria-pressed={selected}
            aria-label={
              player
                ? `${player.number > 0 ? `${player.number} ` : ""}${player.name}, ${slot.label}. Trocar`
                : `${ROLE_SHORT[slot.role]}: escolher ${slot.label.toLowerCase()}`
            }
            className={cn(base, "rounded-full focus-visible:outline-offset-4")}
            style={style}
          >
            {content}
          </button>
        ) : (
          <div key={index} className={base} style={style}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
