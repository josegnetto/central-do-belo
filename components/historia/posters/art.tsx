"use client";

import { useRef, useState } from "react";
import { HistoryPhoto } from "@/components/historia/HistoryPhoto";
import { Shirt } from "@/components/historia/Shirt";
import type { Moment } from "@/lib/historia/data";
import { PHOTOS, photoSrc, type PhotoId } from "@/lib/historia/photos";
import { cn } from "@/lib/cn";

const PAPER = "#f4f2ef";
const INK = "#0a0a0a";
const wait = (ms: number) => ({ "--wait": `${ms}ms` }) as React.CSSProperties;

export interface ArtProps {
  moment: Moment;
  /** Quantas vezes a pessoa já mexeu neste cartaz. */
  step: number;
}

/** O tamanho que a foto ocupa: pela altura, porque as largas passam dos lados. */
const SIZES = "(min-width: 640px) 90vw, 130vw";

export interface Frame {
  id: PhotoId;
  color?: boolean;
  /** O botão que leva à próxima foto. */
  next: string;
}

/** As fotos de um ano. A próxima se abre pela estrela, por cima da atual. */
export function Photos({ frames, step }: { frames: Frame[]; step: number }) {
  const at = step % frames.length;
  const now = frames[at];
  const before = step ? frames[(step - 1) % frames.length] : null;
  const next = frames[(at + 1) % frames.length];
  return (
    <div className="photo-box absolute inset-0 overflow-hidden bg-black">
      {before ? <HistoryPhoto id={before.id} color={before.color} sizes={SIZES} pan alt="" className="absolute inset-0" /> : null}
      <div key={step} className={cn("absolute inset-0 overflow-hidden", step && "star-open")}>
        <HistoryPhoto id={now.id} color={now.color} sizes={SIZES} pan />
      </div>
      {frames.length > 1 ? <HistoryPhoto id={next.id} color={next.color} sizes={SIZES} alt="" className="invisible absolute inset-0 -z-10" /> : null}
    </div>
  );
}

/** A legenda e o autor, em cima da foto. Onde falta altura fica só o autor, a não ser que a legenda diga a data (`keep`). */
export function Credit({ id, keep, className }: { id: PhotoId; keep?: boolean; className?: string }) {
  return (
    <p className={cn("bg-black px-3 py-1.5 text-xs leading-snug text-white wide:px-4 wide:py-2 wide:text-sm flat:text-xs", className)}>
      <span className={keep ? undefined : "low:hidden flat:hidden"}>{PHOTOS[id].note} </span>
      <span className="text-white/75">Foto: {PHOTOS[id].by}.</span>
    </p>
  );
}

/** 1931: a casa onde o clube nasceu, com a primeira camisa no varal. */
export function House({ step }: ArtProps) {
  const lit = step % 2 === 0;
  return (
    <div className="relative h-full w-full">
      <svg aria-hidden viewBox="0 0 400 400" className="absolute inset-0 h-full w-full overflow-visible">
        <path d="M200 20 386 150v250H14V150z" fill={INK} />
        <path d="M290 40h44v76l-44-31z" fill={INK} />
        {[58, 274].map((x) => (
          <g key={x} fill={lit ? PAPER : "#262626"} className="transition-[fill] duration-300">
            <path d={`M${x} 190h31v36h-31zM${x + 37} 190h31v36h-31zM${x} 232h31v36h-31zM${x + 37} 232h31v36h-31z`} />
          </g>
        ))}
        <path d="M-40 128Q200 168 440 128" fill="none" stroke={PAPER} strokeWidth="5" />
      </svg>
      <div key={step} className="poster-swing absolute left-1/2 top-[34%] h-[66%] w-full -translate-x-1/2">
        <Shirt id="1931" className="h-full w-full" />
      </div>
    </div>
  );
}

