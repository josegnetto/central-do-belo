"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#e8352b", "#f4f2ef", "#c0231b", "#9c9a95"];

/** Papel picado que cai uma vez sobre o bloco em que está. */
export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { width, height } = el.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio);
    el.width = width * dpr;
    el.height = height * dpr;
    ctx.scale(dpr, dpr);
    const bits = Array.from({ length: 90 }, (_, i) => ({
      x: Math.random() * width,
      y: -20 - Math.random() * height * 0.5,
      w: 5 + Math.random() * 6,
      h: 9 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 60,
      vy: 180 + Math.random() * 220,
      spin: Math.random() * 6,
      turn: 3 + Math.random() * 6,
      color: COLORS[i % COLORS.length],
    }));
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      let falling = false;
      for (const b of bits) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.spin += b.turn * dt;
        if (b.y > height + 20) continue;
        falling = true;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.spin);
        // O papel vira de lado enquanto cai.
        ctx.scale(Math.cos(b.spin * 1.7), 1);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
      if (falling) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-20 h-full w-full" />;
}
