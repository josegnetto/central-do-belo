"use client";

import { useState } from "react";
import { PackageOpen } from "lucide-react";
import { Shirt, Star } from "@/components/historia/Shirt";
import { Confetti } from "@/components/minigames/Confetti";
import { IDOLS, type Idol } from "@/lib/historia/data";
import { burst, centerOf } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save, useSaved } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const PACK = 3;
const TONES = { red: "bg-accent-fill text-white", paper: "bg-[#f4f2ef] text-black", black: "bg-[#1d1d1d] text-white" };

function Sticker({ idol, index, glued, wait, onGlue }: { idol: Idol; index: number; glued: boolean; wait: number; onGlue: (el: Element) => void }) {
  return (
    <button
      type="button"
      onClick={(event) => (glued ? undefined : onGlue(event.currentTarget))}
      data-glued={glued}
      className={cn("sticker block h-[19rem] w-full text-left sm:h-[22rem]", glued ? "cursor-default" : "cursor-pointer")}
    >
      <span className="sticker-turn" style={{ transitionDelay: `${wait}ms` }}>
        <span aria-hidden={glued} className="sticker-side stripes flex flex-col items-center justify-center gap-3 border border-line">
          <Star fill="#e8352b" className="h-12 w-12" />
          <span className="display-title text-4xl text-ink">
            <span className="sr-only">Figurinha </span>
            {index + 1}
          </span>
          <span className="text-sm text-ink-soft">Toque para abrir</span>
        </span>
        <span aria-hidden={!glued} className={cn("sticker-side sticker-front flex flex-col overflow-hidden p-3.5 sm:p-4", TONES[idol.tone])}>
          <span className="display-title relative text-[2rem] leading-none sm:text-5xl">{idol.big}</span>
          <span className="relative mt-1 text-xs font-semibold leading-tight sm:text-sm">{idol.bigLabel}</span>
          <Shirt id={idol.shirt} className="my-1 min-h-0 w-full flex-1" />
          <span className="block">
            <span className="block font-display text-lg font-black leading-[1.1] sm:text-xl">{idol.name}</span>
            <span className="mt-0.5 block text-xs font-semibold">{idol.role}</span>
            <span className="mt-2 block text-[0.8125rem] leading-snug">{idol.story}</span>
          </span>
        </span>
      </span>
    </button>
  );
}

/** O álbum: as figurinhas vêm viradas. Abre uma por uma ou de pacote em pacote, e fica guardado no aparelho. */
export function IdolAlbum() {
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
    burst(centerOf(from), 30);
    navigator.vibrate?.([15, 40, 15]);
    if (before.length + fresh.length === IDOLS.length) {
      setParty(true);
      sound.win();
    } else sound.right(before.length % 5);
  }

  return (
    <div className="relative">
      {party ? <Confetti /> : null}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-ink-soft">
          <strong className="font-display text-2xl font-black tabular-nums text-ink">{glued.length}</strong> de {IDOLS.length} figurinhas
          {left.length === 0 ? ". Álbum completo!" : ""}
        </p>
        {left.length > 0 ? (
          <button type="button" onClick={(event) => glue(left.slice(0, PACK).map((idol) => idol.id), event.currentTarget)} className="btn btn-solid max-sm:w-full">
            <PackageOpen aria-hidden className="h-4 w-4" />
            Abrir um pacotinho
          </button>
        ) : null}
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-2.5 md:mt-7 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {IDOLS.map((idol, i) => (
          <li key={idol.id}>
            <Sticker
              idol={idol}
              index={i}
              glued={glued.includes(idol.id)}
              wait={Math.max(0, pack.indexOf(idol.id)) * 180}
              onGlue={(el) => glue([idol.id], el)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
