"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copia um texto e avisa por dois segundos que copiou. */
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // navegador sem suporte à Clipboard API
    }
  }
  return { copied, copy };
}

/** Botão "Copiar...", que vira "Copiado" quando dá certo. */
export function CopyButton({
  text,
  label,
  done,
  icon: Icon = Copy,
  className,
}: {
  text: string;
  label: string;
  done: string;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  const { copied, copy } = useCopy(text);
  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? <Check aria-hidden className="spot-in h-4 w-4" /> : <Icon aria-hidden className="h-4 w-4" />}
      <span role="status">{copied ? done : label}</span>
    </button>
  );
}
