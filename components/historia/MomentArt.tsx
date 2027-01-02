"use client";

import { useEffect, useState } from "react";
import { number } from "@/components/estatisticas/parts";
import { Cup, Shirt, Star } from "@/components/historia/Shirt";
import { Ball, Stadium } from "@/components/minigames/goal";
import type { Moment, MomentArt as Art } from "@/lib/historia/data";
import { burst, centerOf, flyText } from "@/lib/minigames/juice";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const HINT = "absolute inset-x-0 bottom-4 text-center font-display text-sm font-bold md:bottom-6 md:text-base";

function Scores({ games }: Pick<Extract<Art, { kind: "score" }>, "games">) {
  const [open, setOpen] = useState(0);
  const game = games[open];
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-4 md:gap-6">
      <div key={open} className="swap-in grid w-full max-w-md grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-4">
        {[game.home, game.away].map((side, i) => (
          <div key={side.name} className={cn("flex min-w-0 flex-col items-center gap-2 text-center", i === 1 && "order-3")}>
            {side.crest ? (
              // eslint-disable-next-line @next/next/no-img-element -- escudo pequeno, já no tamanho certo
              <img src={side.crest} alt="" className="h-14 w-14 object-contain md:h-24 md:w-24" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white font-display text-sm font-black text-black md:h-24 md:w-24 md:text-2xl">
                {side.short}
              </span>
            )}
            <span className="font-display text-sm font-bold leading-tight md:text-base">{side.name}</span>
          </div>
        ))}
        <span className="display-title order-2 whitespace-nowrap text-5xl tabular-nums md:text-8xl">
          {game.home.goals}
          <span className="mx-1.5 text-2xl opacity-60 md:text-4xl">×</span>
          {game.away.goals}
        </span>
      </div>
      <p className="text-sm">{game.place}</p>
      {games.length > 1 ? (
        <div className="flex gap-1.5">
          {games.map((g, i) => (
            <button
              key={g.place}
              type="button"
              aria-pressed={i === open}
              onClick={() => {
                setOpen(i);
                sound.kick();
              }}
              className={cn("h-11 px-4 font-display text-sm font-bold transition-colors", i === open ? "bg-black text-white" : "bg-black/20 hover:bg-black/40")}
            >
              {i + 1}º jogo
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const PER_DOT = 100;
const COLUMNS = 38;
const dot = (i: number) => `M${(i % COLUMNS) * 10 + 5} ${Math.floor(i / COLUMNS) * 10 + 5}h0`;

/** Cada ponto é um grupo de cem pessoas; o estádio vai enchendo. */
function Crowd({ people }: { people: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let frame = 0;
    let start = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (now: number) => {
      start ||= now;
      const t = calm ? 1 : Math.min(1, (now - start) / 1900);
      setCount(Math.round(people * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [people]);
  const total = Math.round(people / PER_DOT);
  const full = Math.round(count / PER_DOT);
  const all = Array.from({ length: total }, (_, i) => i);
  // Três desenhos só, um por cor, em vez de centenas de bolinhas.
  const paint = (test: (i: number) => boolean) => all.filter(test).map(dot).join("");
  const rows = Math.ceil(total / COLUMNS);
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-4 md:gap-5 md:p-8">
      <p className="display-title text-center text-5xl tabular-nums md:text-7xl">{number(count)}</p>
      <svg aria-hidden viewBox={`0 0 ${COLUMNS * 10} ${rows * 10}`} className="min-h-0 w-full flex-1" strokeLinecap="round" strokeWidth="7" fill="none">
        <path d={paint((i) => i >= full)} stroke="#2a2a2a" />
        <path d={paint((i) => i < full && (i * 7) % 5 < 2)} stroke="#e8352b" />
        <path d={paint((i) => i < full && (i * 7) % 5 >= 2)} stroke="#f4f2ef" />
      </svg>
      <p className="text-center text-sm text-muted">Cada ponto são cem pessoas</p>
    </div>
  );
}

const WORDS = ["Gol!", "Foi lindo!", "Foi belo!", "Belo!", "Belo! Belo!"];

function Shout() {
  const [times, setTimes] = useState(0);
  return (
    <button
      type="button"
      onClick={(event) => {
        const at = event.detail > 0 ? { x: event.clientX, y: event.clientY } : centerOf(event.currentTarget);
        sound.goal(times);
        burst(at, 40 + times * 8, ["#0a0a0a", "#fff", "#e8352b"]);
        flyText(at, WORDS[Math.min(times + 1, WORDS.length - 1)], "#fff");
        navigator.vibrate?.([30, 40, 60]);
        setTimes(times + 1);
      }}
      className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden"
    >
      <span
        key={times}
        className="ask-in relative bg-white px-6 py-4 text-black transition-transform group-active:scale-90 md:px-10 md:py-7"
      >
        <span className="display-title block text-4xl md:text-7xl">{WORDS[Math.min(times, WORDS.length - 1)]}</span>
        <span aria-hidden className="absolute -bottom-4 left-10 h-8 w-8 rotate-45 bg-white" />
      </span>
      <span className={HINT}>{times === 0 ? "Toque e grite com Tonico" : times < 4 ? "De novo, mais alto" : "Pegou"}</span>
    </button>
  );
}

function PaintStar() {
  const [red, setRed] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={red}
      onClick={(event) => {
        setRed(!red);
        if (red) return sound.kick();
        sound.win();
        burst(centerOf(event.currentTarget), 60);
        navigator.vibrate?.([20, 30, 60]);
      }}
      className="group relative flex h-full w-full cursor-pointer items-center justify-center"
    >
      <Star
        fill={red ? "#e8352b" : "#141414"}
        className={cn("h-[68%] w-auto transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-active:scale-90", red ? "rotate-[72deg] scale-110" : "group-hover:scale-105")}
      />
      <span className={HINT}>{red ? "Essa é a estrela do Belo" : "Toque para pintar"}</span>
    </button>
  );
}

export function MomentArt({ moment }: { moment: Moment }) {
  const { art, tone } = moment;
  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden",
        tone === "red" ? "bg-accent-fill text-white" : tone === "paper" ? "bg-[#f4f2ef] text-black" : "bg-[#151515] text-white",
      )}
    >
      {art.kind === "shirt" ? <Shirt id={art.shirt} className="art-in absolute inset-0 m-auto h-[86%] w-auto" /> : null}
      {art.kind === "cup" ? (
        <div className="flex h-full items-center justify-center gap-5 p-4 md:flex-col md:gap-6">
          <Cup className={cn("art-in h-[72%] w-auto shrink-0 md:h-[56%]", tone === "red" ? "text-white" : "text-accent")} />
          <span className="min-w-0 md:text-center">
            <span className="display-title block text-[clamp(1.75rem,8.5vw,2.25rem)] md:text-6xl">{art.total}</span>
            <span className="mt-1.5 block text-sm md:text-base">{art.label}</span>
          </span>
        </div>
      ) : null}
      {art.kind === "score" ? <Scores games={art.games} /> : null}
      {art.kind === "crowd" ? <Crowd people={art.people} /> : null}
      {art.kind === "shout" ? <Shout /> : null}
      {art.kind === "star" ? <PaintStar /> : null}
      {art.kind === "stadium" ? (
        <svg aria-hidden viewBox="0 0 400 340" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full">
          <Stadium party />
          <g transform="translate(200 290)">
            <Ball />
          </g>
        </svg>
      ) : null}
    </div>
  );
}
