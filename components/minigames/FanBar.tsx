"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { number } from "@/components/estatisticas/parts";
import { burst } from "@/lib/minigames/juice";
import { LEVEL_UP, levelOf } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { save, useSaved } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

/** O nível de torcedor, que sobe com os pontos de todos os jogos, e o botão de som. */
export function FanBar({ className }: { className?: string }) {
  const total = useSaved("pontos")?.total ?? 0;
  const off = useSaved("som")?.off ?? false;
  const level = levelOf(total);
  const [party, setParty] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const rise = (event: Event) => {
      setParty((event as CustomEvent<string>).detail);
      // Espera o efeito do próprio acerto terminar.
      setTimeout(() => {
        sound.win();
        burst({ x: innerWidth / 2, y: 60 }, 80);
      }, 350);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setParty(null), 3200);
    };
    window.addEventListener(LEVEL_UP, rise);
    return () => {
      window.removeEventListener(LEVEL_UP, rise);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className={cn("flex items-center gap-3 md:gap-4", className)}>
      <p className="shrink-0 font-display text-sm font-black text-ink md:text-base">
        <span className="sr-only">Seu nível: </span>
        {level.name}
      </p>
      <div
        role="progressbar"
        aria-label={level.next ? `Caminho até ${level.next.name}` : "Nível máximo"}
        aria-valuenow={Math.round(level.progress * 100)}
        className="h-2.5 min-w-0 flex-1 overflow-hidden bg-white/12"
      >
        <span
          key={level.index}
          className="block h-full bg-accent transition-[width] duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{ width: `${Math.max(2, level.progress * 100)}%` }}
        />
      </div>
      <p className="shrink-0 font-display text-sm font-black tabular-nums text-ink md:text-base">
        <span key={total} className="tick inline-block">{number(total)}</span>
        <span className="font-sans text-xs font-normal text-muted">{level.next ? ` / ${number(level.next.from)}` : " pontos"}</span>
      </p>
      <button
        type="button"
        aria-pressed={!off}
        aria-label={off ? "Ligar o som" : "Desligar o som"}
        onClick={() => {
          save("som", { off: !off });
          if (off) sound.right();
        }}
        className="-my-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft transition-colors hover:text-ink"
      >
        {off ? <VolumeX aria-hidden className="h-5 w-5" /> : <Volume2 aria-hidden className="h-5 w-5" />}
      </button>

      {party ? (
        // Uma faixa sobre o cabeçalho: comemora sem tampar o jogo, que segue embaixo.
        <div role="status" className="level-up pointer-events-none fixed inset-x-0 top-0 z-[75] flex h-[4.5rem] items-center justify-center gap-3 bg-accent px-4 text-white md:gap-5">
          <span className="font-display text-sm font-bold leading-tight md:text-base">
            Você subiu
            <br />
            de nível
          </span>
          <span className="display-title whitespace-nowrap text-[clamp(1.5rem,7.5vw,2.75rem)]">{party}</span>
        </div>
      ) : null}
    </div>
  );
}
