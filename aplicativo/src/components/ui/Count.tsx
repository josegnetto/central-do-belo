import { useTween } from "@/hooks/useTween";
import { Big } from "./Text";
import type { ComponentProps } from "react";

interface Props extends Omit<ComponentProps<typeof Big>, "children"> {
  value: number;
  from?: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
}

/** Número grande que conta até o valor. O leitor de tela lê só o valor final. */
export function Count({ value, from, duration = 700, delay, prefix = "", suffix = "", ...rest }: Props) {
  const shown = useTween(value, { duration, delay, from });
  return (
    <Big accessibilityLabel={`${prefix}${value}${suffix}`} {...rest}>
      {`${prefix}${Math.round(shown)}${suffix}`}
    </Big>
  );
}
