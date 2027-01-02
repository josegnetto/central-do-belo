"use client";

import Image from "next/image";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { Grass } from "@/components/home/Grass";
import { project } from "@/components/home/pitch";
import { Confetti } from "@/components/minigames/Confetti";
import { ShareResult } from "@/components/minigames/ShareResult";
import { FORMATIONS, compactName, nameRoom } from "@/lib/football/lineup";
import { HISTORIC_MATCHES, MISSING, MISTAKES, type HistoricMatch } from "@/lib/minigames/historicos";
import { burst, centerOf, flyText, shake } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { dice, hash, shuffle } from "@/lib/minigames/random";
import { save, useSaved } from "@/lib/minigames/store";
import { plural } from "@/components/estatisticas/parts";
import { cn } from "@/lib/cn";

const SLUG = "escalacao-historica";

/** Quem falta no campo e as opções: metade jogou, metade é de outras épocas do Belo. */
function setUp(match: HistoricMatch, round: number) {
  const roll = dice(hash(`${match.id}:${round}`));
  const missing = shuffle(match.lineup, roll).slice(0, MISSING);
  const there = new Set([...match.lineup, ...match.bench]);
  const others = [...new Set(HISTORIC_MATCHES.flatMap((m) => m.lineup))].filter((name) => !there.has(name));
  return { missing: new Set(missing), options: shuffle([...missing, ...shuffle(others, roll).slice(0, MISSING)], roll) };
}

/** "Zé Eduardo" e "Hélio Show" ficam inteiros; só nome comprido vira sobrenome. */
const shirtName = (name: string) => (name.length > 13 ? compactName(name) : name);

function Score({ match }: { match: HistoricMatch }) {
  const team = (side: HistoricMatch["home"]) => (
    <Image src={side.crest} alt={side.name} width={40} height={40} unoptimized className="crest-relief-sm h-9 w-9 object-contain md:h-10 md:w-10" />
  );
  return (
    <p className="flex items-center gap-3">
      {team(match.home)}
      <span className="display-title whitespace-nowrap text-3xl tabular-nums text-ink md:text-4xl">
        {match.home.goals} <span className="text-xl text-muted">×</span> {match.away.goals}
      </span>
      {team(match.away)}
    </p>
  );
}

