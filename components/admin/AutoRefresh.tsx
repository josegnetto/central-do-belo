"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

const EVERY = 60_000;

/** Recarrega os números a cada minuto, só com a aba à vista, sem piscar a página. */
export function AutoRefresh({ updatedAt }: { updatedAt: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") start(() => router.refresh());
    };
    const timer = setInterval(refresh, EVERY);
    // Quem volta para a aba vê o número do momento, sem esperar o minuto.
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <span aria-hidden className="h-2 w-2 rounded-full bg-accent motion-safe:animate-pulse" />
      {pending ? "Atualizando…" : `Atualizado às ${updatedAt}. Atualiza sozinho a cada minuto.`}
    </p>
  );
}
