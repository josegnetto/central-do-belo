import Image from "next/image";
import type { Team } from "@/lib/football";
import { cn } from "@/lib/cn";

const SIZES = {
  xs: { box: "h-5 w-5", text: "text-[0.5rem]", px: 20 },
  sm: { box: "h-7 w-7", text: "text-[0.6rem]", px: 28 },
  md: { box: "h-10 w-10", text: "text-xs", px: 40 },
  lg: { box: "h-16 w-16", text: "text-base", px: 64 },
  xl: { box: "h-20 w-20 md:h-28 md:w-28", text: "text-lg md:text-2xl", px: 112 },
} as const;

/** Luminância relativa (WCAG) de uma cor "#rrggbb". */
function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** Entre branco e quase preto, o texto com mais contraste sobre a cor do clube. */
function textColorFor(hex: string): string {
  const l = luminance(hex);
  const onWhite = 1.05 / (l + 0.05);
  const onDark = (l + 0.05) / (luminance("#0a0a0a") + 0.05);
  return onDark > onWhite ? "#0a0a0a" : "#ffffff";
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
