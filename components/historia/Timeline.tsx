"use client";

import { useSyncExternalStore } from "react";
import { TimeMachine } from "@/components/historia/TimeMachine";
import { canDraw } from "@/components/historia/voyage/can-draw";
import { Voyage } from "@/components/historia/voyage/Voyage";
import { cn } from "@/lib/cn";

const WIDE = "(min-width: 1024px)";
let able: boolean | null = null;

function subscribe(callback: () => void) {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const which = () => (window.matchMedia(WIDE).matches && (able ??= canDraw()) ? "voyage" : "classic");

/** No celular, a régua. No computador, a viagem em tela cheia; sem placa de vídeo, volta a régua. */
export function Timeline({ header }: { header: React.ReactNode }) {
  const mode = useSyncExternalStore<"voyage" | "classic" | null>(subscribe, which, () => null);
  return (
    <>
      {mode !== "classic" ? (
        <div className={cn(mode === null && "hidden lg:block")}>
          <Voyage />
        </div>
      ) : null}
      {mode !== "voyage" ? (
        <div className={cn("mx-auto max-w-6xl px-4 pt-8 md:px-6", mode === null && "lg:hidden")}>
          {header}
          <div className="mt-5 md:mt-8">
            <TimeMachine />
          </div>
        </div>
      ) : null}
    </>
  );
}
