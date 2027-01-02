"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/ui/SiteLink";
import { ENTRIES } from "@/lib/clube/letras";
import { bringIntoView, burst, centerOf } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save, useSaved } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** O cartaz de uma letra e o teclado para escolher. As letras lidas ficam marcadas no aparelho. */
export function Alphabet() {
  const [at, setAt] = useState(0);
  const poster = useRef<HTMLDivElement>(null);
  const read = useSaved("letras")?.read ?? [];
  const entry = ENTRIES[at];
  const done = ENTRIES.filter((e, i) => i === 0 || read.includes(e.letter)).length;

  function open(next: number, from: Element) {
    const target = ENTRIES[(next + ENTRIES.length) % ENTRIES.length];
    setAt(ENTRIES.indexOf(target));
    bringIntoView(poster.current);
    const before = load("letras")?.read ?? ["A"];
    if (before.includes(target.letter)) return sound.kick();
    save("letras", { read: [...before, target.letter] });
    addPoints(5);
    navigator.vibrate?.(12);
    if (before.length + 1 === ENTRIES.length) {
      sound.win();
      burst(centerOf(from), 120);
    } else sound.right(before.length % 6);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
      <div ref={poster} className={cn("relative flex min-h-[25rem] flex-col overflow-hidden p-5 transition-colors duration-500 md:min-h-[32rem] md:p-9", at % 3 === 0 ? "bg-accent-fill text-white" : at % 3 === 1 ? "bg-[#f4f2ef] text-black" : "bg-[#1a1a1a] text-white")}>
        <div key={entry.letter} aria-live="polite" className="flex flex-1 flex-col">
          <span aria-hidden className="art-in display-title block origin-bottom-left text-[10.5rem] leading-[0.8] md:text-[17rem]">
            {entry.letter}
          </span>
          <div className="swap-in mt-auto pt-6">
            <h2 className="font-display text-[clamp(1.75rem,8vw,2.25rem)] font-black leading-none md:text-5xl">{entry.word}</h2>
            <p className="mt-3 max-w-xl leading-relaxed md:text-xl">{entry.text}</p>
            <p className="mt-1 min-h-11">
              {entry.link ? (
                <Link href={entry.link.href} className="inline-flex min-h-11 items-center gap-2 font-display font-bold underline decoration-2 underline-offset-4">
                  {entry.link.label}
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              ) : null}
            </p>
          </div>
        </div>
        <div className="absolute right-4 top-4 flex gap-1.5 md:right-7 md:top-7">
          {[
            { label: "Letra anterior", step: -1, Icon: ArrowLeft },
            { label: "Próxima letra", step: 1, Icon: ArrowRight },
          ].map(({ label, step, Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={(event) => open(at + step, event.currentTarget)}
              className="flex h-12 w-12 cursor-pointer items-center justify-center bg-black text-white transition-transform active:scale-90"
            >
              <Icon aria-hidden className="h-5 w-5" />
            </button>
          ))}
        </div>
      </div>

      <div className="lg:flex lg:flex-col">
        <ul className="grid grid-cols-6 gap-1.5 min-[380px]:grid-cols-7 lg:flex-1 lg:grid-cols-4 lg:auto-rows-fr">
          {LETTERS.map((letter) => {
            const index = ENTRIES.findIndex((e) => e.letter === letter);
            const active = index === at;
            const seen = index === 0 || read.includes(letter);
            return (
              <li key={letter}>
                <button
                  type="button"
                  disabled={index < 0}
                  aria-pressed={active}
                  aria-label={index < 0 ? `${letter}, sem verbete` : `${letter}: ${ENTRIES[index].word}`}
                  onClick={(event) => open(index, event.currentTarget)}
                  className={cn(
                    "flex h-12 w-full items-center justify-center font-display text-xl font-black transition-[background-color,color,transform] duration-200 active:scale-90 lg:h-full",
                    index < 0
                      ? "text-white/25"
                      : active
                        ? "bg-accent-deep text-white"
                        : seen
                          ? "cursor-pointer bg-white/8 text-muted hover:text-ink"
                          : "cursor-pointer bg-[#f4f2ef] text-black hover:bg-white",
                  )}
                >
                  {letter}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted">
          <strong className="font-display text-ink">{done}</strong> de {ENTRIES.length} letras lidas
        </p>
      </div>
    </div>
  );
}
