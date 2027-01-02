"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Confetti } from "@/components/minigames/Confetti";
import { Ball, GOAL, Keeper, SPOT, Stadium } from "@/components/minigames/goal";
import { ShareResult } from "@/components/minigames/ShareResult";
import { burst, flyText, shake } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { save, useSaved } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const SLUG = "penalti";
const KICKS = 5;
/** O anel fecha de RING até zero; no ponto certo, ele encosta no alvo. */
const RING = 62;
const TARGET = 15;
const SWEET = 6;

type Outcome = "goal" | "saved" | "post" | "out";
type Point = { x: number; y: number };

const WORDS: Record<Outcome, string[]> = {
  goal: ["Gol!", "Golaço!", "Lá dentro!", "É rede!"],
  saved: ["Defendeu!", "Pegou!", "Espalmou!"],
  post: ["Na trave!"],
  out: ["Para fora!", "Na arquibancada!"],
};

/** Os seis cantos que o goleiro conhece: 0 a 2 em cima, 3 a 5 embaixo. */
const zoneOf = ({ x, y }: Point) => (y < 145 ? 0 : 3) + (x < 147 ? 0 : x > 253 ? 2 : 1);

interface Dive {
  dx: number;
  dy: number;
  turn: number;
}
const DIVES: Dive[] = [
  { dx: -62, dy: -22, turn: -50 },
  { dx: 0, dy: -20, turn: 0 },
  { dx: 62, dy: -22, turn: 50 },
  { dx: -62, dy: 26, turn: -78 },
  { dx: 0, dy: 10, turn: 0 },
  { dx: 62, dy: 26, turn: 78 },
];
const KEEPER = { x: 200, y: 156 };

/** O goleiro pula mais para onde a pessoa já bateu. */
function chooseDive(past: number[]): number {
  const weight = DIVES.map((_, zone) => {
    const center = zone % 3 === 1 ? 0.5 : 1;
    const same = past.filter((p) => p === zone).length;
    const side = past.filter((p) => p % 3 === zone % 3).length;
    return center + same * 1.6 + side * 0.5;
  });
  let roll = Math.random() * weight.reduce((a, b) => a + b, 0);
  return Math.max(0, weight.findIndex((w) => (roll -= w) < 0));
}

/** O que falta para o corpo esticado do goleiro, do quadril às luvas, chegar na bola. */
function gapToKeeper(ball: Point, dive: Dive): { x: number; y: number; size: number } {
  const angle = (dive.turn * Math.PI) / 180;
  const body = { x: KEEPER.x + dive.dx, y: KEEPER.y + dive.dy };
  const reach = { x: Math.sin(angle) * 46, y: -Math.cos(angle) * 46 };
  const t = Math.max(-0.5, Math.min(1, ((ball.x - body.x) * reach.x + (ball.y - body.y) * reach.y) / 46 ** 2));
  const x = ball.x - body.x - reach.x * t;
  const y = ball.y - body.y - reach.y * t;
  return { x, y, size: Math.hypot(x, y) };
}

interface Shot {
  to: Point;
  outcome: Outcome;
  dive: Dive;
  /** 0 = em cheio; 1 = fraquinha. */
  weak: number;
  /** Soltou no ponto exato. */
  perfect: boolean;
  word: string;
}

function shoot(aim: Point, ring: number, past: number[]): Shot {
  const dive = DIVES[chooseDive(past)];
  const weak = Math.max(0, Math.min(1, (ring - TARGET - SWEET) / (RING - TARGET - SWEET)));
  const wild = Math.max(0, (TARGET - SWEET - ring) / (TARGET - SWEET));
  // Passou do ponto: a bola sobe e abre, para longe do meio do gol.
  const away = { x: aim.x - 200, y: aim.y - 240 };
  const size = Math.hypot(away.x, away.y);
  const stray = wild > 0 ? 12 + wild * 62 : 0;
  const to = { x: aim.x + (away.x / size) * stray, y: aim.y + (away.y / size) * stray + weak * (190 - aim.y) * 0.5 };

  const inside = Math.min(to.x - GOAL.left, GOAL.right - to.x, to.y - GOAL.top);
  const familiar = past.filter((p) => p === zoneOf(aim)).length;
  const gap = gapToKeeper(to, dive);
  // Com estes números, quem joga mais ou menos faz três ou quatro gols; cinco é raro.
  const outcome: Outcome =
    inside < -5 ? "out" : inside < 7 ? "post" : gap.size < 38 + weak * 26 + familiar * 9 ? "saved" : "goal";
  // Na defesa, ele se estica até a bola.
  const stretch = outcome === "saved" ? Math.max(0, 1 - 9 / Math.max(gap.size, 1)) : 0;
  const leap = { ...dive, dx: dive.dx + gap.x * stretch, dy: dive.dy + gap.y * stretch };
  const words = WORDS[outcome];
  return { to, outcome, dive: leap, weak, perfect: weak === 0 && wild === 0, word: words[Math.floor(Math.random() * words.length)] };
}

