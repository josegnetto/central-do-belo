"use client";

import { useState } from "react";
import { Shirt, Star } from "@/components/historia/Shirt";
import { IDOLS, type Idol } from "@/lib/historia/data";
import { FACES } from "@/lib/historia/photos";
import { burst, centerOf } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save, useSaved } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const TONES = { red: "bg-accent-fill text-white", paper: "bg-[#f4f2ef] text-black", black: "bg-[#262626] text-white" };
export const PACK = 3;

/** O que a pessoa já colou, e como colar mais. Serve para a mesa e para o monte. */
export function useAlbum() {
  const glued = useSaved("historia")?.stickers ?? [];
  const [pack, setPack] = useState<string[]>([]);
  const [party, setParty] = useState(false);
  const left = IDOLS.filter((idol) => !glued.includes(idol.id));

  function glue(ids: string[], from: Element) {
    const book = load("historia");
    const before = book?.stickers ?? [];
    const fresh = ids.filter((id) => !before.includes(id));
    if (fresh.length === 0) return;
    setPack(fresh);
    save("historia", { ...book, stickers: [...before, ...fresh] });
    addPoints(10 * fresh.length);
    burst(centerOf(from), 40);
    if (before.length + fresh.length === IDOLS.length) {
      setParty(true);
      sound.win();
    } else sound.right(before.length % 5);
  }

  return { glued, pack, party, left, glue };
}

export function Card({ idol, index, glued, wait }: { idol: Idol; index: number; glued: boolean; wait: number }) {
  return (
    <span className="sticker block h-full w-full" data-glued={glued}>
      <span className="sticker-turn" style={{ transitionDelay: `${wait}ms` }}>
        <span aria-hidden={glued} className="sticker-side flex flex-col items-center justify-center gap-4 border-[10px] border-[#f4f2ef] bg-accent-deep text-white">
          <Star fill="#fff" className="h-16 w-16" />
          <span className="display-title text-5xl">
            <span className="sr-only">Figurinha </span>
            {index + 1}
          </span>
        </span>
        <span aria-hidden={!glued} className={cn("sticker-side sticker-front flex flex-col overflow-hidden p-4 xl:p-5", TONES[idol.tone])}>
          <span className="display-title text-5xl leading-none xl:text-6xl">{idol.big}</span>
          <span className="mt-1 text-sm font-semibold leading-tight">{idol.bigLabel}</span>
          {FACES[idol.id] ? (
            <span className="relative -mx-4 my-2.5 block min-h-0 flex-1 xl:-mx-5">
              {/* eslint-disable-next-line @next/next/no-img-element -- já sai pronta */}
              <img src={`/historia/rosto-${idol.id}.webp`} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_20%]" />
            </span>
          ) : (
            <Shirt id={idol.shirt} className="my-1 min-h-0 w-full flex-1" />
          )}
          <span className="block font-display text-xl font-black leading-[1.05]">{idol.name}</span>
          <span className="mt-0.5 block text-sm font-semibold">{idol.role}</span>
          <span className="mt-2 block text-sm leading-snug">{idol.story}</span>
        </span>
      </span>
    </span>
  );
}
