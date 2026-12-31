import { cn } from "@/lib/cn";

/** Do mais claro ao mais escuro. Vermelho é só do Belo; o de outro clube é cor de osso. */
const TONES = {
  belo: ["#ff6a5c", "#e8352b", "#b8241c", "#9c1e16", "#7d1712"],
  outro: ["#f4f2ef", "#cfccc7", "#a19e99", "#7c7a75", "#5a5854"],
} as const;

/** [desenho, tom], de baixo para cima: é a ordem em que as peças se encaixam. */
const FACETS: [string, number][] = [
  // pedestal
  ["M50,226 L82,226 L78,250 L44,250 Z", 1],
  ["M82,226 L118,226 L122,250 L78,250 Z", 2],
  ["M118,226 L150,226 L156,250 L122,250 Z", 4],
  // degrau
  ["M66,208 L88,208 L82,226 L58,226 Z", 1],
  ["M88,208 L112,208 L118,226 L82,226 Z", 0],
  ["M112,208 L134,208 L142,226 L118,226 Z", 3],
  // haste
  ["M93,168 L100,168 L100,208 L86,208 Z", 2],
  ["M100,168 L107,168 L114,208 L100,208 Z", 4],
  // colar
  ["M83,156 L100,156 L100,168 L89,168 Z", 1],
  ["M100,156 L117,156 L111,168 L100,168 Z", 3],
  // fundo da taça
  ["M62,128 L100,136 L100,156 L89,156 Z", 2],
  ["M138,128 L111,156 L100,156 L100,136 Z", 4],
  // alças
  ["M52,46 L14,46 L25,58 L54,58 Z", 1],
  ["M14,46 L14,86 L27,79 L25,58 Z", 2],
  ["M14,86 L56,126 L62,112 L27,79 Z", 3],
  ["M148,46 L146,58 L175,58 L186,46 Z", 2],
  ["M186,46 L175,58 L173,79 L186,86 Z", 4],
  ["M186,86 L173,79 L138,112 L144,126 Z", 4],
  // corpo
  ["M46,38 L76,38 L80,132 L62,128 Z", 1],
  ["M76,38 L100,38 L100,136 L80,132 Z", 0],
  ["M100,38 L124,38 L120,132 L100,136 Z", 2],
  ["M124,38 L154,38 L138,128 L120,132 Z", 3],
  // boca
  ["M38,20 L72,20 L76,38 L46,38 Z", 0],
  ["M72,20 L128,20 L124,38 L76,38 Z", 1],
  ["M128,20 L162,20 L154,38 L124,38 Z", 3],
];

const STAR = "M100,60 L104.8,75 L121.1,75 L107.9,84.2 L112.8,99.6 L100,90.4 L87.2,99.6 L92.1,84.2 L78.9,75 L95.2,75 Z";

/** De onde cada peça vem voando: sempre de fora para dentro, alternando o giro. */
function flight(index: number): React.CSSProperties {
  const side = index % 2 === 0 ? -1 : 1;
  return {
    "--i": index,
    "--dx": `${side * (26 + (index % 3) * 12)}px`,
    "--dy": `${-18 - (index % 4) * 9}px`,
    "--r": `${side * (18 + (index % 3) * 10)}deg`,
  } as React.CSSProperties;
}

/**
 * Troféu do campeão, desenhado em facetas chapadas como a estrela do CDB. As
 * peças se encaixam uma vez, quando ele aparece (classe .trophy). Vermelho com a
 * estrela quando o campeão é o Belo; cor de osso quando é outro clube.
 */
export function Trophy({ belo, season, className }: { belo: boolean; season?: number; className?: string }) {
  const tones = belo ? TONES.belo : TONES.outro;
  return (
    <svg viewBox="6 14 188 242" aria-hidden className={cn("trophy shrink-0 overflow-visible", className)}>
      {FACETS.map(([d, tone], index) => (
        // O contorno da própria cor fecha o fio escuro que sobra entre duas facetas.
        <path key={d} d={d} fill={tones[tone]} stroke={tones[tone]} strokeWidth="0.4" style={flight(index)} />
      ))}
      {belo ? <path d={STAR} fill="#f4f2ef" style={flight(FACETS.length)} /> : null}
      {season ? (
        <text
          x="100"
          y="243.5"
          textAnchor="middle"
          fill={belo ? "#ffffff" : "#0a0a0a"}
          className="font-display text-[14px] font-black tabular-nums"
        >
          {season}
        </text>
      ) : null}
    </svg>
  );
}
