"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { HistoryPhoto } from "@/components/historia/HistoryPhoto";
import { Star } from "@/components/historia/Shirt";
import Link from "@/components/ui/SiteLink";
import { FIRST_YEAR, LAST_YEAR, MOMENTS, STATE_TITLES, type Moment } from "@/lib/historia/data";
import { burst, centerOf } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";
import { Board, Credit, Crowd, House, PaintStar, Photos, Shout, type Frame } from "./art";

type Ground = "red" | "black" | "white";

interface How {
  ground: Ground;
  /** As fotos, em ordem. O texto do botão é o que leva à próxima. */
  frames?: Frame[];
  /** O texto do botão dos cartazes que não trocam de foto. */
  act?: string[];
  party?: boolean;
}

/** A cor de cada cartaz (nunca igual à do vizinho), as fotos e o que dá para fazer nele. */
const HOW: Record<number, How> = {
  1931: { ground: "red", act: ["Apagar a luz", "Acender a luz"] },
  1936: { ground: "white", frames: [{ id: "trio-anos-30", next: "" }] },
  1944: { ground: "red", frames: [{ id: "time-1944", next: "Ver o goleiro Pagé" }, { id: "goleiro-page", next: "Ver o time todo" }] },
  1951: { ground: "black", act: ["Virar o placar"] },
  1955: { ground: "red", act: ["Grite com Tonico", "Mais alto", "Mais alto ainda", "Grite outra vez"], party: true },
  1970: { ground: "white", frames: [{ id: "tri-1970", next: "Ver o goleiro Fernando" }, { id: "fernando", next: "Ver Chico Matemático" }, { id: "chico", color: true, next: "Ver o time todo" }] },
  1973: { ground: "black", act: ["Pintar de uma vez", "Essa é a do Belo"], party: true },
  1975: { ground: "red", frames: [{ id: "almeidao-1975", next: "Ver a placa" }, { id: "placa-satyrao", color: true, next: "Ver como é hoje" }, { id: "almeidao", color: true, next: "Voltar a 1975" }] },
  1980: { ground: "white", frames: [{ id: "placar-1980", next: "Ver o jornal do dia" }, { id: "a-uniao-1980", color: true, next: "Ver o pôster em cores" }, { id: "placar-1980", color: true, next: "Ver o jornal do dia" }] },
  1998: { ground: "black", act: ["Puxar a ola"] },
  2003: { ground: "red", frames: [{ id: "time-2003", next: "Ver em cores" }, { id: "time-2003", color: true, next: "Ver o time de 2004" }, { id: "time-2004", color: true, next: "Voltar a 2003" }] },
  2013: { ground: "black", party: true, frames: [{ id: "taca-2013", next: "Gritar campeão" }, { id: "taca-2013", color: true, next: "Ver o beijo na taça" }, { id: "beijo-2013", color: true, next: "Ver os campeões" }, { id: "festa-2013", color: true, next: "Levantar de novo" }] },
  2019: { ground: "white", frames: [{ id: "taca-2019", next: "Ver 2017" }, { id: "rafael-2017", color: true, next: "Ver 2018" }, { id: "nando-2018", color: true, next: "Ver 2019" }, { id: "taca-2019", color: true, next: "Ver 2017" }] },
  2026: { ground: "red", party: true, frames: [{ id: "taca-2026", next: "Soltar o grito" }, { id: "taca-2026", color: true, next: "Ver a torcida" }, { id: "torcida-2026", color: true, next: "Ver Nenê" }, { id: "nene-10", color: true, next: "Levantar de novo" }] },
};
/** Os cartazes em que o botão para na última palavra, em vez de voltar à primeira. */
const ENDS = [1955, 1973];
const GROUND: Record<Ground, string> = { red: "bg-accent-fill text-white", black: "bg-paper text-white", white: "bg-[#f4f2ef] text-black" };

const STOPS: (Moment | null)[] = [null, ...MOMENTS];
const LAST = STOPS.length - 1;
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const SECTIONS = [
  { href: "#armario", label: "Armário" },
  { href: "#trofeus", label: "Troféus" },
  { href: "#idolos", label: "Ídolos" },
  { href: "#prova", label: "Prova" },
];

/** Onde um ano cai na régua, em porcentagem da largura. */
const along = (year: number) => 3 + ((year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR)) * 94;
const yearOf = (stop: number) => STOPS[stop]?.year ?? FIRST_YEAR;
const calmNow = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Até onde a página rola dentro da viagem. */
function reach(track: HTMLElement) {
  const box = track.getBoundingClientRect();
  const view = track.firstElementChild as HTMLElement;
  return { top: box.top + scrollY - (parseFloat(getComputedStyle(view).top) || 0), long: Math.max(1, box.height - view.offsetHeight) };
}

