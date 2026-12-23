import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Número que anda até o alvo. Serve para anel, barra e contagem de pontos. Quem
 * pede menos movimento no aparelho vê o valor final direto.
 */
export function useTween(target: number, { duration = 700, delay = 0, from = target } = {}): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    if (reduced || current.current === target) return;
    const start = current.current;
    let frame = 0;
    let began: number | null = null;
    const tick = (now: number) => {
      began ??= now + delay;
      const t = Math.max(0, Math.min(1, (now - began) / duration));
      current.current = t === 1 ? target : start + (target - start) * ease(t);
      setValue(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, delay, reduced]);

  return reduced ? target : value;
}
