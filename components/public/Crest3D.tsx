"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const CREST_SRC = "/escudo-600.png";
// Cópias empilhadas em profundidade que dão espessura ao escudo, como a borda
// de uma moeda. Todas usam o mesmo arquivo, então o navegador baixa uma vez.
const DEPTH_LAYERS = 10;
const LAYER_GAP_PX = 1.6;
// Inclinação máxima, em graus, quando o ponteiro está na borda da área.
const MAX_TILT_X = 18;
const MAX_TILT_Y = 26;

/**
 * Escudo do Botafogo-PB em 3D feito só com CSS: as camadas empilhadas com
 * translateZ dão volume, e o conjunto inclina seguindo o ponteiro em qualquer
 * ponto da área marcada com `data-tilt-area` (a faixa de apresentação
 * inteira, não só o escudo). Um reflexo de luz acompanha a inclinação.
 *
 * Parado, ele balança devagar sozinho. No celular, arrastar o dedo sobre a
 * faixa inclina o escudo sem travar a rolagem vertical da página. Quem pediu
 * menos movimento ao sistema vê o escudo parado.
 *
 * A posição é escrita direto no estilo do elemento a cada quadro, sem passar
 * pelo estado do React: mover o mouse não re-renderiza nada.
 */
export function Crest3D({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    const area = el?.closest<HTMLElement>("[data-tilt-area]");
    if (!el || !area) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let pending: { x: number; y: number } | null = null;

    const apply = () => {
      frame = 0;
      if (!pending) return;
      const { x, y } = pending;
      el.style.setProperty("--rx", `${(-y * MAX_TILT_X).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * MAX_TILT_Y).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(50 + x * 45).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(50 + y * 45).toFixed(1)}%`);
    };

    const onMove = (event: PointerEvent) => {
      const rect = area.getBoundingClientRect();
      // -1 a 1 a partir do centro do escudo, limitado à área.
      const crest = el.getBoundingClientRect();
      const cx = crest.left + crest.width / 2;
      const cy = crest.top + crest.height / 2;
      const x = Math.max(-1, Math.min(1, (event.clientX - cx) / (rect.width / 2)));
      const y = Math.max(-1, Math.min(1, (event.clientY - cy) / (rect.height / 2)));
      pending = { x, y };
      el.dataset.mode = "follow";
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      pending = null;
      el.dataset.mode = "idle";
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
      el.style.removeProperty("--gx");
      el.style.removeProperty("--gy");
    };

    // No toque, o dedo sai da tela sem "pointerleave" garantido.
    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") onLeave();
    };

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("pointercancel", onLeave);
    area.addEventListener("pointerup", onUp);

    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointercancel", onLeave);
      area.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div className={cn("crest3d-scene relative", className)} aria-hidden>
      {/* Brilho atrás do escudo: a borda externa dele é preta e sumiria no
          fundo do site sem esse recorte de luz. */}
      <div className="absolute inset-[-18%] rounded-full bg-[radial-gradient(circle,rgba(244,242,239,0.16),rgba(232,53,43,0.14)_45%,transparent_70%)] blur-xl" />
      <div className="crest3d-shadow absolute inset-x-[18%] -bottom-[8%] h-[10%] rounded-[50%] bg-black/70 blur-md" />

      <div ref={stage} data-mode="idle" className="crest3d-stage relative h-full w-full">
        {Array.from({ length: DEPTH_LAYERS }, (_, index) => {
          const depth = DEPTH_LAYERS - index;
          return (
            <Image
              key={index}
              src={CREST_SRC}
              unoptimized
              alt=""
              width={465}
              height={600}
              className="crest3d-edge absolute inset-0 h-full w-full object-contain"
              style={{ transform: `translateZ(${-depth * LAYER_GAP_PX}px)` }}
            />
          );
        })}
        <Image
          src={CREST_SRC}
          unoptimized
          alt="Escudo do Botafogo-PB"
          width={465}
          height={600}
          priority
          className="absolute inset-0 h-full w-full object-contain"
        />
        {/* Reflexo recortado no formato do escudo pela máscara. */}
        <div className="crest3d-sheen absolute inset-0" />
      </div>
    </div>
  );
}
