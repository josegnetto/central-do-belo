"use client";

import { useState } from "react";
import { Shirt } from "@/components/historia/Shirt";
import { SHIRTS } from "@/lib/historia/data";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

/** O armário: cinco camisas penduradas; a tocada desce do cabide e conta a história dela. */
export function ShirtRack() {
  const [open, setOpen] = useState(SHIRTS.length - 1);
  const shirt = SHIRTS[open];
  return (
    <div>
      <div className="relative border-t-[6px] border-[#4a4a4a]">
        <ul className="grid grid-cols-5">
          {SHIRTS.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={i === open}
                aria-label={`${item.label}: ${item.title}`}
                onClick={() => {
                  setOpen(i);
                  sound.tick(i / SHIRTS.length);
                  navigator.vibrate?.(10);
                }}
                className="group flex w-full cursor-pointer flex-col items-center pb-3"
              >
                <span aria-hidden className={cn("w-[3px] bg-[#4a4a4a] transition-[height] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]", i === open ? "h-10 md:h-14" : "h-4")} />
                <Shirt
                  id={item.id}
                  className={cn(
                    "-mt-1 w-full origin-top transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                    i === open ? "scale-110" : "scale-[0.78] group-hover:-rotate-3 group-hover:scale-90",
                  )}
                />
                <span className={cn("mt-4 font-display text-xs font-bold transition-transform duration-500 min-[380px]:text-sm md:mt-8 md:text-lg", i === open ? "text-ink" : "-translate-y-4 text-muted md:-translate-y-10")}>
                  {item.label}
                </span>
                <span aria-hidden className={cn("mt-2 h-[3px] w-8 origin-center bg-accent transition-transform duration-300", i === open ? "scale-x-100" : "scale-x-0")} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div key={shirt.id} aria-live="polite" className="swap-in mx-auto mt-5 min-h-32 max-w-2xl md:mt-8 md:text-center">
        <h3 className="font-display text-2xl font-black text-ink md:text-4xl">{shirt.title}</h3>
        <p className="mt-2 leading-relaxed text-ink-soft md:text-lg">{shirt.text}</p>
      </div>
    </div>
  );
}