/** O placar de chapa: uma linha por time, e o número vira no lugar. */
export function Board({ moment, step }: ArtProps) {
  const { game } = moment;
  if (!game) return null;
  return (
    <div className="flex h-full w-full flex-col justify-center">
      <div key={step} className="mx-auto flex h-full max-h-[78cqw] w-full flex-col gap-[2cqh]">
        {[game.home, game.away].map((side, i) => {
          const belo = side.name === "Botafogo-PB";
          return (
            <div key={side.name} className="flex min-h-0 flex-1 gap-[2cqh]">
              <div className={cn("flex min-w-0 flex-1 items-center gap-[4cqw] px-[5cqw]", "bg-[#1c1c1c]")}>
                {side.crest ? (
                  // eslint-disable-next-line @next/next/no-img-element -- escudo pequeno, já no tamanho certo
                  <img src={side.crest} alt="" className="h-[33cqh] w-[22cqw] shrink-0 object-contain" />
                ) : (
                  <span className="flex h-[min(26cqh,24cqw)] w-[min(26cqh,24cqw)] shrink-0 items-center justify-center rounded-full bg-white font-display text-[min(7cqh,6cqw)] font-black text-black">{side.short}</span>
                )}
                <span className="display-title min-w-0 text-[min(15cqh,7.4cqw)] leading-none">{side.short}</span>
              </div>
              <span className={cn("poster-flip display-title flex w-[34cqw] items-center justify-center text-[min(44cqh,34cqw)] leading-none", belo ? "bg-accent-fill text-white" : "bg-white text-black")} style={wait(200 + i * 260)}>
                {side.goals}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SHOUTS = [["Gol!"], ["Foi", "lindo!"], ["Foi", "belo!"], ["Belo!", "Belo!", "Belo!"]];

/** Anos 50: o grito de Tonico, cada vez maior. */
export function Shout({ step }: { step: number }) {
  const lines = SHOUTS[Math.min(step, SHOUTS.length - 1)];
  const size = ["min(27cqw,50cqh)", "min(19cqw,32cqh)", "min(21cqw,32cqh)", "min(21cqw,23cqh)"][Math.min(step, 3)];
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div key={step} className="poster-shout relative bg-white px-[6cqw] py-[5cqh] text-black">
        {lines.map((line, i) => (
          <span key={i} className={cn("display-title block leading-[0.92]", i === lines.length - 1 && "text-accent-deep")} style={{ fontSize: size }}>
            {line}
          </span>
        ))}
        <svg aria-hidden viewBox="0 0 60 60" className="absolute left-[12%] top-[calc(100%-1px)] h-[11cqh] w-auto">
          <path d="M0 0h60L8 60z" fill="#fff" />
        </svg>
      </div>
    </div>
  );
}

/** Pontos dentro da estrela da foto, para saber quando ela ficou toda pintada. */
const SPOTS = [[575,242],[560,257],[575,257],[560,273],[575,273],[545,288],[560,288],[575,288],[590,288],[469,302],[485,302],[499,302],[515,302],[530,302],[545,302],[560,302],[575,302],[590,302],[606,302],[620,302],[636,302],[651,302],[666,302],[485,318],[499,318],[515,318],[530,318],[545,318],[560,318],[575,318],[590,318],[606,318],[620,318],[636,318],[499,333],[515,333],[530,333],[545,333],[560,333],[575,333],[590,333],[606,333],[515,348],[530,348],[545,348],[560,348],[575,348],[590,348],[606,348],[515,363],[530,363],[545,363],[560,363],[575,363],[590,363],[606,363],[499,378],[515,378],[530,378],[590,378],[606,378],[620,378],[485,394],[499,394],[620,394]];
const BRUSH = 46;

/** Anos 70: a estrela branca do escudo, para pintar com o dedo ou com o mouse, numa camisa de verdade. */
export function PaintStar({ step, onDone }: { step: number; onDone: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const left = useRef(SPOTS);
  const [trail, setTrail] = useState<number[][]>([]);
  const done = step > 0;
  const [white, red] = [photoSrc("estrela"), photoSrc("estrela", true)];

  function paint(event: React.PointerEvent) {
    const frame = svg.current?.getScreenCTM();
    if (done || !frame || (event.pointerType !== "mouse" && !event.buttons)) return;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
    setTrail((all) => [...all, [Math.round(at.x), Math.round(at.y)]]);
    left.current = left.current.filter(([x, y]) => Math.hypot(x - at.x, y - at.y) > BRUSH);
    if (left.current.length < SPOTS.length * 0.08) onDone();
  }

  return (
    <svg ref={svg} role="img" aria-label={PHOTOS.estrela.note} viewBox="215 20 690 690" preserveAspectRatio="xMidYMid slice" onPointerDown={paint} onPointerMove={paint} className={cn("absolute inset-0 h-full w-full", !done && "cursor-crosshair")}>
      <image href={white.srcSet.split(" ")[2]} width={white.width} height="960" />
      <mask id="tinta" maskUnits="userSpaceOnUse" x="0" y="0" width={white.width} height="960">
        <polyline points={trail.map((p) => p.join()).join(" ")} fill="none" stroke="#fff" strokeWidth={BRUSH * 2} strokeLinecap="round" strokeLinejoin="round" />
        {done ? <circle cx="553" cy="322" r="1100" fill="#fff" className="ink-flood" /> : null}
      </mask>
      <image href={red.srcSet.split(" ")[2]} width={white.width} height="960" mask="url(#tinta)" />
    </svg>
  );
}

const STRIPS = 28;

/** 1998: a arquibancada de verdade, cortada em faixas que sobem uma depois da outra: a ola. */
export function Crowd({ step }: { step: number }) {
  const { srcSet, width } = photoSrc("torcida-2026");
  const [small, , big] = srcSet.split(" ");
  return (
    <div key={step} role="img" aria-label={PHOTOS["torcida-2026"].note} className="crowd-box relative h-full w-full overflow-hidden" style={{ "--small": `url(${small})`, "--big": `url(${big})`, "--ratio": width / 960 } as React.CSSProperties}>
      {Array.from({ length: STRIPS }, (_, i) => (
        <span key={i} className={cn("crowd-strip absolute inset-y-0", step > 0 && "poster-ola")} style={{ left: `${(i / STRIPS) * 100}%`, width: `${100 / STRIPS + 0.1}%`, "--i": i / STRIPS, ...wait(i * 45) } as React.CSSProperties} />
      ))}
    </div>
  );
}
