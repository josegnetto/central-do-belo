"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** O relatório da conferência em texto puro, com um botão que copia tudo. */
export function CopyReport({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Sem permissão para copiar: o texto continua ali, dá para selecionar.
    }
  }

  return (
    <div>
      <textarea
        readOnly
        value={text}
        rows={12}
        aria-label="Relatório da conferência"
        onFocus={(event) => event.currentTarget.select()}
        className="w-full resize-y border border-line bg-paper p-3 font-mono text-xs leading-relaxed text-ink-soft"
      />
      <button
        type="button"
        onClick={copy}
        className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-sm bg-accent px-4 py-2.5 text-sm font-medium text-paper hover:bg-accent-dark"
      >
        {copied ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
        <span aria-live="polite">{copied ? "Copiado" : "Copiar relatório"}</span>
      </button>
    </div>
  );
}
