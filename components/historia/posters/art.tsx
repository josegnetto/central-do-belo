"use client";

import { useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Trophy } from "@/components/football/Trophy";
import { Cup, Shirt, STAR, Star } from "@/components/historia/Shirt";
import { STATE_TITLES, type Moment } from "@/lib/historia/data";
import { cn } from "@/lib/cn";

const RED = "#d92d24";
const PAPER = "#f4f2ef";
const INK = "#0a0a0a";
const wait = (ms: number) => ({ "--wait": `${ms}ms` }) as React.CSSProperties;

export interface ArtProps {
  moment: Moment;
  /** Quantas vezes a pessoa já mexeu neste cartaz. */
  step: number;
  onDone: () => void;
}

/** 1931: a casa onde o clube nasceu, com a primeira camisa no varal. */
function House({ step }: ArtProps) {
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

/** Uma taça com o nome gravado. */
function Engraved({ text, size, ink }: { text: string; size: number; ink: string }) {
  return (
    <span aria-hidden className="relative block h-full w-full">
      <Cup className="h-full w-full" />
      <svg viewBox="0 0 80 96" className="absolute inset-0 h-full w-full">
        <text x="40" y={27 + size * 0.36} textAnchor="middle" fontSize={size} fill={ink} className="display-title">
          {text}
        </text>
      </svg>
    </span>
  );
}

/** 1932: uma taça só, enorme. */
function FirstCup({ step }: ArtProps) {
  return (
    <div key={step} className="poster-lift h-full w-full text-white">
      <Engraved text="1ª" size={22} ink={RED} />
    </div>
  );
}

/** 1936: três seguidos, em escada. */
function ThreeCups({ step }: ArtProps) {
  return (
    <div key={step} className="flex h-full w-full items-end justify-center">
      {[36, 37, 38].map((year, i) => (
        <div key={year} className={cn("poster-lift h-[min(72cqh,44cqw)] min-w-0 flex-1", i === 1 ? "text-white" : "text-black")} style={{ marginBottom: `calc(${i} * (100cqh - min(72cqh, 44cqw)) / 2)`, ...wait(i * 220) }}>
          <Engraved text={String(year)} size={19} ink={i === 1 ? "#000" : "#fff"} />
        </div>
      ))}
    </div>
  );
}

/** 1937: a camisa preta e branca ganha o vermelho de cima para baixo. */
function RedArrives({ step }: ArtProps) {
  return (
    <div className="relative h-full w-full">
      <Shirt id="1931" className="absolute inset-0 h-full w-full" />
      <Shirt key={step} id="1937" className="poster-pour absolute inset-0 h-full w-full" />
    </div>
  );
}

/** 1944: a volta, girando a camisa. */
function BackAgain({ step }: ArtProps) {
  return (
    <div className="h-full w-full [perspective:1200px]">
      <Shirt key={step} id="1944" className="poster-spin h-full w-full" />
    </div>
  );
}

/** O placar de chapa: uma linha por time, e o número vira no lugar. */
function Board({ moment, step }: ArtProps) {
  if (moment.art.kind !== "score") return null;
  const game = moment.art.games[step % moment.art.games.length];
  return (
    <div className="flex h-full w-full flex-col justify-center">
      <div key={step} className="mx-auto flex h-full max-h-[78cqw] w-full flex-col gap-[2cqh]">
        {[game.home, game.away].map((side, i) => {
          const belo = side.name === "Botafogo-PB";
          return (
            <div key={side.name} className="flex min-h-0 flex-1 gap-[2cqh]">
              <div className={cn("flex min-w-0 flex-1 items-center gap-[4cqw] px-[5cqw]", moment.tone === "red" ? "bg-black" : "bg-[#1c1c1c]")}>
                {side.crest ? (
                  // eslint-disable-next-line @next/next/no-img-element -- escudo pequeno, já no tamanho certo
                  <img src={side.crest} alt="" className="h-[33cqh] w-[22cqw] shrink-0 object-contain" />
                ) : (
                  <span className="flex h-[min(26cqh,24cqw)] w-[min(26cqh,24cqw)] shrink-0 items-center justify-center rounded-full bg-white font-display text-[min(7cqh,6cqw)] font-black text-black">{side.short}</span>
                )}
                <span className="display-title min-w-0 text-[min(15cqh,7.4cqw)] leading-none">{side.short}</span>
              </div>
              <span className={cn("poster-flip display-title flex w-[34cqw] items-center justify-center text-[min(44cqh,34cqw)] leading-none", belo && moment.tone !== "red" ? "bg-accent-fill text-white" : belo ? "bg-white text-accent-deep" : "bg-white text-black")} style={wait(200 + i * 260)}>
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
function Shout({ step }: ArtProps) {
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

/** 1970: as quinze conquistas, uma estrela por ano. As três do tri, em vermelho. */
function FifteenStars({ step }: ArtProps) {
  return (
    <div key={step} className="mx-auto grid h-full w-full max-w-[165cqh] grid-cols-5 grid-rows-3 gap-x-[1cqw]">
      {STATE_TITLES.slice(0, 15).map((year, i) => (
        <span key={year} className="poster-pop relative flex min-h-0 items-center justify-center" style={wait(i * 70)}>
          <Star fill={i > 11 ? RED : PAPER} className="h-full w-full" />
          <span aria-hidden className={cn("absolute font-display text-[min(5.4cqw,8cqh)] font-black leading-none tabular-nums", i > 11 ? "text-white" : "text-black")}>{year % 100}</span>
        </span>
      ))}
    </div>
  );
}

const inStar = (() => {
  // Os dez cantos da estrela, para saber se um ponto está dentro dela.
  const corners = [[0, -16], [4.2, -5.2], [15.4, -5], [6.5, 2.1], [9.6, 13], [0, 6.6], [-9.6, 13], [-6.5, 2.1], [-15.4, -5], [-4.2, -5.2]];
  return (x: number, y: number) =>
    corners.reduce((inside, [ax, ay], i) => {
      const [bx, by] = corners[(i + 9) % 10];
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside;
    }, false);
})();
const SPOTS = Array.from({ length: 34 * 34 }, (_, i) => [(i % 34) - 16.5, Math.floor(i / 34) - 16.5]).filter(([x, y]) => inStar(x, y));
const BRUSH = 3.4;

/** Anos 70: a estrela branca do escudo, para pintar com o dedo ou com o mouse. */
function PaintStar({ step, onDone }: ArtProps) {
  const svg = useRef<SVGSVGElement>(null);
  const left = useRef(SPOTS);
  const [trail, setTrail] = useState<[number, number][]>([]);
  const done = step > 0;

  function paint(event: React.PointerEvent) {
    const frame = svg.current?.getScreenCTM();
    if (done || !frame || (event.pointerType !== "mouse" && !event.buttons)) return;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
    const [x, y] = [(at.x - 200) / 9.2, (at.y - 190) / 9.2];
    if (Math.hypot(x, y) > 22) return;
    setTrail((all) => [...all, [x, y]]);
    left.current = left.current.filter(([a, b]) => Math.hypot(a - x, b - y) > BRUSH);
    if (left.current.length < SPOTS.length * 0.1) onDone();
  }

  return (
    <svg ref={svg} aria-hidden viewBox="0 0 400 400" onPointerDown={paint} onPointerMove={paint} className="h-full w-full cursor-crosshair">
      <path d="M40 24h320v190c0 96-78 148-160 178C118 362 40 310 40 214z" fill={INK} />
      <path d="M58 42h284v172c0 84-68 130-142 158C126 344 58 298 58 214z" fill="none" stroke={PAPER} strokeWidth="7" />
      <clipPath id="estrela-para-pintar">
        <path d={STAR} />
      </clipPath>
      <g transform="translate(200 190) scale(9.2)">
        <path d={STAR} fill={PAPER} />
        <g clipPath="url(#estrela-para-pintar)">
          <polyline points={trail.map((p) => p.join()).join(" ")} fill="none" stroke={RED} strokeWidth={BRUSH * 2} strokeLinecap="round" strokeLinejoin="round" />
          {done ? <circle r="17" fill={RED} className="poster-pop" /> : null}
        </g>
      </g>
    </svg>
  );
}

const TOWERS = [[52, 96], [348, 96], [22, 214], [378, 214]];

/** 1975: o Almeidão à noite. Os refletores acendem um por um. */
function Almeidao({ step }: ArtProps) {
  const lit = step % 2 === 0;
  return (
    <svg key={step} aria-hidden viewBox="0 0 400 330" className="h-full w-full overflow-visible">
      {TOWERS.slice(0, 2).map(([x, y], i) => (
        <Tower key={x} x={x} y={y} lit={lit} i={i} />
      ))}
      <ellipse cx="200" cy="222" rx="190" ry="104" fill={PAPER} />
      <ellipse cx="200" cy="208" rx="190" ry="104" fill={RED} />
      <ellipse cx="200" cy="211" rx="172" ry="91" fill={PAPER} />
      <ellipse cx="200" cy="214" rx="155" ry="79" fill={INK} />
      <ellipse cx="200" cy="217" rx="139" ry="68" fill={RED} />
      <g className={lit ? "poster-light" : undefined} style={wait(900)}>
        <ellipse cx="200" cy="220" rx="123" ry="57" fill={lit ? "#2fa35c" : "#17392a"} />
        <g fill="none" stroke={PAPER} strokeOpacity={lit ? 1 : 0.3} strokeWidth="2.5">
          <path d="M122 190h156l20 60H102zM200 190v60M115 205h22l-5 27h-26M285 205h-22l5 27h26" />
          <ellipse cx="200" cy="219" rx="23" ry="11" />
        </g>
      </g>
      {TOWERS.slice(2).map(([x, y], i) => (
        <Tower key={x} x={x} y={y} lit={lit} i={i + 2} />
      ))}
    </svg>
  );
}

function Tower({ x, y, lit, i }: { x: number; y: number; lit: boolean; i: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-4-48h8l3 120H-7z" fill="#5a5a5a" />
      <path d="M-27-84h54v40h-54z" fill="#2b2b2b" />
      <g className={lit ? "poster-light" : undefined} style={wait(150 + i * 190)} fill={lit ? "#fff" : "#444"}>
        {[-17, 0, 17].map((cx) => (
          <path key={cx} d={`M${cx - 6}-79h12v13h-12zM${cx - 6}-62h12v13h-12z`} />
        ))}
      </g>
    </g>
  );
}

const ROWS = [
  { many: 26, tall: 30 },
  { many: 20, tall: 37 },
  { many: 15, tall: 46 },
  { many: 11, tall: 58 },
];
const COATS = [PAPER, RED, "#8d8a86", PAPER, RED, PAPER, "#5c5a57"];
const SKINS = ["#c68a5e", "#8a5a3a", "#e0ac83", "#6b432b", "#a8714a"];

/** 1998: a arquibancada, de ponta a ponta, puxando a ola. */
export function Crowd({ step }: { step: number }) {
  return (
    <div key={step} aria-hidden className="flex h-full w-full flex-col overflow-hidden">
      <div className="relative mt-auto h-full max-h-[46vw] flat:min-h-[24vw] w-full shrink-0">
      {ROWS.map((row, r) => (
        <div key={r} className="absolute inset-x-[-3%] flex" style={{ top: `${[2, 20, 41, 64][r]}%`, height: `${row.tall + 14}%` }}>
          {Array.from({ length: row.many }, (_, i) => {
            const seed = i * 5 + r * 11;
            const up = seed % 3 === 0;
            return (
              <svg key={i} viewBox="0 0 60 100" preserveAspectRatio="xMidYMin meet" className="poster-ola h-full min-w-0 flex-1 overflow-visible" style={wait((i / row.many) * 1300 + r * 40)}>
                <g fill="none" stroke={SKINS[seed % 5]} strokeWidth="10" strokeLinecap="round">
                  {up ? <path d="M14 54 6 14M46 54l8-40" /> : null}
                </g>
                <circle cx="30" cy="25" r="15" fill={SKINS[seed % 5]} />
                <path d="M15 23a15 15 0 0 1 30 0c-8-5-22-5-30 0z" fill={seed % 4 === 1 ? RED : "#1b1411"} />
                <path d="M2 140V62c0-13 11-19 28-19s28 6 28 19v78z" fill={COATS[seed % 7]} stroke={INK} strokeWidth="3" />
              </svg>
            );
          })}
        </div>
      ))}
      </div>
    </div>
  );
}

/** 2003: só os dois primeiros subiam. O Belo foi o terceiro. */
function Podium({ step }: ArtProps) {
  return (
    <div className="mx-auto flex h-full w-full max-w-[120cqh] items-end gap-[1.5cqw]">
      {[
        { place: 2, tall: "56%", up: true },
        { place: 1, tall: "74%", up: true },
        { place: 3, tall: "42%", up: false },
      ].map(({ place, tall, up }, i) => (
        <div key={place} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
          {up ? (
            <ArrowUp aria-hidden strokeWidth={3.5} className="poster-hint mb-[2cqh] h-[15cqh] w-[15cqh] text-black" />
          ) : (
            <Star key={step} fill={RED} className={cn("mb-[1cqh] h-[24cqh] w-[24cqh]", step && "poster-miss")} />
          )}
          <div className={cn("poster-grow flex w-full items-center justify-center text-white", up ? "bg-black" : "bg-accent-fill")} style={{ height: tall, ...wait(i * 120) }}>
            <span className="display-title text-[min(20cqw,27cqh)] leading-none">{place}º</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** 2019: três faixas seguidas, e uma que ficou só no contorno. */
function Stripes({ step }: ArtProps) {
  return (
    <div key={step} className="flex h-full w-full flex-col justify-center gap-[2cqh]">
      {[2017, 2018, 2019].map((year, i) => (
        <div key={year} className={cn("poster-slide flex min-h-0 flex-1 items-center justify-between gap-3 overflow-hidden px-[4cqw]", i === 2 ? "bg-accent-fill text-white" : "bg-white text-black")} style={wait(i * 180)}>
          <span className="display-title text-[min(22cqh,20cqw)] leading-none tabular-nums">{year}</span>
          <Star className="h-[13cqh] w-[13cqh]" />
        </div>
      ))}
      <div className="poster-slide flex min-h-0 flex-[0.62] items-center justify-between gap-3 border-[3px] border-dashed border-white/60 px-[4cqw]" style={wait(640)}>
        <span className="font-display text-[min(8cqh,5.4cqw)] font-black leading-none">Copa do Nordeste</span>
        <span className="font-display text-[min(8cqh,5.4cqw)] font-black leading-none">vice</span>
      </div>
    </div>
  );
}

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const at = (turn: number) => `${(Math.cos(turn) * 1400).toFixed(1)} ${(Math.sin(turn) * 1400).toFixed(1)}`;
  const start = (i / 12) * Math.PI * 2;
  return `M0 0L${at(start)}L${at(start + Math.PI / 12)}z`;
}).join("");

/** 2026: a taça de verdade, com os raios girando atrás. */
function LastCup({ step }: ArtProps) {
  return (
    <div className="relative h-full w-full">
      <svg aria-hidden viewBox="-200 -200 400 400" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={RAYS} fill="#b9241c" className="poster-rays" />
      </svg>
      <div key={step} className="poster-lift relative flex h-full justify-center">
        <Trophy competition="paraibano" mini={false} className="h-full w-auto" />
      </div>
    </div>
  );
}

export const ART: Record<number, (props: ArtProps) => React.ReactNode> = {
  1931: House,
  1932: FirstCup,
  1936: ThreeCups,
  1937: RedArrives,
  1944: BackAgain,
  1951: Board,
  1955: Shout,
  1970: FifteenStars,
  1973: PaintStar,
  1975: Almeidao,
  1980: Board,
  2003: Podium,
  2013: Board,
  2019: Stripes,
  2026: LastCup,
};
