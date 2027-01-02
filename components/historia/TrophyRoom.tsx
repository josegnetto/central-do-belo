"use client";

import { useState } from "react";
import { Cup, Star } from "@/components/historia/Shirt";
import { DISPUTED_TITLE, STATE_TITLES, TITLE_NOTES } from "@/lib/historia/data";
import { burst, centerOf } from "@/lib/minigames/juice";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const DECADES = Array.from({ length: 10 }, (_, i) => 1930 + i * 10);
const shelf = (decade: number) =>
  [...STATE_TITLES, DISPUTED_TITLE.year].filter((year) => year >= decade && year < decade + 10).sort((a, b) => a - b);

/** Uma prateleira por década: dá para ver de longe as épocas de ouro e as de seca. */
export function TrophyRoom() {
  const [year, setYear] = useState(STATE_TITLES[STATE_TITLES.length - 1]);
  const disputed = year === DISPUTED_TITLE.year;
  const order = STATE_TITLES.indexOf(year) + 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-10">
      <div>
        <div key={year} aria-live="polite" className="swap-in flex min-h-52 gap-4 bg-accent-fill p-5 text-white md:p-7 lg:h-full lg:flex-col lg:justify-between">
          <Cup hollow={disputed} className="spot-in h-24 w-auto shrink-0 self-start md:h-32 lg:h-72 lg:self-center" />
          <div className="min-w-0">
            <p className="display-title text-5xl tabular-nums md:text-7xl">{year}</p>
            <p className="mt-2 font-display text-lg font-black md:text-xl">{disputed ? "O título em discussão" : `${order}º título paraibano`}</p>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed">{disputed ? DISPUTED_TITLE.note : (TITLE_NOTES[year] ?? "Mais uma taça para a estante do maior campeão do estado.")}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-x-8 sm:grid-cols-2">
        {DECADES.map((decade) => {
          const won = shelf(decade);
          const sure = won.filter((y) => y !== DISPUTED_TITLE.year).length;
          return (
            <div key={decade} className="border-b-4 border-[#3a3a3a] pt-4">
              <p className="flex items-baseline justify-between gap-2">
                <span className="font-display text-sm font-bold text-ink">{decade < 2000 ? `Anos ${decade % 100}` : `Anos ${decade}`}</span>
                <span className="text-sm text-muted">{sure === 1 ? "1 taça" : `${sure} taças`}</span>
              </p>
              <ul className="mt-2 flex h-24 items-end gap-1">
                {won.map((y) => {
                  const open = y === year;
                  return (
                    <li key={y} className="w-1/5 max-w-16">
                      <button
                        type="button"
                        aria-pressed={open}
                        aria-label={`Título de ${y}`}
                        onClick={(event) => {
                          setYear(y);
                          sound.right(won.indexOf(y));
                          if (y !== DISPUTED_TITLE.year) burst(centerOf(event.currentTarget), 16, ["#f4f2ef", "#e8352b"]);
                        }}
                        className={cn(
                          "group flex w-full cursor-pointer flex-col items-center gap-1 transition-colors",
                          open ? "text-accent" : "text-ink hover:text-accent",
                        )}
                      >
                        <span className={cn("font-display text-xs font-bold tabular-nums", open ? "text-ink" : "text-ink-soft")}>{y}</span>
                        <Cup
                          hollow={y === DISPUTED_TITLE.year}
                          className={cn(
                            "h-14 w-auto origin-bottom transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:h-16",
                            open ? "scale-110" : "group-hover:-translate-y-1.5",
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 border border-line p-4 md:gap-6 md:p-6 lg:col-span-2">
        <Star fill="#e8352b" className="h-14 w-14 shrink-0 md:h-20 md:w-20" />
        <div>
          <p className="font-display text-xl font-black leading-tight text-ink md:text-3xl">Campeão do Brasil da Série D, em 2013</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft md:text-base">
            O primeiro título nacional de um clube da Paraíba, com 2 a 0 no Juventude e 19.619 pessoas no Almeidão.
          </p>
        </div>
      </div>
    </div>
  );
}
