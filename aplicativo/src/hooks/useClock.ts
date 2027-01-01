import { useEffect, useState } from "react";
import { countdown } from "@/lib/dates";

/**
 * Relógio da versão de teste: começa às 17h15 do dia do jogo, sempre que o app
 * abre, e anda no ritmo normal. Com dados de verdade passa a ser a hora do aparelho.
 */
const DEMO_START = Date.parse("2027-01-21T17:15:10-03:00");
const opened = Date.now();
export const now = () => DEMO_START + (Date.now() - opened);

/** Tempo que falta, em texto. Atualiza sozinho. */
export function useCountdown(iso: string): string {
  const end = Date.parse(iso);
  const [text, setText] = useState(() => countdown(end - now()));
  useEffect(() => {
    const timer = setInterval(() => setText(countdown(end - now())), 5000);
    return () => clearInterval(timer);
  }, [end]);
  return text;
}
