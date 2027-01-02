"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deletePoll } from "@/app/admin/arquibancada/actions";

/** Apaga uma pergunta com os votos, com a confirmação no próprio lugar. */
export function DeletePoll({ id, question }: { id: number; question: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} aria-label={`Apagar ${question}`} className="flex h-11 w-11 cursor-pointer items-center justify-center text-muted hover:text-accent">
        <Trash2 aria-hidden className="h-4 w-4" />
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-x-1 text-sm">
      <span role={error ? "alert" : undefined} className="text-ink-soft">{error ?? "Apagar a pergunta e todos os votos?"}</span>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await deletePoll(id).catch(() => ({ ok: false as const, error: "Sem internet. Tente de novo." }));
            if (!result.ok) setError(result.error);
          })
        }
        className="min-h-11 cursor-pointer px-3 font-bold text-accent disabled:opacity-50"
      >
        {pending ? "Apagando…" : "Apagar"}
      </button>
      <button type="button" onClick={() => setAsking(false)} className="min-h-11 cursor-pointer px-2 font-semibold text-ink">
        Não
      </button>
    </span>
  );
}
