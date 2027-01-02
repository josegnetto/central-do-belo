"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const SIZE = 480;
/** A partir daqui a foto aparece inteira. */
export const SHARP = 200;

/** Desenha a foto em `cells` × `cells` quadrados. Reduz pela metade por vez, para cada quadrado ser a média da cor. */
function draw(canvas: HTMLCanvasElement, photo: HTMLImageElement, cells: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const side = Math.min(photo.naturalWidth, photo.naturalHeight);
  ctx.clearRect(0, 0, SIZE, SIZE);
  if (cells >= SHARP) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(photo, 0, 0, side, side, 0, 0, SIZE, SIZE);
    return;
  }
  const small = document.createElement("canvas");
  let size = 256;
  small.width = small.height = size;
  const tiny = small.getContext("2d")!;
  tiny.imageSmoothingQuality = "high";
  tiny.drawImage(photo, 0, 0, side, side, 0, 0, size, size);
  while (size > cells) {
    const next = Math.max(cells, Math.ceil(size / 2));
    tiny.globalCompositeOperation = "copy";
    tiny.drawImage(small, 0, 0, size, size, 0, 0, next, next);
    size = next;
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, cells, cells, 0, 0, SIZE, SIZE);
}

/**
 * O rosto em quadrados, que ficam menores conforme `cells` aumenta. O fundo branco
 * da foto some na cor do cartaz (mix-blend-multiply).
 */
export function PixelFace({ src, cells, className }: { src: string; cells: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef({ src: "", cells: 0 });

  useEffect(() => {
    let frame = 0;
    let stopped = false;
    const photo = new Image();
    photo.onload = () => {
      if (stopped || !canvas.current) return;
      const from = shown.current.src === src ? shown.current.cells : cells;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const start = performance.now();
      const step = (now: number) => {
        if (stopped || !canvas.current) return;
        const t = calm || from === cells ? 1 : Math.min(1, (now - start) / 900);
        // Cresce em proporção, não em soma: de 7 para 14 quadrados parece tanto quanto de 14 para 28.
        const now_ = Math.round(from * (cells / from) ** (1 - (1 - t) ** 3));
        if (now_ !== shown.current.cells || shown.current.src !== src) {
          draw(canvas.current, photo, now_);
          shown.current = { src, cells: now_ };
        }
        if (t < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    };
    photo.src = src;
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  }, [src, cells]);

  return <canvas ref={canvas} aria-hidden width={SIZE} height={SIZE} className={cn("mix-blend-multiply", className)} />;
}