function scrollToStop(track: HTMLElement | null, to: number, smooth = true) {
  if (!track || to < 0 || to > LAST) return;
  const { top, long } = reach(track);
  window.scrollTo({ top: top + (long * to) / LAST, behavior: smooth && !calmNow() ? "smooth" : "instant" });
}

/** A estrela do Belo, do tamanho `size`, como janela para o próximo cartaz. */
function starWindow(size: number, turn: number, x: number, y: number) {
  return `polygon(${Array.from({ length: 10 }, (_, i) => {
    const far = i % 2 ? size * 0.42 : size;
    const at = turn - Math.PI / 2 + (i * Math.PI) / 5;
    return `${(x + Math.cos(at) * far).toFixed(1)}px ${(y + Math.sin(at) * far).toFixed(1)}px`;
  }).join()})`;
}

function Chapters({ first, left }: { first: boolean; left: boolean }) {
  return (
    <nav aria-label="Partes da história" className={cn("absolute inset-x-5 top-0 z-20 justify-between font-display text-sm font-bold wide:flex wide:inset-x-auto wide:top-2 wide:gap-7 flat:hidden xl:text-base", left ? "wide:left-[4vw]" : "wide:right-[4vw]", first ? "flex" : "hidden")}>
      {SECTIONS.map((section) => (
        <a key={section.href} href={section.href} className="flex h-11 items-center underline decoration-transparent decoration-2 underline-offset-8 transition-colors hover:decoration-current">
          {section.label}
        </a>
      ))}
    </nav>
  );
}

function Year({ moment, ground }: { moment: Moment; ground: Ground }) {
  const text = String(moment.year);
  return (
    <p className={cn("poster-line display-title flex items-center text-[min(19vw,11svh)] leading-[0.8] tabular-nums short:text-[8svh] wide:text-[min(12.5vw,23svh)] flat:text-[9vh]", ground === "red" ? "text-black" : "text-accent")}>
      {moment.decade ? (
        <>
          <span className="sr-only">Anos {text[2]}0</span>
          <span aria-hidden>{text.slice(0, 3)}</span>
          <Star className="ml-[0.06em] h-[0.72em] w-[0.72em]" />
        </>
      ) : (
        text
      )}
    </p>
  );
}

/** Conta de zero até o público de 1998. */
function Count({ on }: { on: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!on || calmNow()) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function run(now) {
      const t = Math.min(1, Math.max(0, now - start) / 1700);
      if (box.current) box.current.textContent = Math.round(44268 * (1 - (1 - t) ** 4)).toLocaleString("pt-BR").padStart(6, "0");
      if (t < 1) frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [on]);
  return (
    <>
      <span className="sr-only">44.268</span>
      <span ref={box} aria-hidden>
        44.268
      </span>
    </>
  );
}

const TEXT = "text-pretty text-[clamp(0.9375rem,min(3.9vw,2.3svh),1.4rem)] leading-[1.42] short:text-[0.8125rem] short:leading-[1.36] wide:text-[clamp(1rem,min(1.3vw,2.4svh),1.5rem)] wide:leading-relaxed flat:text-sm flat:leading-snug";
const TITLE = "text-balance font-display font-black leading-[1.02] tracking-tight text-[min(7.6vw,4.7svh)] short:text-[4svh] wide:text-[min(3.5vw,6.4svh)] flat:text-xl";

interface PosterProps {
  index: number;
  on: boolean;
  /** Perto da vez: já dá para carregar as fotos. */
  near: boolean;
  step: number;
  onAct: (index: number, step: number, el: Element) => void;
  onNext: () => void;
}