export function HistoricLineup() {
  const done = useSaved(SLUG);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);
  const match = HISTORIC_MATCHES[index];

  return (
    <div>
      <div role="group" aria-label="Escolha o jogo" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:px-0">
        {HISTORIC_MATCHES.map((m, i) => {
          const rival = m.home.name === "Botafogo-PB" ? m.away : m.home;
          const misses = done?.[m.id];
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setRound(0);
              }}
              className={cn(
                "relative flex min-w-[8.25rem] shrink-0 items-end justify-between gap-2 px-3 pb-2.5 pt-3 text-left transition-colors duration-300 md:min-w-0 md:px-4 md:pt-6",
                i === index ? "bg-accent-deep text-white" : "bg-paper-muted text-ink-soft hover:bg-line",
              )}
            >
              <span>
                <span className="display-title block text-3xl md:text-4xl">{m.year}</span>
                <span className={cn("mt-1 block whitespace-nowrap text-xs", i === index ? "text-white/85" : "text-muted")}>{rival.name}</span>
              </span>
              {misses !== undefined ? (
                <span title="Completo" className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black">
                  <Check aria-label="Completo" className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <Board
        key={`${match.id}:${round}`}
        match={match}
        round={round}
        onAgain={() => setRound((r) => r + 1)}
        onNext={() => {
          setIndex((index + 1) % HISTORIC_MATCHES.length);
          setRound(0);
        }}
        onDone={(misses) => {
          const before = done?.[match.id];
          if (before === undefined || misses < before) save(SLUG, { ...done, [match.id]: misses });
        }}
      />
    </div>
  );
}

function Board({ match, round, onAgain, onNext, onDone }: {
  match: HistoricMatch;
  round: number;
  onAgain: () => void;
  onNext: () => void;
  onDone: (misses: number) => void;
}) {
  const { missing, options } = useMemo(() => setUp(match, round), [match, round]);
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  /** Acertos seguidos. */
  const [run, setRun] = useState(0);
  const pitch = useRef<HTMLDivElement>(null);
  const flight = useRef<{ name: string; from: DOMRect } | null>(null);

  const won = found.length === missing.size;
  const lost = wrong.length >= MISTAKES;
  const over = won || lost;
  const slots = FORMATIONS[match.formation].slots;

  // O nome sai do botão tocado e viaja até o lugar dele no campo.
  useLayoutEffect(() => {
    const leaving = flight.current;
    flight.current = null;
    if (!leaving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const face = [...(pitch.current?.querySelectorAll<HTMLElement>("[data-name]") ?? [])].find((el) => el.dataset.name === leaving.name);
    const to = face?.getBoundingClientRect();
    if (!face || !to) return;
    const dx = leaving.from.x + leaving.from.width / 2 - (to.x + to.width / 2);
    const dy = leaving.from.y + leaving.from.height / 2 - (to.y + to.height / 2);
    face.animate([{ transform: `translate(${dx}px, ${dy}px) scale(1.5)` }, { transform: "none" }], {
      duration: 560,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    });
  }, [found]);

  function pick(name: string, button: HTMLElement) {
    if (over || found.includes(name) || wrong.includes(name)) return;
    if (!missing.has(name)) {
      setWrong([...wrong, name]);
      setRun(0);
      sound.wrong();
      shake(pitch.current, 10);
      navigator.vibrate?.([50, 40, 50]);
      return;
    }
    flight.current = { name, from: button.getBoundingClientRect() };
    setFound([...found, name]);
    navigator.vibrate?.(25);
    const at = centerOf(button);
    const complete = found.length + 1 === missing.size;
    const points = 10 * Math.min(run + 1, 5) + (complete ? 50 - wrong.length * 10 : 0);
    setRun(run + 1);
    burst(at, 24 + run * 8);
    flyText(at, `+${points}`);
    addPoints(points);
    if (complete) {
      sound.win();
      onDone(wrong.length);
    } else {
      sound.right(run);
    }
  }

  return (
    <div className="mt-5 grid gap-5 lg:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 lg:order-2 lg:block">
        <h2 className="col-span-2 font-display text-xl font-black leading-tight text-ink md:text-3xl">{match.title}</h2>
        <div className="lg:mt-4">
          <Score match={match} />
        </div>
        <p className="text-xs leading-snug text-muted md:text-sm lg:mt-3">
          {match.competition}, {match.date}, {match.place}
        </p>
        <div className="hidden lg:mt-8 lg:block">{panel()}</div>
      </div>

      <div ref={pitch} className="@container relative z-10 h-[min(40svh,24rem)] lg:order-1 lg:h-[30rem]">
        {won ? <Confetti /> : null}
        <Grass />
        {slots.map((slot, i) => {
          const name = match.lineup[i];
          const hidden = missing.has(name) && !found.includes(name);
          const shown = !hidden || over;
          const at = project(slot.x, slot.y);
          const mine = missing.has(name) && found.includes(name);
          return (
            <div
              key={slot.id}
              style={{ left: `${at.x}%`, top: `${at.y}%`, scale: String(at.scale) }}
              className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 lg:h-12 lg:w-12"
            >
              <span
                key={shown ? "nome" : "vaga"}
                data-name={name}
                className={cn(
                  "flex h-full w-full items-center justify-center rounded-full font-display text-sm font-black lg:text-lg",
                  !shown
                    ? "slot-wait bg-black text-white ring-2 ring-white"
                    : hidden
                      ? "spot-in bg-black text-white/80 ring-2 ring-white/60"
                      : mine
                        ? "bg-accent text-white ring-2 ring-white"
                        : "bg-[#f4f2ef] text-black",
                )}
              >
                {shown ? name[0] : "?"}
                {!shown ? <span className="sr-only">{slot.label}: falta o nome</span> : null}
              </span>
              {shown ? (
                <span
                  style={{ maxWidth: `${nameRoom(slot, slots)}cqw` }}
                  className="absolute left-1/2 top-full mt-1 w-max -translate-x-1/2 truncate rounded-sm bg-black/75 px-1.5 py-0.5 font-display text-[0.7rem] font-bold leading-tight text-white lg:text-sm"
                >
                  {shirtName(name)}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="lg:hidden">{panel()}</div>
    </div>
  );

  function panel() {
    if (over) {
      return (
        <div className="swap-in space-y-5">
          <p className="font-display text-2xl font-black text-ink" role="status">
            {won ? (wrong.length === 0 ? "Time completo, sem errar nenhum" : "Time completo") : `${missing.size - found.length === 1 ? "Faltou" : "Faltaram"} ${plural(missing.size - found.length, "nome", "nomes")}`}
            <span className="text-accent">.</span>
          </p>
          <p className="leading-relaxed text-ink-soft">
            {match.story} O técnico era {match.coach}.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onNext} className="btn btn-solid max-sm:w-full">
              Próximo jogo
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </button>
            <button type="button" onClick={onAgain} className="btn btn-line max-sm:w-full">
              <RotateCcw aria-hidden className="h-4 w-4" />
              De novo, com outros nomes
            </button>
          </div>
          <ShareResult
            path={`/minigames/${SLUG}`}
            className="share-quiet"
            text={`Escalação histórica, ${match.year}: ${won ? `completei o time com ${plural(wrong.length, "erro", "erros")}` : `acertei ${found.length} de ${missing.size}`}`}
          />
        </div>
      );
    }
    return (
      <>
        <div className="flex items-center justify-between gap-4 text-sm text-ink-soft">
          <p aria-live="polite">
            {run >= 2 ? null : "Quem começou jogando? "}Falta{missing.size - found.length === 1 ? "" : "m"}{" "}
            <strong key={found.length} className="tick inline-block text-ink">{missing.size - found.length}</strong>
            {run >= 2 ? <span key={`r${run}`} className="spot-in ml-3 inline-block bg-hit px-2 py-0.5 font-display font-black text-black">{run} seguidos</span> : null}
          </p>
          <span className="flex gap-1.5" role="img" aria-label={`${wrong.length} de ${MISTAKES} erros`}>
            {Array.from({ length: MISTAKES }, (_, i) => (
              <span key={i} className={cn("h-3 w-3 rounded-full transition-colors duration-300", i < wrong.length ? "bg-accent" : "bg-white/20")} />
            ))}
          </span>
        </div>
        <ul aria-label="Opções" className="mt-3 flex flex-wrap gap-2">
          {options.map((name) => {
            const used = found.includes(name);
            const bad = wrong.includes(name);
            return (
              <li key={name}>
                <button
                  type="button"
                  disabled={used || bad}
                  onClick={(event) => pick(name, event.currentTarget)}
                  className={cn(
                    "h-11 border px-3.5 font-display text-[0.9375rem] font-bold transition-[opacity,background-color,border-color] duration-300 lg:h-12 lg:px-4 lg:text-base",
                    used
                      ? "border-dashed border-line text-transparent"
                      : bad
                        ? "nope border-line text-muted line-through decoration-accent decoration-2"
                        : "border-line bg-paper-muted text-ink hover:border-accent hover:bg-accent-deep active:bg-accent-deep",
                  )}
                >
                  {name}
                </button>
              </li>
            );
          })}
        </ul>
      </>
    );
  }
}