const ENDINGS = [
  "O goleiro agradece",
  "Um é pouco",
  "Dá para melhorar",
  "Bateu bem",
  "Quase perfeito",
  "Cinco de cinco. Pode pedir música",
];

export function Penalty() {
  const best = useSaved(SLUG)?.best ?? 0;
  const [kicks, setKicks] = useState<Outcome[]>([]);
  const [aim, setAim] = useState<Point>({ x: 92, y: 108 });
  const [stage, setStage] = useState<"ready" | "charging" | "flying" | "told">("ready");
  const [shot, setShot] = useState<Shot | null>(null);
  const zones = useRef<number[]>([]);
  const ring = useRef<SVGCircleElement>(null);
  const size = useRef(RING);
  const frame = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const field = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const goals = kicks.filter((k) => k === "goal").length;
  const over = kicks.length >= KICKS && stage === "ready";

  function toPoint(event: React.PointerEvent): Point {
    const box = svg.current!.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 400;
    const y = ((event.clientY - box.top) / box.height) * 340;
    return { x: Math.min(346, Math.max(54, x)), y: Math.min(198, Math.max(88, y)) };
  }

  /** Um ponto do desenho, em lugar da tela. */
  function onScreen({ x, y }: Point): Point {
    const box = svg.current!.getBoundingClientRect();
    return { x: box.left + (x / 400) * box.width, y: box.top + (y / 340) * box.height };
  }

  function charge(at: Point) {
    if (stage !== "ready" || over) return;
    setAim(at);
    setStage("charging");
    size.current = RING;
    // Cada cobrança fecha um pouco mais rápido.
    const time = 1250 - kicks.length * 90;
    const start = performance.now();
    const step = (now: number) => {
      size.current = Math.max(0, RING * (1 - (now - start) / time));
      ring.current?.setAttribute("r", String(size.current));
      if (size.current === 0) release(at);
      else frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }

  function release(at: Point) {
    cancelAnimationFrame(frame.current);
    const next = shoot(at, size.current, zones.current);
    zones.current = [...zones.current, zoneOf(at)];
    setShot(next);
    setStage("flying");
    sound.kick();
    if (next.perfect) flyText(onScreen(at), "Em cheio!", "#fff");
    const fly = 380 + next.weak * 320;
    timers.current = [
      setTimeout(() => {
        setStage("told");
        const all = [...kicks, next.outcome];
        setKicks(all);
        navigator.vibrate?.(next.outcome === "goal" ? [30, 40, 90] : 50);
        if (next.outcome === "goal") {
          // Gols seguidos valem mais.
          const run = all.length - 1 - all.findLastIndex((k) => k !== "goal");
          const points = 10 + run * 10 + (next.perfect ? 10 : 0);
          sound.goal(run - 1);
          burst(onScreen(next.to), 40 + run * 14);
          flyText(onScreen({ x: 200, y: 130 }), `+${points}`);
          addPoints(points);
          if (run > 1) setShot({ ...next, word: run === KICKS ? "Cinco!" : `${run} seguidos!` });
        } else {
          sound.wrong();
        }
        shake(field.current, next.outcome === "out" ? 4 : 10);
        const total = all.filter((k) => k === "goal").length;
        if (all.length === KICKS && total > best) save(SLUG, { best: total });
      }, fly),
      setTimeout(() => {
        setShot(null);
        setStage("ready");
      }, fly + 1500),
    ];
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const move = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[event.key];
    if (move) {
      event.preventDefault();
      if (stage === "ready") {
        setAim((a) => ({ x: Math.min(346, Math.max(54, a.x + move[0])), y: Math.min(198, Math.max(88, a.y + move[1])) }));
      }
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) charge(aim);
    }
  }

  const told = stage === "told" && shot !== null;
  const ball = shot ? shot.to : SPOT;
  const fly = shot ? 380 + shot.weak * 320 : 0;
  // Depois do lance: a trave devolve, o goleiro espalma, a rede segura.
  const rest: Point = !told
    ? ball
    : shot.outcome === "post"
      ? { x: ball.x + (ball.x < 200 ? 60 : -60), y: 268 }
      : shot.outcome === "saved"
        ? { x: ball.x + (ball.x < 200 ? -34 : 34), y: 236 }
        : shot.outcome === "goal"
          ? { x: ball.x, y: 200 }
          : ball;
  const scale = shot ? (shot.outcome === "out" ? 0.42 : told && shot.outcome !== "goal" ? 0.68 : 0.58) : 1;

  return (
    <div className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-12">
      <div ref={field} className="relative select-none overflow-hidden max-md:-mx-4 lg:w-[min(48rem,calc((100svh-17rem)*1.17))] lg:min-w-[30rem]">
        {over && goals === KICKS ? <Confetti /> : null}
        <div
          role="application"
          tabIndex={0}
          aria-label="Gol. Use as setas para mirar, segure espaço e solte quando o anel encostar no alvo."
          onKeyDown={onKeyDown}
          onKeyUp={(event) => {
            if ((event.key === " " || event.key === "Enter") && stage === "charging") release(aim);
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            charge(toPoint(event));
          }}
          onPointerUp={() => stage === "charging" && release(aim)}
          onPointerCancel={() => stage === "charging" && release(aim)}
          onContextMenu={(event) => event.preventDefault()}
          className="cursor-crosshair touch-none focus-visible:outline-offset-[-3px]"
        >
          <svg ref={svg} viewBox="0 0 400 340" className="block w-full" aria-hidden>
            <Stadium party={told && shot.outcome === "goal"} shaking={told && shot.outcome === "goal"} />

            <g
              className={cn(stage === "ready" && "keeper-sway")}
              style={{
                transform: shot
                  ? `translate(${KEEPER.x + shot.dive.dx}px, ${KEEPER.y + shot.dive.dy}px) rotate(${shot.dive.turn}deg)`
                  : `translate(${KEEPER.x}px, ${KEEPER.y}px)`,
                transition: shot ? `transform ${Math.max(340, fly * 0.9)}ms cubic-bezier(0.2, 0.8, 0.3, 1)` : "transform 300ms ease",
              }}
            >
              <Keeper />
            </g>

            {stage === "ready" || stage === "charging" ? (
              <g transform={`translate(${aim.x} ${aim.y})`} className={over ? "opacity-0" : stage === "ready" ? "aim-breathe" : undefined}>
                <circle r={TARGET} fill="#e8352b" fillOpacity={stage === "charging" ? 0.55 : 0.25} stroke="#fff" strokeWidth="2.5" />
                <circle ref={ring} r={RING} fill="none" stroke="#fff" strokeWidth="3.5" opacity={stage === "charging" ? 1 : 0} />
              </g>
            ) : null}

            <g
              style={{
                transform: `translate(${rest.x}px, ${rest.y}px) scale(${scale}) rotate(${shot ? 540 : 0}deg)`,
                transition: !shot
                  ? "none"
                  : told
                    ? "transform 520ms cubic-bezier(0.4, 0, 0.6, 1)"
                    : `transform ${fly}ms cubic-bezier(0.2, 0.6, 0.4, 1)`,
              }}
            >
              <Ball />
            </g>
          </svg>
        </div>

        {told ? (
          <p
            role="status"
            className="spot-in display-title pointer-events-none absolute inset-x-0 bottom-[7%] text-center text-[clamp(2.25rem,10.5vw,5rem)] text-white"
          >
            {shot.word.slice(0, -1)}
            <span className="text-accent">!</span>
          </p>
        ) : stage === "ready" && !over ? (
          <p className="pointer-events-none absolute bottom-3 left-4 max-w-36 font-display leading-snug md:max-w-none text-sm font-bold text-white md:text-base">
            {kicks.length === 0 ? "Segure no canto e solte" : `${kicks.length + 1}ª cobrança`}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4 lg:flex-col lg:items-start lg:gap-6">
          <p className="display-title text-6xl tabular-nums text-ink md:text-7xl lg:text-8xl" aria-label={`${goals} gols em ${kicks.length} cobranças`}>
            <span key={goals} className="tick inline-block">{goals}</span>
            <span className="text-3xl text-muted md:text-4xl"> de {KICKS}</span>
          </p>
          <ol aria-hidden className="flex gap-2 pb-1">
            {Array.from({ length: KICKS }, (_, i) => (
              <li
                key={i}
                className={cn(
                  "h-5 w-5 rounded-full transition-colors duration-300 md:h-6 md:w-6",
                  kicks[i] === undefined
                    ? "bg-white/12"
                    : kicks[i] === "goal"
                      ? "spot-in bg-hit"
                      : "spot-in border-2 border-white/50",
                )}
              />
            ))}
          </ol>
        </div>

        {over ? (
          <div className="swap-in space-y-5">
            <p className="font-display text-xl font-black text-ink">{ENDINGS[goals]}</p>
            <button
              type="button"
              onClick={() => {
                zones.current = [];
                setKicks([]);
              }}
              className="btn btn-solid w-full"
            >
              <RotateCcw aria-hidden className="h-4 w-4" />
              Bater de novo
            </button>
            <ShareResult
              path={`/minigames/${SLUG}`}
              className="share-quiet"
              text={`Pênalti: fiz ${goals} de ${KICKS}\n${kicks.map((k) => (k === "goal" ? "⚽" : "❌")).join("")}`}
            />
          </div>
        ) : (
          <ul className="space-y-3 text-sm leading-relaxed text-ink-soft">
            <li>Soltou cedo, a bola vai fraca.</li>
            <li>Passou do ponto, ela sobe.</li>
            <li>Repetiu o canto, o goleiro chega.</li>
          </ul>
        )}
        {best > 0 ? (
          <p className="text-sm text-muted">
            Seu recorde: <strong className="text-ink">{best} de {KICKS}</strong>
          </p>
        ) : null}
      </div>
    </div>
  );
}
