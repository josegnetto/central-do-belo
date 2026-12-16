"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteTransfer, setTransferStatus } from "@/app/admin/mercado/actions";
import { STATUS_LABEL, type TransferStatus } from "@/lib/mercado/shared";
import { cn } from "@/lib/cn";

const TONE: Record<TransferStatus, string> = {
  negociando: "border-amber-400/70 text-amber-300",
  confirmado: "border-emerald-500/70 text-emerald-300",
  encerrado: "border-line text-muted",
};

/** Status trocado direto na lista, sem abrir o formulário; e o botão de apagar. */
export function TransferRowActions({
  id,
  name,
  status,
  disabled,
}: {
  id: string;
  name: string;
  status: TransferStatus;
  disabled?: boolean;
}) {
  const [current, setCurrent] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function change(next: TransferStatus) {
    const previous = current;
    setCurrent(next);
    setError(null);
    startTransition(async () => {
      const result = await setTransferStatus(id, next);
      if (!result.ok) {
        setCurrent(previous);
        setError(result.error);
      }
    });
  }

  function remove() {
    if (!window.confirm(`Apagar a movimentação de ${name}? Essa ação não pode ser desfeita.`)) return;
    startTransition(async () => {
      const result = await deleteTransfer(id);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        <select
          aria-label={`Status de ${name}`}
          value={current}
          disabled={disabled || pending}
          onChange={(e) => change(e.target.value as TransferStatus)}
          className={cn(
            "rounded-sm border bg-paper px-2 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-accent-soft disabled:opacity-60",
            TONE[current],
          )}
        >
          {(Object.keys(STATUS_LABEL) as TransferStatus[]).map((value) => (
            <option key={value} value={value}>
              {STATUS_LABEL[value]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={remove}
          disabled={disabled || pending}
          aria-label={`Apagar a movimentação de ${name}`}
          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-soft hover:bg-accent hover:text-paper disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {error ? <p className="max-w-56 text-right text-xs text-accent">{error}</p> : null}
    </div>
  );
}
