"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
}

// No servidor não há o que medir; useLayoutEffect ali só gera aviso.
const useMeasure = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Grupo de opções em que o fundo vermelho desliza até a escolhida (filtros do
 * calendário, formações). Antes de o navegador medir os botões, o fundo é o do
 * próprio botão, então a opção certa já aparece marcada na primeira pintura.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  buttonClassName,
}: {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  buttonClassName?: string;
}) {
  const group = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useMeasure(() => {
    const root = group.current;
    if (!root) return;
    const measure = () => {
      const active = root.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (active) setBox({ x: active.offsetLeft, y: active.offsetTop, w: active.offsetWidth, h: active.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [value, options.length]);

  return (
    <div ref={group} role="group" aria-label={label} className={cn("relative flex", className)}>
      {box ? (
        <span
          aria-hidden
          className="absolute left-0 top-0 bg-accent-deep transition-[transform,width,height] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }}
        />
      ) : null}
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "kicker relative shrink-0 border px-4 py-2.5 transition-colors duration-300",
              active
                ? cn("border-accent-deep text-white", !box && "bg-accent-deep")
                : "border-line text-ink-soft hover:border-ink-soft hover:text-ink",
              buttonClassName,
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
