"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MoveHorizontal } from "lucide-react";
import { MomentArt } from "@/components/historia/MomentArt";
import { Star } from "@/components/historia/Shirt";
import Link from "@/components/ui/SiteLink";
import { FIRST_YEAR, LAST_YEAR, MOMENTS, STATE_TITLES, type Moment } from "@/lib/historia/data";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save, useSaved } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

/** Largura de um ano na régua. */
const STEP = 18;
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const WHEEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "★"];

const momentAt = (year: number) => MOMENTS.findLastIndex((m) => m.year <= year);
const name = (m: Moment) => (m.decade ? `Anos ${Math.floor(m.year / 10) % 10}0` : String(m.year));

/** O ano em números que rolam, como num placar de estádio. */
function Odometer({ year, decade }: { year: number; decade: boolean }) {
  const digits = String(year).split("").map(Number);
  if (decade) digits[3] = 10;
  return (
    <span aria-hidden className="display-title flex h-[1em] overflow-hidden text-[clamp(5.25rem,28vw,7rem)] leading-none text-ink lg:text-[9rem] xl:text-[11rem]">
      {digits.map((digit, i) => (
        <span
          key={i}
          className="flex shrink-0 flex-col transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{ transform: `translateY(${-digit}em)` }}
        >
          {WHEEL.map((face) => (
            <span key={face} className="flex h-[1em] w-[0.72em] shrink-0 items-center justify-center">
              {face === "★" ? <Star fill="#e8352b" className="h-[0.62em] w-[0.62em]" /> : face}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

/**
 * A linha do tempo: uma régua de 1931 a 2026 que se arrasta com o dedo. O ano rola,
 * e a tela mostra o momento em que ele caiu.
 */
export function TimeMachine() {
  const [year, setYear] = useState(FIRST_YEAR);
  const rail = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const staying = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dragged = useRef(false);
  const grab = useRef<{ x: number; left: number } | null>(null);
  const seen = useSaved("historia")?.seen ?? [];
  const index = momentAt(year);
  const moment = MOMENTS[index];
  const exact = moment.year === year;
  const title = STATE_TITLES.indexOf(year) + 1;

  // Um endereço com o ano (/historia#1980) já abre nele.
  useEffect(() => {
    const open = () => {
      const asked = Number(location.hash.slice(1));
      if (asked >= FIRST_YEAR && asked <= LAST_YEAR) rail.current?.scrollTo({ left: (asked - FIRST_YEAR) * STEP });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  function onScroll() {
    if (!rail.current) return;
    const next = Math.min(LAST_YEAR, Math.max(FIRST_YEAR, FIRST_YEAR + Math.round(rail.current.scrollLeft / STEP)));
    if (next === year) return;
    setYear(next);
    sound.tick((next - FIRST_YEAR) / YEARS.length);
    clearTimeout(staying.current);
    if (!MOMENTS.some((m) => m.year === next)) return;
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12);
    // Passar correndo não conta: o momento é visto por quem para nele. Cada um vale pontos uma vez.
    staying.current = setTimeout(() => {
      const book = load("historia");
      const before = book?.seen ?? [FIRST_YEAR];
      if (before.includes(next)) return;
      save("historia", { ...book, seen: [...before, next] });
      addPoints(5);
    }, 700);
  }

  function go(target: number) {
    const to = MOMENTS[target];
    if (!to || !rail.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.current.scrollTo({ left: (to.year - FIRST_YEAR) * STEP, behavior: calm ? "auto" : "smooth" });
  }

  /** Entre dois momentos, "voltar" leva ao começo deste. */
  const back = () => go(exact ? index - 1 : index);
  const done = MOMENTS.filter((m) => m.year === FIRST_YEAR || seen.includes(m.year)).length;

  /** Passar o dedo de lado no desenho ou no texto também troca de momento. */
  const swiping = {
    onTouchStart: (event: React.TouchEvent) => {
      swipe.current = event.touches[0].clientX;
    },
    onTouchEnd: (event: React.TouchEvent) => {
      const moved = event.changedTouches[0].clientX - (swipe.current ?? 0);
      if (swipe.current !== null && Math.abs(moved) > 60) (moved < 0 ? () => go(index + 1) : back)();
      swipe.current = null;
    },
  };

  return (
    <section aria-label="Linha do tempo">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-12 lg:gap-y-5">
        <div className="lg:order-2 lg:mt-3">
          <Odometer year={year} decade={Boolean(exact && moment.decade)} />
        </div>

        <div className="relative min-w-0 border-y border-line lg:order-1 lg:col-span-2">
          {/* O ponteiro fica parado; a régua é que anda. */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[3px] -translate-x-1/2 bg-accent" />
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-0 top-1/2 z-10 flex -translate-y-1/2 items-center gap-2 font-display text-sm font-bold text-ink transition-opacity duration-300 md:text-base",
              year !== FIRST_YEAR && "opacity-0",
            )}
          >
            <MoveHorizontal className="h-5 w-5 text-accent" />
            Arraste a régua
          </span>
          <div
            ref={rail}
            role="slider"
            tabIndex={0}
            aria-label="Ano"
            aria-valuemin={FIRST_YEAR}
            aria-valuemax={LAST_YEAR}
            aria-valuenow={year}
            aria-valuetext={`${year}: ${moment.title}`}
            onScroll={onScroll}
            onPointerDown={(event) => {
              // Com o dedo, o navegador já rola; com o mouse, a régua anda junto com a mão.
              dragged.current = false;
              if (event.pointerType === "mouse") grab.current = { x: event.clientX, left: event.currentTarget.scrollLeft };
            }}
            onPointerMove={(event) => {
              if (!grab.current || event.buttons === 0) return;
              if (Math.abs(event.clientX - grab.current.x) > 4) dragged.current = true;
              event.currentTarget.scrollLeft = grab.current.left - (event.clientX - grab.current.x);
            }}
            onClick={(event) => {
              // Tocar na régua leva ao momento mais perto do dedo. No fim de um arrasto, não.
              if (dragged.current) return;
              const box = event.currentTarget.getBoundingClientRect();
              const asked = FIRST_YEAR + (event.currentTarget.scrollLeft + event.clientX - box.left - box.width / 2) / STEP;
              const away = MOMENTS.map((m) => Math.abs(m.year - asked));
              go(away.indexOf(Math.min(...away)));
            }}
            onPointerLeave={() => {
              grab.current = null;
            }}
            onPointerUp={() => {
              grab.current = null;
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") go(index + 1);
              else if (event.key === "ArrowLeft") back();
              else if (event.key === "Home") go(0);
              else if (event.key === "End") go(MOMENTS.length - 1);
              else return;
              event.preventDefault();
            }}
            className="no-scrollbar cursor-grab overflow-x-auto overscroll-x-contain active:cursor-grabbing"
          >
            <Ruler current={moment.year} />
          </div>
        </div>

        <div className="relative min-w-0 lg:order-3 lg:row-span-2 lg:mt-3" {...swiping}>
          <div key={moment.year} className="swap-in h-48 sm:h-72 lg:h-[28rem]">
            <MomentArt moment={moment} />
          </div>
          {title ? (
            <p key={`titulo${year}`} className="spot-in absolute -bottom-3 left-3 border-2 border-paper bg-accent-deep px-2.5 py-0.5 font-display text-sm font-bold text-white md:text-base">
              {title}º título paraibano
            </p>
          ) : null}
        </div>

        <div key={moment.year} aria-live="polite" className="swap-in mt-1 min-h-[14.5rem] min-w-0 sm:min-h-44 lg:order-4 lg:mt-0 lg:min-h-0" {...swiping}>
          <p className="sr-only">{name(moment)}</p>
          <h2 className="font-display text-2xl font-black leading-tight text-ink md:text-4xl">{moment.title}</h2>
          <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-soft md:mt-4 md:text-lg">{moment.text}</p>
          {moment.link ? (
            <Link href={moment.link.href} className="group mt-3 inline-flex min-h-11 items-center gap-2 font-display text-sm font-bold text-ink underline decoration-accent decoration-2 underline-offset-4 md:text-base">
              {moment.link.label}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          <strong className="font-display text-ink">{done}</strong> de {MOMENTS.length} momentos vistos
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={back}
            disabled={year === FIRST_YEAR}
            aria-label="Momento anterior"
            className="flex h-12 w-12 items-center justify-center border border-line text-ink transition-colors hover:border-accent disabled:opacity-35"
          >
            <ArrowLeft aria-hidden className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={index === MOMENTS.length - 1} className="btn btn-solid h-12 disabled:opacity-35">
            {index === 0 ? "Começar a viagem" : "Próximo momento"}
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

/** A régua: taça nos anos de título, estrela nos momentos contados. */
function Ruler({ current }: { current: number }) {
  return (
    <div className="relative mx-[50%] h-24 select-none" style={{ width: (YEARS.length - 1) * STEP }}>
      {YEARS.map((year, i) => {
        const won = STATE_TITLES.includes(year);
        const round = year % 10 === 0;
        return (
          <span key={year} aria-hidden className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center" style={{ left: i * STEP }}>
            {round ? <span className="mb-1 font-display text-xs font-bold tabular-nums text-ink-soft">{year}</span> : null}
            <span className={cn("w-[3px]", won ? "h-8 bg-accent" : round ? "h-5 bg-ink-soft" : "h-3 bg-white/25")} />
          </span>
        );
      })}
      {MOMENTS.map((moment) => (
        <span
          key={moment.year}
          aria-hidden
          className="group absolute top-0 flex h-11 w-9 -translate-x-1/2 cursor-pointer items-center justify-center"
          style={{ left: (moment.year - FIRST_YEAR) * STEP }}
        >
          <Star
            fill={moment.year === current ? "#e8352b" : "#f4f2ef"}
            className={cn("transition-transform duration-300 group-hover:scale-125", moment.year === current ? "h-6 w-6" : "h-4 w-4")}
          />
        </span>
      ))}
    </div>
  );
}
