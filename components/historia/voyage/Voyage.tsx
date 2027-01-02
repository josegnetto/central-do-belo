"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Star } from "@/components/historia/Shirt";
import Link from "@/components/ui/SiteLink";
import { FIRST_YEAR, LAST_YEAR, MOMENTS, STATE_TITLES } from "@/lib/historia/data";
import { burst, centerOf, flyText } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";
import { STOPS, type Stop } from "./plan";
import type { Stage } from "./scenes";

const LAST = STOPS.length - 1;
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const WHEEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "★"];
const SHOUTS = ["Gol!", "Foi lindo!", "Foi belo!", "Belo! Belo!"];

/** Onde um ano cai na régua, em porcentagem da largura. */
const along = (year: number) => 3 + ((year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR)) * 94;
const yearOf = (stop: number) => STOPS[stop].moment?.year ?? FIRST_YEAR;
const tone = (stop: number) => (STOPS[stop].red ? "var(--color-accent-fill)" : "var(--color-paper)");
const calmNow = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SECTIONS = [
  { href: "#armario", label: "Armário" },
  { href: "#trofeus", label: "Troféus" },
  { href: "#idolos", label: "Ídolos" },
  { href: "#prova", label: "Prova" },
];

/** Até onde a página rola dentro da viagem. */
function reach(track: HTMLElement) {
  const box = track.getBoundingClientRect();
  const view = track.firstElementChild as HTMLElement;
  return { top: box.top + scrollY - (parseFloat(getComputedStyle(view).top) || 0), long: Math.max(1, box.height - view.offsetHeight) };
}

function scrollToStop(track: HTMLElement | null, to: number, smooth = true) {
  if (!track?.offsetHeight || to < 0 || to > LAST) return;
  const { top, long } = reach(track);
  window.scrollTo({ top: top + (long * to) / LAST, behavior: smooth && !calmNow() ? "smooth" : "instant" });
}

