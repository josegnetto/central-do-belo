"use client";

import Link from "@/components/ui/SiteLink";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowRight, X } from "lucide-react";
import { useCookieConsent } from "@/components/public/CookieBanner";
import { condensed } from "@/components/football/live/fonts";
import { SPLASH_MS } from "@/components/public/Splash";
import type { LineupAnnouncement as Announcement } from "@/lib/football/official";
import { cn } from "@/lib/cn";

/** Guarda o id do jogo cujo aviso a pessoa já fechou (ou abriu): não volta a aparecer. */
const SEEN_KEY = "cdb:escalacao-vista";
const SEEN_EVENT = "cdb:escalacao-vista-change";
const SHOW_AFTER_MS = 1200;

function subscribe(callback: () => void) {
  window.addEventListener(SEEN_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SEEN_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readSeen(): string | null {
  try {
    return window.localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

function markSeen(fixtureId: number) {
  try {
    window.localStorage.setItem(SEEN_KEY, String(fixtureId));
  } catch {
    // sem armazenamento (modo privado): o aviso some agora e volta na próxima visita
  }
  window.dispatchEvent(new Event(SEEN_EVENT));
}

/** "a, b, c e d" */
function joinNames(names: string[]): string {
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} e ${names.at(-1)}`;
}

/**
 * Aviso "Saiu a escalação" da página inicial: um cartão no canto da tela, que
 * não cobre a página nem trava a rolagem, com o time do técnico e o atalho para
 * a página do jogo. Aparece uma vez por jogo e só depois do aviso de cookies,
 * para os dois não se empilharem.
 */
export function LineupAnnouncement({ fixtureId, matchup, when, formation, lines, crowdHits }: Announcement) {
  const consent = useCookieConsent();
  const seen = useSyncExternalStore(subscribe, readSeen, () => null);
  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    // Com a abertura animada na tela, espera ela terminar antes de contar.
    const splash = document.documentElement.classList.contains("cdb-splash");
    const timer = setTimeout(() => setReady(true), SHOW_AFTER_MS + (splash ? SPLASH_MS : 0));
    return () => clearTimeout(timer);
  }, []);

  if (!ready || !consent || closed || seen === String(fixtureId)) return null;

  const href = `/jogo/${fixtureId}#escalacoes`;
  const close = () => {
    setClosed(true);
    markSeen(fixtureId);
  };

  return (
    <aside
      aria-labelledby="aviso-escalacao-titulo"
      className={cn(
        condensed.variable,
        "lineup-pop fixed inset-x-3 bottom-3 z-50 overflow-hidden border border-line bg-[#0e0e0e]/95 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] backdrop-blur sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[23rem]",
      )}
    >
      <div aria-hidden className="h-1 bg-accent" />
      <div className="px-4 pb-4 pt-3 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-2 font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent">
            <span aria-hidden className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Saiu a escalação
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar aviso da escalação"
            className="-m-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-ink"
          >
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>

        <h2 id="aviso-escalacao-titulo" className="mt-1 font-condensed text-[1.7rem] uppercase leading-none text-ink sm:text-[1.9rem]">
          {matchup}
        </h2>
        <p className="mt-1 text-xs text-muted">
          {when} · {formation}
        </p>

        {/* No celular, como nos jornais: uma frase com o time inteiro. */}
        <p className="mt-2 text-[0.78rem] leading-snug text-ink-soft sm:hidden">
          {lines.map((group) => joinNames(group.names)).join("; ")}.
        </p>
        <dl className="mt-4 hidden grid-cols-[2.25rem_1fr] gap-x-2 gap-y-1.5 text-[0.82rem] leading-snug sm:grid">
          {lines.map((group) => (
            <div key={group.line} className="contents">
              <dt className="pt-px font-display text-[0.65rem] font-bold uppercase tracking-[0.12em] text-muted">
                {group.label}
              </dt>
              <dd className="text-ink-soft">{joinNames(group.names)}</dd>
            </div>
          ))}
        </dl>

        {crowdHits !== null ? (
          <p className="mt-3 flex items-baseline gap-2 border-t border-line pt-2.5 text-xs text-muted sm:mt-4 sm:pt-3">
            <span className="font-condensed text-2xl leading-none text-accent tabular-nums">{crowdHits}/11</span>
            batem com a escalação da torcida
          </p>
        ) : null}

        <Link
          href={href}
          onClick={() => markSeen(fixtureId)}
          className="group mt-3 flex items-center justify-center gap-2 bg-accent-deep px-4 py-2.5 sm:mt-4 font-display text-sm font-bold text-white transition-colors hover:bg-accent"
        >
          Ver escalação no campo
          <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </aside>
  );
}
