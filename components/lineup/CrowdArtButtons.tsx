"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, Loader2 } from "lucide-react";
import { downloadBlob, renderLineupArt, withHost, type ArtOptions } from "@/components/lineup/lineup-art";

/**
 * Botões do painel para levar a escalação da torcida ao Instagram: a arte em
 * dois formatos e um texto pronto para a legenda.
 */
export function CrowdArtButtons({ art, caption }: { art: Omit<ArtOptions, "format">; caption: string }) {
  const [busy, setBusy] = useState<ArtOptions["format"] | null>(null);
  const [copied, setCopied] = useState(false);
  // O endereço do site só é conhecido no navegador; no servidor a legenda sai
  // com reticências no lugar e é completada logo depois de carregar.
  const host = useSyncExternalStore(
    () => () => {},
    () => window.location.host,
    () => null,
  );

  async function download(format: ArtOptions["format"]) {
    setBusy(format);
    try {
      const blob = await renderLineupArt({ ...art, format });
      downloadBlob(blob, `escalacao-da-torcida-${format}.png`);
    } finally {
      setBusy(null);
    }
  }

  async function copyCaption() {
    try {
      await navigator.clipboard.writeText(withHost(caption));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const button =
    "inline-flex items-center justify-center gap-2 border border-line px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-50";

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => download("feed")} disabled={busy !== null} className={button}>
          {busy === "feed" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Arte para o feed
        </button>
        <button type="button" onClick={() => download("story")} disabled={busy !== null} className={button}>
          {busy === "story" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Arte para o story
        </button>
        <button type="button" onClick={copyCaption} className={button}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Legenda copiada" : "Copiar legenda"}
        </button>
      </div>
      <h2 className="mt-8 text-sm font-semibold text-muted">Legenda sugerida</h2>
      <pre className="mt-2 whitespace-pre-wrap border border-line bg-paper p-4 font-sans text-sm text-ink-soft">
        {caption.replaceAll("{site}", host ?? "…")}
      </pre>
    </div>
  );
}
