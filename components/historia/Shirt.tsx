import { useId } from "react";
import type { ShirtId } from "@/lib/historia/data";

export const BODY = "M70 20 38 32 8 78l32 20 12-15v99h96V83l12 15 32-20-30-46-32-12c-6 17-54 17-60 0z";
export const STAR = "M0-16 4.2-5.2 15.4-5 6.5 2.1 9.6 13 0 6.6-9.6 13-6.5 2.1-15.4-5-4.2-5.2z";

const BLACK = "#141414";
const WHITE = "#fbfaf8";
const RED = "#e8352b";

function Pattern({ id }: { id: ShirtId }) {
  const stripes = (width: number) =>
    Array.from({ length: Math.ceil(200 / width / 2) }, (_, i) => `M${i * width * 2} 0h${width}v200h${-width}z`).join("");
  switch (id) {
    case "1931":
      return (
        <>
          <rect width="200" height="200" fill={WHITE} />
          <path d="M0 0h100v200H0z" fill={BLACK} />
        </>
      );
    case "1937":
      return (
        <>
          <rect width="200" height="200" fill={WHITE} />
          <path d="M0 0h200v52H0zM0 124h200v24H0z" fill={BLACK} />
          <path d="M0 76h200v24H0zM0 172h200v28H0z" fill={RED} />
        </>
      );
    case "1944":
      return <rect width="200" height="200" fill={WHITE} />;
    default:
      return (
        <>
          <rect width="200" height="200" fill={WHITE} />
          <path d={stripes(16)} transform="translate(-4)" fill={BLACK} />
        </>
      );
  }
}

/** A camisa de cada época. É um desenho: as fontes contam as cores, não o modelo exato. */
export function Shirt({ id, className }: { id: ShirtId; className?: string }) {
  const clip = useId();
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      <clipPath id={clip}>
        <path d={BODY} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <Pattern id={id} />
        {/* Costura das mangas e dobra do lado: dão corpo sem degradê. */}
        <path d="M52 83 47 34M148 83l5-49" stroke="#000" strokeOpacity=".28" strokeWidth="2.5" fill="none" />
        <path d="M134 84c6 36 2 66 8 100h10V80z" fill="#000" fillOpacity=".12" />
      </g>
      <path d={BODY} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M70 20c6 17 54 17 60 0" fill="none" stroke={id === "1937" ? RED : BLACK} strokeWidth="7" strokeLinecap="round" />
      {id === "1944" ? <path d={STAR} transform="translate(100 92) scale(1.75)" fill={BLACK} /> : null}
      {id === "1950" || id === "1970" ? (
        <g transform="translate(122 76)">
          <path d="M-14-15h28v17c0 9-7 14-14 17-7-3-14-8-14-17z" fill={BLACK} stroke={WHITE} strokeWidth="2.5" />
          <path d={STAR} transform="scale(.66)" fill={id === "1970" ? RED : WHITE} />
        </g>
      ) : null}
    </svg>
  );
}

/** A estrela solta, para pintar e para os marcos da linha do tempo. */
export function Star({ className, fill = "currentColor" }: { className?: string; fill?: string }) {
  return (
    <svg aria-hidden viewBox="-17 -18 34 34" className={className}>
      <path d={STAR} fill={fill} className="transition-[fill] duration-500" />
    </svg>
  );
}

/** A taça, chapada. `hollow` é a que ainda se discute. */
export function Cup({ className, hollow = false }: { className?: string; hollow?: boolean }) {
  const look = hollow ? { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeDasharray: "5 4" } : { fill: "currentColor" };
  return (
    <svg aria-hidden viewBox="0 0 80 96" className={className}>
      <path d="M18 14H6c0 20 6 28 18 30M62 14h12c0 20-6 28-18 30" fill="none" stroke="currentColor" strokeWidth={hollow ? 3 : 6} strokeDasharray={hollow ? "5 4" : undefined} />
      <path d="M18 6h44v22c0 18-9 28-17 31v11h9v8H26v-8h9V59c-8-3-17-13-17-31z" {...look} />
      <path d="M20 82h40v10H20z" {...look} />
    </svg>
  );
}
