"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/icons/BrandIcons";
import { cn } from "@/lib/cn";

interface Shared {
  url: string;
  title: string;
}

const TOOL =
  "flex h-11 w-11 shrink-0 items-center justify-center border border-line text-ink-soft transition-colors duration-300 hover:border-accent hover:text-accent active:bg-paper-muted disabled:pointer-events-none disabled:opacity-40";

const whatsAppUrl = ({ url, title }: Shared) =>
  `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} ${url}`)}`;

function useCopy(url: string) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // navegador sem suporte à Clipboard API
    }
  }
  return { copied, copy };
}

/** Quanto a letra da matéria cresce além do normal (ver `data-letra` em app/globals.css). */
const MAX_SIZE = 2;
const SIZE_KEY = "cdb:letra";
// No servidor não há o que ler; useLayoutEffect ali só gera aviso.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

function TextSize({ vertical }: { vertical: boolean }) {
  const [size, setSize] = useState(0);

  useBeforePaint(() => {
    let saved = 0;
    try {
      saved = Math.min(MAX_SIZE, Math.max(0, Number(localStorage.getItem(SIZE_KEY)) || 0));
    } catch {
      // armazenamento bloqueado: letra normal
    }
    if (saved) change(saved);
  }, []);

  function change(next: number) {
    setSize(next);
    document.documentElement.dataset.letra = String(next);
    try {
      localStorage.setItem(SIZE_KEY, String(next));
    } catch {
      // vale só para esta visita
    }
  }

  return (
    <div role="group" aria-label="Tamanho da letra" className={cn("flex gap-2", vertical && "flex-col-reverse")}>
      <button
        type="button"
        aria-label="Diminuir a letra"
        disabled={size === 0}
        onClick={() => change(size - 1)}
        className={cn(TOOL, "font-display text-sm font-bold")}
      >
        A−
      </button>
      <button
        type="button"
        aria-label="Aumentar a letra"
        disabled={size === MAX_SIZE}
        onClick={() => change(size + 1)}
        className={cn(TOOL, "font-display text-base font-bold")}
      >
        A+
      </button>
    </div>
  );
}

/**
 * Compartilhar e tamanho da letra. No computador fica de pé, ao lado do texto, e
 * acompanha a leitura; no celular é uma linha embaixo da assinatura.
 */
export function ArticleTools({ url, title, vertical = false, className }: Shared & { vertical?: boolean; className?: string }) {
  const { copied, copy } = useCopy(url);
  const links = [
    { label: "WhatsApp", icon: WhatsAppIcon, href: whatsAppUrl({ url, title }) },
    {
      label: "X",
      icon: XIcon,
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    },
    {
      label: "Facebook",
      icon: FacebookIcon,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ];

  return (
    <div className={cn("flex gap-2", vertical ? "flex-col gap-5" : "flex-wrap justify-between", className)}>
      <div role="group" aria-label="Compartilhar" className={cn("flex gap-2", vertical && "flex-col")}>
        {links.map(({ label, icon: Icon, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Compartilhar no ${label}`}
            className={TOOL}
          >
            <Icon className="h-[1.1rem] w-[1.1rem]" />
          </a>
        ))}
        <button type="button" onClick={copy} aria-label="Copiar link" className={cn(TOOL, copied && "border-accent text-accent")}>
          {copied ? <Check aria-hidden className="spot-in h-5 w-5" /> : <Link2 aria-hidden className="h-5 w-5" />}
        </button>
        <span role="status" className="sr-only">
          {copied ? "Link copiado" : ""}
        </span>
      </div>
      <TextSize vertical={vertical} />
    </div>
  );
}

/** Fim da matéria: a hora em que quem gostou manda para alguém. */
export function ShareInvite({ url, title }: Shared) {
  const { copied, copy } = useCopy(url);
  return (
    <section
      aria-label="Compartilhar a matéria"
      className="stripes mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border border-line p-5"
    >
      <p className="font-display text-lg font-bold leading-tight text-ink">Mande para outro torcedor do Belo</p>
      <div className="flex flex-wrap gap-2 max-sm:w-full">
        <a
          href={whatsAppUrl({ url, title })}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-solid max-sm:flex-1"
        >
          <WhatsAppIcon className="h-4 w-4" />
          WhatsApp
        </a>
        <button type="button" onClick={copy} className="btn btn-line max-sm:flex-1">
          {copied ? <Check aria-hidden className="spot-in h-4 w-4" /> : <Link2 aria-hidden className="h-4 w-4" />}
          <span role="status">{copied ? "Link copiado" : "Copiar link"}</span>
        </button>
      </div>
    </section>
  );
}
