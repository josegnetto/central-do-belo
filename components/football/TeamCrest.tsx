import Image from "next/image";
import type { Team } from "@/lib/football";
import { cn } from "@/lib/cn";

const SIZES = {
  xs: { box: "h-5 w-5", text: "text-[0.5rem]", px: 20 },
  sm: { box: "h-7 w-7", text: "text-[0.6rem]", px: 28 },
  md: { box: "h-10 w-10", text: "text-xs", px: 40 },
  lg: { box: "h-16 w-16", text: "text-base", px: 64 },
} as const;

/** Texto escuro sobre cores claras (amarelo do Sousa), branco nas demais. */
function textColorFor(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#0a0a0a" : "#ffffff";
}

/**
 * Escudo do time. Sem a imagem (os dados de exemplo só têm a do Belo), mostra
 * um círculo com a sigla na cor do clube; com a API, todo time terá o escudo.
 */
export function TeamCrest({
  team,
  size = "sm",
  className,
}: {
  team: Team;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];

  if (team.crest) {
    return (
      <span className={cn("relative inline-flex shrink-0 items-center justify-center", s.box, className)}>
        <Image
          src={team.crest}
          alt=""
          width={s.px}
          height={s.px}
          unoptimized
          className="crest-relief-sm h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-black ring-1 ring-white/15",
        s.box,
        s.text,
        className,
      )}
      style={{ backgroundColor: team.color, color: textColorFor(team.color) }}
    >
      {team.short}
    </span>
  );
}
