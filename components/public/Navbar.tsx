"use client";

import Link from "@/components/ui/SiteLink";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { CATEGORIES, INSTITUTIONAL_LINKS, MATCH_LINKS } from "@/lib/constants";
import { SearchBox } from "@/components/public/SearchBox";
import { Logo } from "@/components/ui/Logo";
import { StarMark } from "@/components/ui/StarMark";
import { NewPill } from "@/components/ui/NewPill";
import { LiveNavLink, useMatchIsLive } from "@/components/football/live/LiveNavLink";
import type { LiveTarget } from "@/components/football/live/types";
import { cn } from "@/lib/cn";

export function Navbar({ live }: { live?: LiveTarget | null }) {
  const [open, setOpen] = useState(false);
  // Com jogo rolando, "● AO VIVO" entra no menu no lugar de "Calendário" (que
  // segue na barra vermelha logo abaixo): os dois juntos não cabiam na linha.
  const matchIsLive = useMatchIsLive(live);
  const matchLinks = matchIsLive ? MATCH_LINKS.filter((item) => item.href !== "/calendario") : MATCH_LINKS;

  // Com a gaveta aberta, a página atrás não deve rolar junto: no celular isso
  // faz o conteúdo escapar por baixo do menu enquanto se tenta rolar a lista.
  useEffect(() => {
    if (!open) return;

    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", aoTeclar);

    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [open]);

  return (
    // z-[60] para a gaveta do celular passar por cima do banner de cookies
    // (z-50), que é irmão do cabeçalho e viria depois na ordem do documento.
    <header className="shadow-soft-sm sticky top-0 z-[60] border-b border-line bg-paper/95 md:bg-paper/90 md:supports-[backdrop-filter]:bg-paper/75">
      {/* O desfoque fica numa camada só dele: no próprio cabeçalho, ele prendia a
          gaveta do menu na altura do cabeçalho, e no tablet ela abria cortada. */}
      <span aria-hidden className="absolute inset-0 -z-10 md:backdrop-blur" />
      <span aria-hidden className="scroll-progress absolute inset-x-0 top-0 h-[3px] bg-accent" />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 md:px-6">
        {/* A estrela fica em cima das letras, então o centro da imagem fica acima do
            centro das letras (~6px no tamanho do cabeçalho). Do notebook para cima,
            onde há texto do lado, sobe o logo para as letras "CDB" ficarem na
            mesma altura das letras do menu. */}
        <Logo className="lg:-translate-y-[6px]" />

        <nav className="hidden items-center gap-6 lg:flex xl:gap-7">
          {CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/${category.slug}`}
              className="nav-underline shrink-0 whitespace-nowrap py-1 font-display text-[0.95rem] font-semibold text-ink-soft transition-colors duration-300 hover:text-ink"
            >
              {category.label}
            </Link>
          ))}
          {/* Só a partir de 1280px: entre 1024 e 1280 não cabem, e a barra de
              jogo logo abaixo já tem os mesmos atalhos. */}
          <span aria-hidden className="hidden h-4 w-px bg-line xl:block" />
          {/* "● AO VIVO" só aparece com jogo rolando (do notebook para cima). */}
          {live ? <LiveNavLink fixture={live} variant="desktop" /> : null}
          {matchLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-underline hidden shrink-0 whitespace-nowrap py-1 xl:inline font-display text-[0.95rem] font-semibold text-ink-soft transition-colors duration-300 hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Só a partir de 1024px: no tablet, logo + quatro editorias em
            caixa-alta já ocupam a largura toda. */}
        <div className="hidden w-52 lg:block xl:w-56">
          <SearchBox />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            className="relative -mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-ink transition-all duration-300 hover:bg-paper-muted hover:text-accent active:scale-90"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Menu
              className={cn(
                "absolute h-6 w-6 transition-all duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                open ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
              )}
            />
            <X
              className={cn(
                "absolute h-6 w-6 transition-all duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0",
              )}
            />
          </button>
        </div>
      </div>

      {/* Fundo escurecido: fecha ao tocar fora e separa a gaveta do conteúdo. */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden
        className={cn(
          "fixed inset-0 z-40 bg-black/70 transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* A gaveta fica montada e só desliza para fora da tela: assim a saída
          também é animada, em vez de o menu sumir de um quadro para o outro.
          `inert` tira o conteúdo do alcance do teclado enquanto está fechada.

          A moldura com overflow-hidden recorta a gaveta fechada. Sem ela, a
          gaveta escondida à direita somava à largura da página e o celular
          deixava arrastar a tela para o lado. A moldura não captura toques
          (pointer-events-none); só a gaveta aberta recebe. */}
      <div className="pointer-events-none fixed inset-y-0 right-0 z-50 w-[min(20rem,85vw)] overflow-hidden lg:hidden">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          inert={!open}
          className={cn(
            "pointer-events-auto flex h-dvh w-full flex-col border-l border-line bg-paper transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <Logo href={null} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors duration-300 hover:bg-paper-muted hover:text-accent active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <SearchBox />

            <nav className="mt-5 flex flex-col gap-1">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.value}
                  href={`/${category.slug}`}
                  onClick={() => setOpen(false)}
                  className="rounded-sm px-2 py-2.5 text-sm font-medium text-ink-soft transition-all duration-300 hover:translate-x-1 hover:bg-paper-muted hover:text-accent active:translate-x-1 active:bg-paper-muted active:text-accent active:scale-[0.98]"
                >
                  {category.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 border-t border-line pt-4">
              <h2 className="flex items-center gap-2 px-2 text-sm font-bold text-ink-soft">
                <StarMark className="h-3 w-3" />
                Belo em campo
                <NewPill />
              </h2>
              <nav className="mt-2 flex flex-col gap-1">
                {live ? <LiveNavLink fixture={live} variant="mobile" onNavigate={() => setOpen(false)} /> : null}
                {MATCH_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-sm px-2 py-2.5 transition-all duration-300 hover:translate-x-1 hover:bg-paper-muted active:translate-x-1 active:bg-paper-muted active:scale-[0.98]"
                  >
                    <span className="block text-sm font-medium text-ink-soft">{item.label}</span>
                    <span className="block text-xs text-muted">{item.description}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-6 border-t border-line pt-4">
              <h2 className="flex items-center gap-2 px-2 text-sm font-bold text-ink-soft">
                <StarMark className="h-3 w-3" />
                Institucional
              </h2>
              <nav className="mt-2 flex flex-col gap-1">
                {INSTITUTIONAL_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-sm px-2 py-2 text-sm text-muted transition-all duration-300 hover:translate-x-1 hover:bg-paper-muted hover:text-accent active:translate-x-1 active:bg-paper-muted active:text-accent"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
