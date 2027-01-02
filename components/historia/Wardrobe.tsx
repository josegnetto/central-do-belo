"use client";

import { useState } from "react";
import { Shirt } from "@/components/historia/Shirt";
import { SHIRTS } from "@/lib/historia/data";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const LOOK = ["bg-accent-fill text-white", "bg-[#1c1c1c] text-white", "bg-accent-fill text-white", "bg-[#1c1c1c] text-white", "bg-[#f4f2ef] text-black"];

/** O armário no computador: cinco portas de ponta a ponta. A que recebe o mouse abre, e a camisa vira com ele. */
export function Wardrobe() {
  const [open, setOpen] = useState(SHIRTS.length - 1);

  function tilt(event: React.PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--ry", `${x * 46}deg`);
    event.currentTarget.style.setProperty("--rx", `${y * -24}deg`);
  }

  return (
    <div className="flex h-[max(27rem,calc(100svh-15rem))]">
      {SHIRTS.map((shirt, i) => {
        const on = i === open;
        return (
          <button
            key={shirt.id}
            type="button"
            aria-expanded={on}
            onPointerEnter={() => {
              if (on) return;
              setOpen(i);
              sound.tick(i / SHIRTS.length);
            }}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
            onPointerMove={tilt}
            onPointerLeave={(event) => {
              event.currentTarget.style.removeProperty("--ry");
              event.currentTarget.style.removeProperty("--rx");
            }}
            className={cn(
              "wardrobe-door relative min-w-0 basis-0 cursor-pointer overflow-hidden text-left transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              LOOK[i],
              on ? "grow-[5.2]" : "grow",
            )}
          >
            {/* O ano, enorme, atrás da camisa. */}
            <span
              aria-hidden
              className={cn("display-title absolute left-8 top-6 whitespace-nowrap text-[min(15vw,34svh)] leading-none transition-opacity duration-500", on ? "opacity-100" : "opacity-0", shirt.label === "1944" && "text-black")}
            >
              {shirt.label.replace("Anos ", "")}
            </span>
            <span className={cn("absolute inset-y-0 flex items-center justify-center transition-[left,width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "left-[38%] w-[62%]" : "left-0 w-full")}>
              <span className="wardrobe-shirt block">
                <Shirt id={shirt.id} className={cn("transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "w-[min(36vw,64svh)]" : "w-[13vw]")} />
              </span>
            </span>
            <span aria-hidden={on} className={cn("absolute bottom-8 left-0 w-full text-center font-display text-xl font-black transition-opacity xl:text-2xl", on ? "opacity-0 duration-100" : "delay-300 duration-300")}>
              {shirt.label}
            </span>
            <span className={cn("absolute bottom-10 left-8 block w-[min(25vw,22rem)] transition-[opacity,transform] xl:left-12", on ? "delay-300 duration-500" : "translate-y-6 opacity-0 duration-100")}>
              <span className="block font-display text-4xl font-black leading-[1.02] xl:text-5xl 2xl:text-6xl">{shirt.title}</span>
              <span className="mt-4 block text-base leading-relaxed xl:text-lg">{shirt.text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
