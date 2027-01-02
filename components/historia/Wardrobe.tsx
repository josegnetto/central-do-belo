"use client";

import { useState } from "react";
import { HistoryPhoto } from "@/components/historia/HistoryPhoto";
import { Shirt } from "@/components/historia/Shirt";
import { SHIRTS, type ShirtId } from "@/lib/historia/data";
import type { PhotoId } from "@/lib/historia/photos";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const LOOK = ["bg-accent-fill text-white", "bg-[#1c1c1c] text-white", "bg-accent-fill text-white", "bg-[#1c1c1c] text-white", "bg-[#f4f2ef] text-black"];

/** A camisa numa foto de verdade. De 1931 não há foto: fica o desenho. */
const WORN: Partial<Record<ShirtId, { id: PhotoId; color?: boolean; at: string }>> = {
  "1937": { id: "trio-anos-30", at: "object-[50%_12%]" },
  "1944": { id: "time-1944", at: "object-[38%_50%]" },
  "1950": { id: "tri-1970", at: "object-[52%_30%]" },
  "1970": { id: "nando-2018", color: true, at: "object-[50%_100%]" },
};

/** O armário: cinco portas, lado a lado na tela deitada e empilhadas na tela em pé. A da vez abre, e a camisa vira com o mouse ou o dedo. */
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
    <div className="flex h-[calc(min(62vw,26rem)+28.5rem)] flex-col wide:h-[max(24rem,calc(100svh-15rem))] wide:flex-row">
      {SHIRTS.map((shirt, i) => {
        const on = i === open;
        const worn = WORN[shirt.id];
        return (
          <button
            key={shirt.id}
            type="button"
            aria-expanded={on}
            onPointerEnter={(event) => {
              if (on || event.pointerType !== "mouse") return;
              setOpen(i);
              sound.tick(i / SHIRTS.length);
            }}
            onFocus={() => setOpen(i)}
            onClick={() => {
              if (!on) sound.kick();
              setOpen(i);
            }}
            onPointerMove={tilt}
            onPointerLeave={(event) => {
              event.currentTarget.style.removeProperty("--ry");
              event.currentTarget.style.removeProperty("--rx");
            }}
            className={cn(
              "wardrobe-door relative min-h-0 min-w-0 cursor-pointer touch-pan-y wide:basis-0 overflow-hidden text-left transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              LOOK[i],
              on ? "basis-16 grow wide:grow-[5.2]" : "basis-16 grow-0 wide:grow",
            )}
          >
            {worn ? (
              <span className={cn("absolute overflow-hidden bg-black transition-[left,width,top,height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] wide:bottom-0 wide:top-0 wide:h-auto", on ? "left-0 top-0 h-[calc(min(62vw,26rem)+3.5rem)] w-full wide:left-[46%] wide:w-[54%]" : "left-[62%] top-0 h-16 w-[38%] wide:left-0 wide:w-full")}>
                <HistoryPhoto id={worn.id} color={worn.color} sizes="(min-width: 640px) 50vw, 110vw" lazy className={cn("wardrobe-photo", worn.at)} />
              </span>
            ) : null}
            {/* O ano, enorme, atrás da camisa. */}
            <span
              aria-hidden
              className={cn("display-title absolute left-5 top-5 whitespace-nowrap text-[27vw] leading-none wide:left-8 wide:top-6 xl:left-12", worn ? "hidden wide:block flat:hidden wide:text-[min(8.6vw,24svh)]" : "wide:text-[min(15vw,34svh)]", "transition-opacity duration-500", on ? "opacity-100" : "opacity-0", shirt.label === "1944" && "text-black")}
            >
              {shirt.label.replace("Anos ", "")}
            </span>
            {worn ? null : <span className={cn("absolute flex items-center justify-center transition-[left,width,top,height] duration-700 wide:inset-y-0 wide:h-auto ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "left-[34%] top-8 h-[min(62vw,26rem)] w-[66%] wide:left-[38%] wide:w-[62%]" : "left-[62%] top-0 h-28 w-[34%] wide:left-0 wide:w-full")}>
              <span className="wardrobe-shirt block">
                <Shirt id={shirt.id} className={cn("transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "w-[min(60vw,25rem)] wide:w-[min(36vw,64svh)]" : "w-28 wide:w-[13vw]")} />
              </span>
            </span>}
            <span aria-hidden={on} className={cn("absolute left-5 top-0 flex h-16 items-center font-display text-2xl font-black transition-opacity wide:left-0 wide:top-auto wide:block wide:h-auto wide:w-full wide:text-center wide:text-xl xl:text-2xl", worn ? "wide:bottom-0 wide:bg-black wide:py-3 wide:text-white" : "wide:bottom-3", on ? "opacity-0 duration-100" : "delay-300 duration-300")}>
              {shirt.label}
            </span>
            <span className={cn("absolute inset-x-5 bottom-6 block transition-[opacity,transform] wide:inset-x-auto wide:bottom-10 wide:left-8 wide:w-[min(20vw,19rem)] xl:left-12", on ? "delay-300 duration-500" : "translate-y-6 opacity-0 duration-100")}>
              <span className="block font-display text-3xl font-black leading-[1.02] wide:text-4xl flat:text-2xl xl:text-5xl">{shirt.title}</span>
              <span className="mt-2 block text-base leading-normal wide:mt-4 wide:leading-relaxed flat:text-sm xl:text-lg">{shirt.text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
