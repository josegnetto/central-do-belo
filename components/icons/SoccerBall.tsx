import { useId } from "react";

/** Ponto de um polígono regular (centro, raio, ângulo em graus). */
function point(cx: number, cy: number, r: number, deg: number): string {
  const rad = (deg * Math.PI) / 180;
  return `${(cx + r * Math.cos(rad)).toFixed(2)},${(cy + r * Math.sin(rad)).toFixed(2)}`;
}

function pentagon(cx: number, cy: number, r: number, rotation: number): string {
  return [0, 1, 2, 3, 4].map((k) => point(cx, cy, r, rotation + k * 72)).join(" ");
}

const ANGLES = [-90, -18, 54, 126, 198];

/**
 * Bola de futebol (o desenho clássico, pentágono no meio e gomos na borda).
 * Branca com os gomos escuros, para ler bem sobre o fundo preto do site.
 */
export function SoccerBall({ className, title }: { className?: string; title?: string }) {
  const clip = useId();
  return (
    <svg viewBox="0 0 24 24" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clip}>
          <circle cx="12" cy="12" r="11" />
        </clipPath>
      </defs>
      <circle cx="12" cy="12" r="11" fill="#fff" />
      <g clipPath={`url(#${clip})`}>
        {/* Gomos da borda, cortados pelo círculo */}
        {ANGLES.map((a) => {
          const [cx, cy] = point(12, 12, 11.2, a).split(",").map(Number);
          return <polygon key={a} points={pentagon(cx, cy, 3.3, a + 180)} fill="#141414" />;
        })}
        {/* Costuras do centro até a borda */}
        <g stroke="#141414" strokeWidth="1.1" strokeLinecap="round">
          {ANGLES.map((a) => (
            <line key={a} x1={point(12, 12, 3.6, a).split(",")[0]} y1={point(12, 12, 3.6, a).split(",")[1]} x2={point(12, 12, 8.4, a).split(",")[0]} y2={point(12, 12, 8.4, a).split(",")[1]} />
          ))}
        </g>
      </g>
      <polygon points={pentagon(12, 12, 3.6, -90)} fill="#141414" />
      <circle cx="12" cy="12" r="11" fill="none" stroke="#141414" strokeWidth="0.9" />
    </svg>
  );
}
