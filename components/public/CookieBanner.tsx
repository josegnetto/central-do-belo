"use client";

import { useSyncExternalStore } from "react";
import Link from "@/components/ui/SiteLink";

const STORAGE_KEY = "cookie-consent";
const CHANGE_EVENT = "cookie-consent-change";

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "accepted";
  } catch {
    return true;
  }
}

// Durante o SSR consideramos aceito para o banner não piscar; ele aparece após a hidratação.
function getServerSnapshot(): boolean {
  return true;
}

/** O aviso de cookies já foi aceito? (no servidor, "não": quem usa espera o navegador) */
export function useCookieConsent(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function CookieBanner() {
  const accepted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (accepted) return null;

  function handleAccept() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "accepted");
    } catch {
      // armazenamento indisponível (modo privado); o banner voltará na próxima visita
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <div
      role="dialog"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper md:bg-paper/95 md:backdrop-blur md:supports-[backdrop-filter]:bg-paper/85"
    >
      {/* No celular o aviso cobria 165px (um quinto da tela) com o texto em
          quatro linhas e o botão embaixo. Agora é uma faixa só, com texto
          curto e o botão ao lado; do tablet para cima, o texto completo. */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:gap-4 md:px-6 md:py-4">
        <p className="text-xs leading-snug text-ink-soft md:text-sm">
          <span className="md:hidden">Usamos cookies para audiência e anúncios. </span>
          <span className="hidden md:inline">
            Usamos cookies para melhorar sua experiência, medir audiência e exibir anúncios. Ao
            continuar navegando, você concorda com a nossa{" "}
          </span>
          <Link
            href="/politica-de-privacidade"
            className="-my-3 inline-block py-3 font-semibold text-accent hover:text-accent-dark md:my-0 md:inline md:py-0"
          >
            <span className="md:hidden">Saiba mais</span>
            <span className="hidden md:inline">Política de Privacidade</span>
          </Link>
          <span className="hidden md:inline">.</span>
        </p>
        <button
          type="button"
          onClick={handleAccept}
          className="min-h-11 shrink-0 cursor-pointer rounded-sm bg-accent px-5 text-sm font-semibold text-paper transition-colors hover:bg-accent-dark md:min-h-0 md:py-2.5"
        >
          Entendi
        </button>
      </div>
    </div>
  );
}
