"use client";

import { useEffect, useRef } from "react";

/**
 * Segura as animações do bloco (números, barras, troféu) até ele aparecer na
 * tela. O bloco que já abre visível anima na hora, sem esperar o JavaScript: só
 * o que está mais abaixo é marcado com `data-wait` (ver app/globals.css).
 */
export function PlayOnView({
  as: Tag = "div",
  className,
  children,
  ...props
}: { as?: "div" | "section" } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const block = ref.current;
    if (!block || !("IntersectionObserver" in window)) return;
    if (block.getBoundingClientRect().top < window.innerHeight * 0.85) return;

    block.setAttribute("data-wait", "");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        block.removeAttribute("data-wait");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(block);
    return () => {
      observer.disconnect();
      block.removeAttribute("data-wait");
    };
  }, []);

  return (
    <Tag ref={ref} className={className} {...props}>
      {children}
    </Tag>
  );
}
