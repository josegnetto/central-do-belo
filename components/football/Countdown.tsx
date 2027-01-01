"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

const SECOND_MS = 1000;
const DAY_MS = 86_400_000;

function subscribe(callback: () => void) {
  const id = setInterval(callback, SECOND_MS);
  return () => clearInterval(id);
}

// Arredondado ao segundo: o React exige o mesmo valor enquanto nada mudou.
const getSnapshot = () => Math.floor(Date.now() / SECOND_MS) * SECOND_MS;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Relógio para o apito inicial: dias, horas, minutos e segundos. Só existe no
 * navegador, porque a página sai pronta e dividida entre os visitantes; até ele
 * chegar, os lugares dos números já estão reservados e nada pula na tela.
 */
export function Countdown({ kickoff, className }: { kickoff: string; className?: string }) {
  const now = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const left = now === null ? null : Date.parse(kickoff) - now;
  if (left !== null && left <= 0) return null;

  const parts = [
    { unit: "dias", one: "dia", value: left === null ? null : Math.floor(left / DAY_MS) },
    { unit: "horas", one: "hora", value: left === null ? null : Math.floor(left / 3_600_000) % 24 },
    { unit: "min", one: "min", value: left === null ? null : Math.floor(left / 60_000) % 60 },
    { unit: "seg", one: "seg", value: left === null ? null : Math.floor(left / SECOND_MS) % 60 },
  ];
  // Faltando menos de um dia, a casa dos dias sai e as outras crescem.
  const shown = parts[0].value === 0 ? parts.slice(1) : parts;

  return (
    <div className={cn("inline-flex", className)}>
      <span className="sr-only">Contagem para o início do jogo</span>
      <div aria-hidden className="flex divide-x divide-line border border-line bg-paper">
        {shown.map(({ unit, one, value }) => (
          <span key={unit} className="flex min-w-[3.6rem] flex-col items-center px-2.5 py-2">
            {/* A chave troca a cada mudança: o número novo desce para o lugar. */}
            <span className="overflow-hidden">
              <span
                key={value ?? "vazio"}
                className={cn("tick display-title block text-2xl leading-none text-ink tabular-nums", value === null && "opacity-0")}
              >
                {pad(value ?? 0)}
              </span>
            </span>
            <span className="mt-1 text-[0.7rem] leading-none text-muted">{value === 1 ? one : unit}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
