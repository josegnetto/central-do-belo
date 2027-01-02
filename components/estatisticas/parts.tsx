import { PlayerFace } from "@/components/lineup/PlayerFace";
import type { PlayerTotal, Stat } from "@/lib/estatisticas/shared";
import { cn } from "@/lib/cn";

export const number = (n: number) => n.toLocaleString("pt-BR");
export const plural = (n: number, one: string, many: string) => `${number(n)} ${n === 1 ? one : many}`;

export interface StatView {
  stat: Stat;
  label: string;
  one: string;
  many: string;
}

export const VIEWS: StatView[] = [
  { stat: "goals", label: "Gols", one: "gol", many: "gols" },
  { stat: "assists", label: "Assistências", one: "assistência", many: "assistências" },
  { stat: "games", label: "Jogos", one: "jogo", many: "jogos" },
  { stat: "minutes", label: "Minutos", one: "minuto", many: "minutos" },
  { stat: "yellow", label: "Amarelos", one: "amarelo", many: "amarelos" },
  { stat: "red", label: "Vermelhos", one: "vermelho", many: "vermelhos" },
];

export function Face({ player, className, px }: { player: PlayerTotal; className?: string; px: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-paper-muted font-display font-black text-ink",
        className,
      )}
    >
      <PlayerFace player={{ name: player.name, number: 0, photo: player.photo }} px={px} />
    </span>
  );
}