/** O ano, de ponta a ponta, atrás da torcida. */
function BigYear({ stop }: { stop: number }) {
  const { moment, red } = STOPS[stop];
  const digits = String(moment?.year ?? FIRST_YEAR).split("").map(Number);
  if (moment?.decade) digits[3] = 10;
  return (
    <div
      aria-hidden
      className={cn(
        "display-title pointer-events-none absolute inset-x-0 top-[44%] flex h-[1em] -translate-y-1/2 justify-center overflow-hidden text-[min(33vw,74vh)] leading-none transition-[color,opacity] duration-700",
        red ? "text-[#c3241c]" : "text-[#1d1d1d]",
        (!moment || moment.year === 1998) && "opacity-0",
      )}
    >
      {digits.map((digit, i) => (
        <span
          key={i}
          className="flex shrink-0 flex-col transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{ transform: `translateY(${-digit}em)`, transitionDelay: `${i * 70}ms` }}
        >
          {WHEEL.map((face) => (
            <span key={face} className="flex h-[1em] w-[0.72em] shrink-0 items-center justify-center">
              {face === "★" ? <Star className="h-[0.62em] w-[0.62em]" /> : face}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

function Story({ stop, index, on, step, onAct, onNext }: { stop: Stop; index: number; on: boolean; step: number; onAct: (el: Element) => void; onNext: () => void }) {
  const { moment, red, text, action } = stop;
  const title = moment && !moment.decade ? STATE_TITLES.indexOf(moment.year) + 1 : 0;
  const games = moment?.art.kind === "score" ? moment.art.games : [];
  const place = games[step % Math.max(1, games.length)]?.place;
  return (
    <article
      aria-hidden={!on}
      inert={!on}
      data-on={on}
      className={cn(
        "voyage-story pointer-events-none absolute text-white",
        text === "top"
          ? "inset-x-[5vw] top-[9vh] flex items-start justify-between gap-16"
          : cn("top-[44%] w-[min(38vw,54rem)] -translate-y-1/2", text === "left" ? "left-[5vw]" : "right-[5vw]"),
      )}
    >
      {moment ? (
        <>
          <div className={cn(text === "top" && "shrink-0")}>
            <p className="voyage-line flex flex-wrap items-center gap-3 font-display text-xl font-black tabular-nums xl:text-2xl">
              {moment.decade ? `Anos ${Math.floor(moment.year / 10) % 10}0` : moment.year}
              {title ? <span className={cn("px-2.5 py-0.5 text-sm font-bold xl:text-base", red ? "bg-black" : "bg-accent-deep")}>{title}º título paraibano</span> : null}
            </p>
            {text === "top" ? <p className="voyage-line display-title mt-3 text-[min(13vw,23svh)] tabular-nums">44.268</p> : null}
          </div>
          <div className={cn(text === "top" && "max-w-[40vw] pt-2")}>
            <h2 className={cn("voyage-line font-display font-black leading-[1.02] tracking-tight", text === "top" ? "text-[min(3.3vw,6svh)]" : "mt-4 text-[min(5vw,9svh)]")}>{moment.title}</h2>
            <p className="voyage-line mt-5 text-[clamp(1.0625rem,min(1.4vw,2.5svh),1.625rem)] leading-relaxed text-white/90">{moment.text}</p>
            <div className="voyage-line pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 empty:hidden">
              {action ? (
                <button type="button" onClick={(event) => onAct(event.currentTarget)} className={cn("btn h-12 bg-white px-6 text-base text-black", red ? "hover:bg-black hover:text-white" : "hover:bg-accent-deep hover:text-white")}>
                  {action[Math.min(step, action.length - 1)]}
                </button>
              ) : null}
              {moment.link ? (
                <Link href={moment.link.href} className="group inline-flex min-h-11 items-center gap-2 font-display font-bold underline decoration-2 underline-offset-4">
                  {moment.link.label}
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : null}
            </div>
            {place ? <p className="voyage-line mt-4 text-base text-white/80">{place}</p> : null}
          </div>
        </>
      ) : (
        <>
          <h1 className="voyage-line display-title whitespace-nowrap text-[min(8.2vw,17vh)] leading-[0.88]">
            História
            <br />
            do <span className="text-accent">Belo.</span>
          </h1>
          <p className="voyage-line mt-7 max-w-[36vw] text-[clamp(1.0625rem,min(1.4vw,2.5svh),1.625rem)] leading-relaxed text-white/90">
            Em 1998, 44.268 pessoas encheram o Almeidão. Elas estão todas aqui: cada ponto é uma. Role a página, e a torcida desenha a história.
          </p>
          <button type="button" onClick={onNext} className="voyage-line btn btn-solid pointer-events-auto mt-8 h-14 px-7 text-lg">
            Começar em {FIRST_YEAR}
            <ArrowDown aria-hidden className="h-5 w-5" />
          </button>
        </>
      )}
      <span className="sr-only">{`${index + 1} de ${STOPS.length}`}</span>
    </article>
  );
}

/**
 * A história no computador: a tela inteira é uma torcida de 44.268 pontos, que se junta
 * de um jeito diferente em cada ano. A rolagem da página é a viagem no tempo.
 */
export function Voyage() {
  const track = useRef<HTMLElement>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [{ stop, before }, setAt] = useState({ stop: 0, before: 0 });
  const [steps, setSteps] = useState<Record<number, number>>({});
  const [near, setNear] = useState<number | null>(null);
  const step = steps[stop] ?? 0;
  const here = STOPS[stop];

  const travel = (to: number, smooth = true) => scrollToStop(track.current, to, smooth);

  // A rolagem escolhe a parada.
  useEffect(() => {
    let last = scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (!track.current?.offsetHeight) return;
      const { top, long } = reach(track.current);
      const at = Math.min(1, Math.max(0, (scrollY - top) / long)) * LAST;
      const next = Math.round(at);
      const [a, b] = [Math.floor(at), Math.ceil(at)];
      head.current?.style.setProperty("left", `${along(yearOf(a)) + (along(yearOf(b)) - along(yearOf(a))) * (at - a)}%`);
      stage.current?.engine.rush(Math.min(0.25, Math.abs(scrollY - last) / 1600));
      last = scrollY;
      setAt((now) => (now.stop === next ? now : { stop: next, before: now.stop }));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  // O palco só abre com a tela larga, e só se mexe quando está à vista.
  useEffect(() => {
    const box = canvas.current;
    if (!box) return;
    let gone = false;
    let seen = true;
    const eye = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      stage.current?.engine.play(seen);
    });
    eye.observe(box);
    void import("./scenes").then(({ openStage }) => {
      if (gone) return;
      stage.current = openStage(box, calmNow());
      stage.current.engine.play(seen);
      const asked = Number(box.dataset.stop ?? 0);
      void stage.current.go(asked, 0);
    });
    return () => {
      gone = true;
      eye.disconnect();
      stage.current?.engine.end();
      stage.current = null;
    };
  }, []);

  // Quem passa correndo não faz a torcida parar em cada ano.
  useEffect(() => {
    const wait = setTimeout(() => void stage.current?.go(stop, step), 90);
    return () => clearTimeout(wait);
  }, [stop, step]);

  // Parar num momento vale pontos, uma vez só.
  useEffect(() => {
    const year = STOPS[stop].moment?.year;
    if (!year) return;
    const wait = setTimeout(() => {
      const book = load("historia");
      const seen = book?.seen ?? [];
      if (seen.includes(year)) return;
      save("historia", { ...book, seen: [...seen, year] });
      addPoints(5);
    }, 1200);
    return () => clearTimeout(wait);
  }, [stop]);

  useEffect(() => {
    const open = () => {
      const year = Number(location.hash.slice(1));
      const found = MOMENTS.findLastIndex((m) => m.year <= year);
      if (year >= FIRST_YEAR && found >= 0) scrollToStop(track.current, found + 1, false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.altKey || event.metaKey || event.ctrlKey || (event.target as Element).closest("input,textarea,[role=slider]")) return;
      const box = stageBox.current?.getBoundingClientRect();
      if (!box?.height || box.bottom < innerHeight * 0.6 || box.top > innerHeight * 0.4) return;
      event.preventDefault();
      scrollToStop(track.current, Number(canvas.current?.dataset.stop) + (event.key === "ArrowRight" ? 1 : -1));
    };
    open();
    window.addEventListener("hashchange", open);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", open);
      window.removeEventListener("keydown", key);
    };
  }, []);

  function painted() {
    if (step) return;
    setSteps((all) => ({ ...all, [stop]: 1 }));
    sound.win();
    if (canvas.current) burst(centerOf(canvas.current), 90, ["#e8352b", "#f4f2ef"]);
  }

  function act(x: number, y: number) {
    const engine = stage.current?.engine;
    if (here.verb === "pintar") {
      if (engine && engine.brush(x, y, 9) > 0.9) painted();
      return;
    }
    engine?.ola(x, y);
    if (here.verb === "gritar") {
      sound.goal(step);
      burst({ x, y }, 50 + Math.min(4, step) * 14, ["#0a0a0a", "#ffffff"]);
      flyText({ x, y }, SHOUTS[(step + 1) % SHOUTS.length], "#fff");
    } else sound.kick();
    if (here.action) setSteps((all) => ({ ...all, [stop]: step + 1 }));
  }

  function follow(event: React.PointerEvent) {
    const over = (event.target as Element).closest("button,a,[data-ruler]");
    if (ring.current) {
      ring.current.style.transform = `translate(${event.clientX}px, ${event.clientY - (stageBox.current?.getBoundingClientRect().top ?? 0)}px)`;
      ring.current.dataset.on = String(!over && event.pointerType === "mouse");
    }
    const engine = stage.current?.engine;
    engine?.point(event.clientX, event.clientY);
    if (here.verb === "pintar" && !step && engine && engine.brush(event.clientX, event.clientY, 0.13) > 0.86) {
      engine.brush(event.clientX, event.clientY, 9);
      painted();
    }
    if (!press.current) return;
    const [dx, dy] = [event.clientX - press.current.x, event.clientY - press.current.y];
    if (!press.current.moved && Math.hypot(dx, dy) < 5) return;
    engine?.spin(dx, dy);
    press.current = { x: event.clientX, y: event.clientY, moved: true };
  }

  /** O momento mais perto do mouse na régua. */
  function aim(x: number) {
    const box = ruler.current!.getBoundingClientRect();
    const at = ((x - box.left) / box.width) * 100;
    for (const mark of ruler.current!.querySelectorAll<HTMLElement>("[data-year]")) {
      const close = Math.exp(-(((along(Number(mark.dataset.year)) - at) / 2.6) ** 2));
      mark.style.transform = `scaleY(${1 + close * 1.5})`;
    }
    const away = MOMENTS.map((m) => Math.abs(along(m.year) - at));
    return away.indexOf(Math.min(...away)) + 1;
  }
  function calmRuler() {
    setNear(null);
    ruler.current?.querySelectorAll<HTMLElement>("[data-year]").forEach((mark) => mark.style.removeProperty("transform"));
  }

  return (
    <section ref={track} aria-label="Linha do tempo" className="voyage relative" style={{ height: `calc(100svh + ${LAST * 62}vh)` }}>
      <div
        ref={stageBox}
        className="voyage-stage sticky select-none overflow-hidden"
        onPointerMove={follow}
        onPointerLeave={() => {
          press.current = null;
          stage.current?.engine.leave();
          if (ring.current) ring.current.dataset.on = "false";
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as Element).closest("button,a,[data-ruler]")) return;
          press.current = { x: event.clientX, y: event.clientY, moved: false };
          stage.current?.engine.hold(true);
        }}
        onPointerUp={(event) => {
          stage.current?.engine.hold(false);
          if (press.current && !press.current.moved) act(event.clientX, event.clientY);
          press.current = null;
        }}
      >
        <div aria-hidden className="absolute inset-0" style={{ background: tone(before) }} />
        <div key={stop} aria-hidden className="voyage-flood absolute inset-0" style={{ background: tone(stop), "--from": `${along(yearOf(stop))}%` } as React.CSSProperties} />
        <BigYear stop={stop} />
        <canvas ref={canvas} data-stop={stop} aria-hidden className="absolute inset-0 h-full w-full touch-pan-y" />

        {STOPS.map((item, i) => (
          <Story
            key={i}
            stop={item}
            index={i}
            on={i === stop}
            step={steps[i] ?? 0}
            onAct={(el) => {
              const at = item.verb === "pintar" || !canvas.current ? centerOf(el) : centerOf(canvas.current);
              act(at.x, at.y);
            }}
            onNext={() => travel(1)}
          />
        ))}

        <nav aria-label="Partes da história" className="absolute right-[5vw] top-6 flex gap-6 font-display text-sm font-bold text-white xl:text-base">
          {SECTIONS.map((section) => (
            <a key={section.href} href={section.href} className="underline decoration-transparent decoration-2 underline-offset-8 transition-colors hover:decoration-white">
              {section.label}
            </a>
          ))}
        </nav>

        <div ref={ring} aria-hidden data-on="false" className="voyage-ring pointer-events-none absolute left-0 top-0 z-20">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white font-display text-sm font-bold text-white">{here.verb === "pintar" && step ? "ola" : here.verb}</span>
        </div>

        <div
          ref={ruler}
          data-ruler
          role="slider"
          tabIndex={0}
          aria-label="Ano"
          aria-valuemin={FIRST_YEAR}
          aria-valuemax={LAST_YEAR}
          aria-valuenow={yearOf(stop)}
          aria-valuetext={here.moment ? `${here.moment.year}: ${here.moment.title}` : "Abertura"}
          className={cn("absolute inset-x-0 bottom-0 z-10 h-28 cursor-pointer touch-none text-white outline-offset-[-4px] transition-colors duration-500", here.pose.jump && "bg-paper")}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            travel(aim(event.clientX));
          }}
          onPointerMove={(event) => {
            const to = aim(event.clientX);
            if (to !== near) {
              setNear(to);
              sound.tick(to / LAST);
            }
            if (event.buttons) travel(to, false);
          }}
          onPointerLeave={calmRuler}
          onKeyDown={(event) => {
            const to = { ArrowRight: stop + 1, ArrowUp: stop + 1, ArrowLeft: stop - 1, ArrowDown: stop - 1, Home: 1, End: LAST }[event.key];
            if (to === undefined) return;
            event.preventDefault();
            travel(to);
          }}
        >
          {YEARS.map((year) => {
            const won = STATE_TITLES.includes(year);
            const round = year % 10 === 0;
            return (
              <span key={year} aria-hidden className="absolute bottom-9" style={{ left: `${along(year)}%` }}>
                <span
                  data-year={year}
                  className={cn("absolute bottom-0 w-[3px] origin-bottom -translate-x-1/2 transition-transform duration-150", won ? "h-7" : round ? "h-4" : "h-2", won ? (here.red ? "bg-white" : "bg-accent") : "bg-white/35")}
                />
                {round ? <span className="absolute top-2 -translate-x-1/2 font-display text-xs font-bold tabular-nums text-white/80">{year}</span> : null}
              </span>
            );
          })}
          <div ref={head} aria-hidden className="absolute bottom-9 h-12 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${along(FIRST_YEAR)}%` }}>
            <Star fill="#fff" className="absolute -top-5 left-1/2 h-6 w-6 -translate-x-1/2" />
          </div>
          {near !== null && near !== stop ? (
            <p
              aria-hidden
              className="pointer-events-none absolute bottom-[5.5rem] whitespace-nowrap bg-white px-3 py-1.5 font-display text-sm font-bold text-black"
              style={{ left: `${along(yearOf(near))}%`, transform: `translateX(${-along(yearOf(near))}%)` }}
            >
              {yearOf(near)}: {STOPS[near].moment?.title}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
