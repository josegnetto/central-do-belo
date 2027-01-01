import Image from "next/image";
import { cn } from "@/lib/cn";
import type { CompetitionId } from "@/lib/football/types";

/** O troféu de verdade de cada competição, recortado da foto (public/trofeus), e a proporção dele. */
const SIZES: Record<CompetitionId, [width: number, height: number]> = {
  paraibano: [271, 560],
  "serie-c": [195, 560],
};

/**
 * O troféu da competição. Sobe uma vez, quando aparece (classe .trophy); a versão
 * `mini` é a mesma foto em arquivo pequeno, para ir ao lado de um nome.
 */
export function Trophy({
  competition,
  mini = false,
  className,
}: {
  competition: CompetitionId;
  mini?: boolean;
  className?: string;
}) {
  const [width, height] = SIZES[competition];
  return (
    <Image
      src={`/trofeus/${competition}${mini ? "-mini" : ""}.webp`}
      alt=""
      unoptimized
      width={width}
      height={height}
      className={cn("shrink-0 object-contain", mini ? null : "trophy", className)}
    />
  );
}
