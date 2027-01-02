"use client";

import { useRef, useState } from "react";
import { Cup } from "@/components/historia/Shirt";
import { DISPUTED_TITLE, STATE_TITLES, TITLE_NOTES } from "@/lib/historia/data";
import { burst, centerOf } from "@/lib/minigames/juice";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const ALL = [...STATE_TITLES, DISPUTED_TITLE.year].sort((a, b) => a - b);
/** As maiores esperas entre uma taça e outra ficam marcadas na fila. */
const wait = (i: number) => (i ? ALL[i] - ALL[i - 1] - 1 : 0);

/** O tamanho de cada taça quando o centro das atenções está em `center` (em posições da fila). */
const sizes = (center: number) => ALL.map((_, i) => 1 + 6.2 * Math.exp(-(((i + 0.5 - center) / 1.5) ** 2)));
const START = sizes(ALL.length - 0.5);

/**
 * A sala de troféus no computador: todas as taças numa fila, de ponta a ponta.
 * Passar o mouse faz a fila crescer em volta dele, e a taça da vez conta o ano dela.
 */
export function TrophyLine() {
  const [year, setYear] = useState(STATE_TITLES[STATE_TITLES.length - 1]);
  const row = useRef<HTMLUListElement>(null);
  const disputed = year === DISPUTED_TITLE.year;
  const order = STATE_TITLES.indexOf(year) + 1;

  /** Faz a fila crescer em volta de um lugar dela. */
  function swell(center: number) {
    sizes(center).forEach((size, i) => (row.current?.children[i] as HTMLElement | undefined)?.style.setProperty("--grow", String(size)));
  }

  function pick(y: number) {
    setYear(y);
    swell(ALL.indexOf(y) + 0.5);
  }

  /** O lugar da fila que, já crescida, fica bem embaixo do mouse. */
  function follow(x: number) {
    const box = row.current!.getBoundingClientRect();
    const asked = Math.min(1, Math.max(0, (x - box.left) / box.width));
    let best = { off: Infinity, at: 0 };
    for (let at = 0; at <= ALL.length; at += 0.1) {
      const all = sizes(at);
      const whole = Math.floor(at);
      const before = all.slice(0, whole).reduce((a, b) => a + b, 0) + (all[whole] ?? 0) * (at - whole);
      const off = Math.abs(before / all.reduce((a, b) => a + b, 0) - asked);
      if (off < best.off) best = { off, at };
    }
    swell(best.at);
    const next = ALL[Math.min(ALL.length - 1, Math.floor(best.at))];
    if (next === year) return;
    setYear(next);
    sound.tick(ALL.indexOf(next) / ALL.length);
  }

  return (
    <div className="px-[5vw]">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-[4vw]">
        <p key={year} className={cn("trophy-year display-title text-[min(23vw,34svh)] leading-[0.8] tabular-nums", disputed ? "text-muted" : "text-ink")}>
          {year}
        </p>
        <div key={`texto${year}`} aria-live="polite" className="swap-in min-h-44 max-w-xl pb-1">
          <p className="font-display text-3xl font-black leading-tight text-ink xl:text-4xl">{disputed ? "O título em discussão" : `${order}º título paraibano`}</p>
          <p className="mt-3 text-lg leading-relaxed text-ink-soft">{disputed ? DISPUTED_TITLE.note : (TITLE_NOTES[year] ?? "Mais uma taça para a estante do maior campeão do estado.")}</p>
        </div>
      </div>

      <ul
        ref={row}
        onPointerMove={(event) => follow(event.clientX)}
        onPointerLeave={() => swell(ALL.indexOf(year) + 0.5)}
        className="mt-4 flex h-[max(13rem,37svh)] items-end"
      >
        {ALL.map((y, i) => (
          <li key={y} className="trophy-slot flex min-w-0 basis-0 flex-col" style={{ "--grow": START[i] } as React.CSSProperties}>
            <button
              type="button"
              aria-pressed={y === year}
              aria-label={`Título de ${y}`}
              onFocus={() => pick(y)}
              onClick={(event) => {
                pick(y);
                sound.right(i % 5);
                if (y !== DISPUTED_TITLE.year) burst(centerOf(event.currentTarget), 46, ["#f4f2ef", "#e8352b"]);
              }}
              className="flex w-full cursor-pointer items-end justify-center border-b-[6px] border-[#3a3a3a] px-[6%]"
            >
              <Cup hollow={y === DISPUTED_TITLE.year} className={cn("h-auto max-h-[max(10rem,31svh)] w-full transition-colors duration-200", y === year ? "text-accent" : "text-ink")} />
            </button>
            <span aria-hidden className={cn("flex h-12 flex-col items-center pt-3 font-display text-xs font-bold tabular-nums transition-colors xl:text-sm", y === year ? "text-ink" : "text-muted")}>
              {String(y).slice(2)}
              {wait(i) >= 6 ? <span className="mt-1 block h-1.5 w-1.5 rounded-full bg-accent" /> : null}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex items-center gap-2.5 text-base text-muted">
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        Taça que veio depois de seis anos ou mais de espera
      </p>
    </div>
  );
}
