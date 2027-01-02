"use client";

import { useState } from "react";
import { HistoryPhoto } from "@/components/historia/HistoryPhoto";
import { DISPUTED_TITLE, STATE_TITLES, TITLE_NOTES } from "@/lib/historia/data";
import { PHOTOS, TITLE_PHOTOS } from "@/lib/historia/photos";
import { burst, centerOf } from "@/lib/minigames/juice";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const ALL = [...STATE_TITLES, DISPUTED_TITLE.year].sort((a, b) => b - a);

/** Quantos títulos seguidos tem a sequência em que o ano está. */
function streak(year: number) {
  let [from, to] = [year, year];
  while (STATE_TITLES.includes(from - 1)) from--;
  while (STATE_TITLES.includes(to + 1)) to++;
  return to - from + 1;
}

const tracks = (many: number, open: number, big: number) => Array.from({ length: many }, (_, i) => `minmax(0,${i === open ? big : 1}fr)`).join(" ");

/** A parede de títulos: um bloco por ano, do mais novo ao primeiro. O da vez se abre e empurra os outros. */
export function TitleWall() {
  const [open, setOpen] = useState(0);
  const shape = {
    "--cols": tracks(4, open % 4, 5.6),
    "--rows": tracks(8, Math.floor(open / 4), 6.4),
    "--cols-wide": tracks(8, open % 8, 5.4),
    "--rows-wide": tracks(4, Math.floor(open / 8), 4),
  } as React.CSSProperties;

  return (
    <div>
      <ul className="title-wall grid h-[max(50rem,142vw)] gap-[3px] wide:h-[max(25rem,calc(100svh-15rem))]" style={shape}>
        {ALL.map((year, i) => {
          const on = i === open;
          const disputed = year === DISPUTED_TITLE.year;
          const run = streak(year) > 2;
          const photo = TITLE_PHOTOS[year];
          return (
            <li key={year} className="min-h-0 min-w-0">
              <button
                type="button"
                aria-expanded={on}
                onPointerEnter={(event) => {
                  if (on || event.pointerType !== "mouse") return;
                  setOpen(i);
                  sound.tick(i / ALL.length);
                }}
                onFocus={() => setOpen(i)}
                onClick={(event) => {
                  setOpen(i);
                  sound.right(i % 5);
                  navigator.vibrate?.(20);
                  if (!disputed) burst(centerOf(event.currentTarget), 46, ["#e8352b", "#0a0a0a", "#ffffff"]);
                }}
                className={cn(
                  "relative block h-full w-full cursor-pointer overflow-hidden text-left transition-colors duration-300 outline-offset-[-4px]",
                  on ? "bg-[#f4f2ef] text-black" : disputed ? "border-2 border-dashed border-[#5a5a5a] text-ink-soft" : run ? "bg-accent-fill text-white" : "bg-[#1f1f1f] text-white",
                )}
              >
                {on && photo ? (
                  <span key={year} className="wall-open absolute inset-0 flex flex-col">
                    <span className="relative block min-h-0 flex-1 overflow-hidden bg-black">
                      <HistoryPhoto id={photo} sizes="(min-width: 640px) 45vw, 80vw" className="absolute inset-0 object-[50%_30%]" />
                    </span>
                    <span className="block shrink-0 px-3.5 py-2.5 wide:flex wide:items-center wide:gap-[1.4vw] wide:px-[1.2vw] wide:py-[1.6svh]">
                      <span className="display-title block text-[11vw] leading-[0.86] tabular-nums text-accent-deep wide:text-[min(4.6vw,9svh)]">{year}</span>
                      <span className="block min-w-0">
                        <span className="block font-display font-black leading-tight wide:text-[clamp(0.9375rem,min(1.35vw,2.6svh),1.375rem)]">{STATE_TITLES.indexOf(year) + 1}º título paraibano</span>
                        <span className="mt-0.5 block text-sm leading-snug wide:text-[clamp(0.8125rem,min(0.95vw,1.9svh),1rem)]">{TITLE_NOTES[year] ?? PHOTOS[photo].note}</span>
                      </span>
                    </span>
                  </span>
                ) : on ? (
                  <span key={year} className="wall-open absolute inset-0 flex flex-col justify-between p-3.5 wide:p-[min(1.6vw,3svh)]">
                    <span className={cn("display-title block text-[19vw] leading-[0.8] tabular-nums wide:text-[min(9.4vw,17svh)]", disputed ? "text-black" : "text-accent-deep")}>{year}</span>
                    <span className="block">
                      <span className="block font-display text-lg font-black leading-tight wide:text-[min(1.9vw,3.4svh)]">{disputed ? "Em discussão" : `${STATE_TITLES.indexOf(year) + 1}º título paraibano`}</span>
                      <span className={cn("mt-1 block text-sm leading-snug wide:text-[clamp(0.8125rem,min(1.05vw,2svh),1.125rem)]", disputed && "text-[0.8125rem]")}>{disputed ? DISPUTED_TITLE.note : (TITLE_NOTES[year] ?? "Mais um para o maior campeão do estado.")}</span>
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="display-title absolute inset-0 flex items-center justify-center text-[6.4vw] leading-none tabular-nums wide:text-[min(3.2vw,6svh)]">{String(year).slice(2)}</span>
                    <span className="sr-only">{disputed ? `: ${year}, em discussão` : `: ${year}, ${STATE_TITLES.indexOf(year) + 1}º título paraibano`}</span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 px-5 text-sm text-ink-soft wide:px-[5vw] wide:text-base">
        {[
          { look: "bg-accent-fill", text: "Três seguidos ou mais" },
          { look: "bg-[#3a3a3a]", text: "Um ou dois seguidos" },
          { look: "border-2 border-dashed border-[#8a8a8a]", text: "Em discussão" },
        ].map((item) => (
          <li key={item.text} className="flex items-center gap-2.5">
            <span aria-hidden className={cn("h-4 w-4 shrink-0", item.look)} />
            {item.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
