import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

// text-base no celular: com letra menor que 16 px, o iPhone aproxima a tela ao tocar no campo.
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full rounded-sm border border-line bg-paper px-3 py-2 text-base text-ink md:text-sm placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent-soft",
          className,
        )}
        {...props}
      />
    );
  },
);