/** Um cartaz. Só se refaz quando chega, sai ou alguém mexe nele. */
const Poster = memo(function Poster({ index, on, near, step, onAct, onNext }: PosterProps) {
  const moment = STOPS[index];
  const how = moment && HOW[moment.year];
  const ground = how?.ground ?? "black";
  const frames = how?.frames;
  const won = moment && !moment.decade ? STATE_TITLES.indexOf(moment.year) + 1 : 0;
  const act = how?.act ?? [];
  const label = frames ? frames[step % frames.length].next : act[moment && ENDS.includes(moment.year) ? Math.min(step, act.length - 1) : step % act.length];
  /** As fotos ficam ora de um lado, ora do outro. */
  const flipped = index % 2 === 0;

  const buttons = moment && (label || moment.link) ? (
    <div className="poster-line mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 wide:mt-6 wide:gap-x-7 flat:mt-2">
      {label ? (
        <button
          type="button"
          onClick={(event) => onAct(index, step, event.currentTarget)}
          className={cn("btn h-11 px-4 text-[0.9375rem] transition-colors wide:h-13 wide:px-6 wide:text-base flat:h-9 flat:px-4 flat:text-sm", ground === "white" ? "bg-black text-white hover:bg-accent-deep" : ground === "red" ? "bg-white text-black hover:bg-black hover:text-white" : "bg-accent-deep text-white hover:bg-white hover:text-black")}
        >
          {label}
        </button>
      ) : null}
      {moment.link ? (
        <Link href={moment.link.href} className="group inline-flex min-h-11 items-center gap-2 low:hidden flat:hidden font-display text-[0.9375rem] font-bold underline decoration-2 underline-offset-4 wide:text-base">
          {moment.link.label}
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  ) : null;
  const tag = won || moment?.game ? (
    <p className="poster-line mt-2 font-display text-sm font-bold short:hidden wide:mt-4 wide:text-lg flat:hidden">{won ? `${won}º título paraibano` : moment?.game?.place}</p>
  ) : null;

  /** O que enche o lado da imagem. Os três primeiros são fotos, de ponta a ponta. */
  const art = !moment ? null : frames ? (
    <>
      <Photos frames={frames} step={step} />
      <Credit id={frames[step % frames.length].id} className="absolute bottom-0 left-0 max-w-[92%]" />
    </>
  ) : moment.year === 1973 ? (
    <>
      <PaintStar step={step} onDone={() => onAct(index, step, document.querySelector('[data-art="1973"]')!)} />
      <Credit id="estrela" className="pointer-events-none absolute bottom-0 left-0 max-w-[92%]" />
    </>
  ) : moment.year === 1955 ? (
    <>
      <div className="photo-box absolute inset-0 overflow-hidden">
        <HistoryPhoto id="torcida-serie-c" sizes="(min-width: 640px) 60vw, 110vw" pan />
      </div>
      <div className="poster-art absolute inset-x-[6%] bottom-[16%] top-[6%]">
        <Shout step={step} />
      </div>
      <Credit keep id="torcida-serie-c" className="absolute bottom-0 left-0 max-w-[92%]" />
    </>
  ) : (
    <div className="poster-art poster-text absolute inset-x-5 bottom-0 top-5 wide:inset-x-[4vw] wide:inset-y-[8svh] flat:inset-y-3">
      <div className="poster-lean h-full w-full">{moment.game ? <Board moment={moment} step={step} /> : <House moment={moment} step={step} />}</div>
    </div>
  );

  return (
    <article aria-hidden={!on} inert={!on} data-on={on} data-show={index === 0 ? "true" : undefined} className={cn("poster absolute inset-0", GROUND[ground])}>
      <div className="voyage-ui relative flex flex-col pb-[4.5rem] wide:pb-24 flat:pb-14">
        <Chapters first={!moment} left={flipped && !!moment && moment.year !== 1998} />
        {!moment ? (
          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-5 text-center wide:px-[5vw]">
            <div className="photo-box absolute inset-0 overflow-hidden opacity-40">
              <HistoryPhoto id="torcida-2026" sizes="(min-width: 640px) 100vw, 170vw" alt="" />
            </div>
            <Star fill="var(--color-accent-fill)" className="poster-first pointer-events-none absolute left-1/2 top-1/2 h-[min(118vw,74svh)] w-[min(118vw,74svh)] wide:h-[88svh] wide:w-[88svh]" />
            <h1 className="poster-line display-title relative text-[16.4vw] leading-[0.86] wide:whitespace-nowrap wide:text-[min(11.4vw,30vh)] flat:text-[16vh]">
              História <span className="block">do Belo.</span>
            </h1>
            <p className={cn("poster-line relative mt-5 max-w-[20rem] font-bold sm:max-w-[30rem] wide:mt-7 wide:max-w-[40rem] flat:mt-2", TEXT)}>
              De uma casa de estudantes a {STATE_TITLES.length} vezes campeão da Paraíba. <span className="mouse:hidden">Deslize para cima</span>
              <span className="hidden mouse:inline">Role a página</span>: cada ano se abre pela estrela.
            </p>
            <button type="button" onClick={onNext} className="poster-line btn relative mt-6 h-13 bg-white px-6 text-base text-black transition-colors hover:bg-black hover:text-white wide:mt-8 wide:h-14 wide:px-8 wide:text-lg flat:mt-2 flat:h-10 flat:text-sm">
              Começar em {FIRST_YEAR}
              <ArrowDown aria-hidden className="h-5 w-5" />
            </button>
          </div>
        ) : moment.year === 1998 ? (
          <>
            <div className="poster-text px-5 pt-6 wide:grid wide:grid-cols-[auto_minmax(0,1fr)] wide:items-end wide:gap-[4vw] wide:px-[5vw] wide:pt-[9svh] flat:items-start flat:pt-3">
              <div>
                <p className="poster-line font-display text-lg font-black text-accent wide:text-2xl flat:text-base">1998</p>
                <p className="poster-line display-title mt-1 text-[24vw] leading-[0.82] tabular-nums wide:mt-2 wide:text-[min(14vw,26svh)] flat:mt-1 flat:text-[20vh]">
                  <Count on={on} />
                </p>
              </div>
              <div className="mt-4 wide:mt-0">
                <h2 className={cn("poster-line", TITLE)}>{moment.title}</h2>
                <p className={cn("poster-line mt-2 wide:mt-3", TEXT)}>{moment.text}</p>
                {buttons}
              </div>
            </div>
            <div className="relative mt-5 min-h-0 flex-1 cursor-pointer wide:mt-8 flat:mt-3" onClick={(event) => onAct(index, step, event.currentTarget)}>
              {near ? <Crowd step={step} /> : null}
              <Credit keep id="torcida-2026" className="absolute bottom-0 left-0 max-w-[92%]" />
            </div>
          </>
        ) : (
          <div className={cn("flex min-h-0 flex-1 flex-col", flipped ? "wide:flex-row-reverse" : "wide:flex-row")}>
            <div
              data-art={moment.year}
              className={cn("relative min-h-0 flex-1 wide:h-full wide:min-w-0", label && moment.year !== 1973 && "cursor-pointer", moment.year === 1973 && !step && "touch-none")}
              onClick={(event) => {
                if (label && moment.year !== 1973) onAct(index, step, event.currentTarget);
              }}
            >
              {near ? art : null}
            </div>
            <div className="poster-text relative z-10 shrink-0 px-5 pb-4 pt-4 wide:flex wide:w-[43vw] flat:w-[52vw] flat:px-[3vw] wide:flex-col wide:justify-center wide:px-[4vw] wide:pb-4 wide:pt-14 flat:py-2">
              <Year moment={moment} ground={ground} />
              {tag}
              <h2 className={cn("poster-line mt-2 wide:mt-4 flat:mt-1", TITLE)}>{moment.title}</h2>
              <p className={cn("poster-line mt-2 wide:mt-4 flat:mt-1", TEXT)}>{moment.text}</p>
              {buttons}
            </div>
          </div>
        )}
      </div>
    </article>
  );
});

/**
 * A história em cartazes: um por momento, de tela cheia.
 * A rolagem da página abre o próximo por dentro da estrela do Belo.
 */
export function Posters() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(0);
  const [steps, setSteps] = useState<Record<number, number>>({});
  const [near, setNear] = useState<number | null>(null);
  const travel = (to: number, smooth = true) => scrollToStop(track.current, to, smooth);

  // A rolagem escolhe o cartaz e o tamanho da estrela.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = stage.current;
      if (!track.current || !box) return;
      const { top, long } = reach(track.current);
      const at = Math.min(1, Math.max(0, (scrollY - top) / long)) * LAST;
      const [a, b] = [Math.floor(at), Math.ceil(at)];
      // Perto de cada parada a estrela espera: dá para ler sem ela por cima.
      const open = calmNow() ? Math.round(at - a) : Math.min(1, Math.max(0, (at - a - 0.16) / 0.68));
      head.current?.style.setProperty("left", `${along(yearOf(a)) + (along(yearOf(b)) - along(yearOf(a))) * (at - a)}%`);
      const [wide, high] = [box.offsetWidth, box.offsetHeight];
      box.querySelectorAll<HTMLElement>(".poster").forEach((poster, i) => {
        const shown = i === a ? open < 1 : i === a + 1 && open > 0;
        poster.dataset.show = String(shown);
        if (!shown) return;
        poster.style.clipPath = i === a || open === 1 ? "" : starWindow((Math.hypot(wide, high) / 2 / 0.41) * open ** 1.7, (1 - open) * -1.1, wide / 2, high * 0.46);
      });
      setStop(Math.round(at));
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

  // Parar num momento vale pontos, uma vez só.
  useEffect(() => {
    const year = STOPS[stop]?.year;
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
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.altKey || event.metaKey || event.ctrlKey || (event.target as Element).closest("input,textarea,[role=slider]")) return;
      const box = stage.current?.getBoundingClientRect();
      if (!box || box.bottom < innerHeight * 0.6 || box.top > innerHeight * 0.4) return;
      event.preventDefault();
      scrollToStop(track.current, stop + (event.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [stop]);

  const act = useCallback((index: number, step: number, el: Element) => {
    const moment = STOPS[index];
    if (!moment) return;
    if (moment.year === 1973 && step) return;
    setSteps((all) => ({ ...all, [index]: step + 1 }));
    navigator.vibrate?.(20);
    const { ground, party, frames } = HOW[moment.year];
    if (frames && !frames[step % frames.length].next) return;
    if (moment.year === 1955) sound.goal(Math.min(4, step));
    else if (party) sound.win();
    else sound.kick();
    const art = stage.current?.querySelector(`[data-art="${moment.year}"]`) ?? el;
    if (party) burst(centerOf(art), 70, ground === "red" ? ["#0a0a0a", "#ffffff"] : ["#e8352b", ground === "white" ? "#0a0a0a" : "#ffffff"]);
  }, []);
  const begin = useCallback(() => scrollToStop(track.current, 1), []);

  /** O momento mais perto do dedo ou do mouse na régua. */
  function aim(x: number) {
    const box = ruler.current!.getBoundingClientRect();
    const at = ((x - box.left) / box.width) * 100;
    const away = MOMENTS.map((m) => Math.abs(along(m.year) - at));
    return away.indexOf(Math.min(...away)) + 1;
  }

  return (
    <section ref={track} aria-label="Linha do tempo" className="voyage relative" style={{ "--stops": LAST } as React.CSSProperties}>
      <div
        ref={stage}
        className="voyage-stage sticky select-none overflow-hidden bg-paper"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          event.currentTarget.style.setProperty("--mx", (event.clientX / innerWidth - 0.5).toFixed(3));
          event.currentTarget.style.setProperty("--my", (event.clientY / innerHeight - 0.5).toFixed(3));
        }}
      >
        {STOPS.map((_, i) => (
          <Poster key={i} index={i} on={i === stop} near={Math.abs(i - stop) < 2} step={steps[i] ?? 0} onAct={act} onNext={begin} />
        ))}

        <div className="voyage-ui pointer-events-none absolute inset-x-0 top-0">
          <div
            ref={ruler}
            role="slider"
            tabIndex={0}
            aria-label="Ano"
            aria-valuemin={FIRST_YEAR}
            aria-valuemax={LAST_YEAR}
            aria-valuenow={yearOf(stop)}
            aria-valuetext={STOPS[stop] ? `${yearOf(stop)}: ${STOPS[stop].title}` : "Abertura"}
            className="pointer-events-auto absolute inset-x-0 bottom-0 z-10 h-[4.5rem] cursor-pointer touch-none bg-paper text-white outline-offset-[-4px] wide:h-24 flat:h-14"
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
            onPointerLeave={() => setNear(null)}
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
                <span key={year} aria-hidden className="absolute bottom-8 wide:bottom-10 flat:bottom-5" style={{ left: `${along(year)}%` }}>
                  <span className={cn("absolute bottom-0 w-0.5 -translate-x-1/2 wide:w-[3px]", won ? "h-5 bg-accent wide:h-7" : round ? "h-3 bg-white/35 wide:h-4" : "h-1.5 bg-white/35 wide:h-2")} />
                  {round ? <span className="absolute top-1.5 -translate-x-1/2 font-display text-xs font-bold tabular-nums text-white/80 wide:top-2 wide:text-sm flat:top-1 flat:text-xs">{year}</span> : null}
                </span>
              );
            })}
            <div ref={head} aria-hidden className="absolute bottom-8 h-7 w-0.5 -translate-x-1/2 bg-white wide:bottom-10 wide:h-9 wide:w-[3px] flat:bottom-5 flat:h-6" style={{ left: `${along(FIRST_YEAR)}%` }}>
              <Star fill="#fff" className="absolute -top-3 left-1/2 h-4 w-4 -translate-x-1/2 wide:-top-4 wide:h-5 wide:w-5" />
            </div>
            {near !== null && near !== stop ? (
              <p
                aria-hidden
                className="pointer-events-none absolute bottom-full whitespace-nowrap bg-white px-3 py-1.5 font-display text-sm font-bold text-black"
                style={{ left: `${along(yearOf(near))}%`, transform: `translateX(${-along(yearOf(near))}%)` }}
              >
                {yearOf(near)}: {STOPS[near]?.title}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      {STOPS.map((_, i) => (
        <span key={i} aria-hidden className="voyage-snap pointer-events-none absolute left-0 h-px w-px" style={{ "--i": i } as React.CSSProperties} />
      ))}
    </section>
  );
}
