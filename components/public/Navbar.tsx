"use client";

import Link from "@/components/ui/SiteLink";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Landmark, Menu, Shirt, X } from "lucide-react";
import { CATEGORIES, CLUB_LINKS, INSTITUTIONAL_LINKS, MATCH_LINKS } from "@/lib/constants";
import { ClubMenu } from "@/components/public/ClubMenu";
import { SearchBox } from "@/components/public/SearchBox";
import { Logo } from "@/components/ui/Logo";
import { StarMark } from "@/components/ui/StarMark";
import { LiveNavLink, useMatchIsLive } from "@/components/football/live/LiveNavLink";
import type { LiveTarget } from "@/components/football/live/types";
import { cn } from "@/lib/cn";

/** A página aberta é esta do menu, ou está dentro dela (uma matéria dentro da editoria)? */
function isCurrent(pathname: string, href: string): boolean {
  // A página de um jogo faz parte do calendário.
  const path = pathname.startsWith("/jogo/") ? "/calendario" : pathname;
  return path === href || path.startsWith(`${href}/`);
}

const DESKTOP_LINK =
  "nav-underline shrink-0 whitespace-nowrap py-1 font-display text-[0.95rem] font-semibold text-ink-soft transition-colors duration-300 hover:text-ink aria-[current=page]:text-ink";

export function Navbar({ live }: { live?: LiveTarget | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) => (isCurrent(pathname, href) ? ("page" as const) : undefined);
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

        <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
          {/* Raio-X e Análise ficam dentro de Notícias, que abre com os botões das três. */}
          <Link
            href={`/${CATEGORIES[0].slug}`}
            aria-current={CATEGORIES.some((category) => current(`/${category.slug}`)) ? "page" : undefined}
            className={DESKTOP_LINK}
          >
            {CATEGORIES[0].label}
          </Link>
          {/* "● AO VIVO" só aparece com jogo rolando (do notebook para cima). */}
          {live ? <LiveNavLink fixture={live} variant="desktop" /> : null}
          {matchLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current(item.href)}
              // Entre 1024 e 1280 não cabem todos: estes dois ficam para a gaveta e o rodapé.
              className={cn(DESKTOP_LINK, (item.href === "/estatisticas" || item.href === "/mercado") && "hidden xl:inline")}
            >
              {item.label}
            </Link>
          ))}
          <ClubMenu key={pathname} current={CLUB_LINKS.some((item) => current(item.href))} className={DESKTOP_LINK} />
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

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
            <SearchBox />

            {/* O convite principal do site vem primeiro, no alcance do polegar. */}
            <Link
              href="/escalacao"
              onClick={() => setOpen(false)}
              aria-current={current("/escalacao")}
              className="stripes group mt-4 flex items-center gap-3 border border-line px-4 py-3.5 transition-colors active:border-accent"
            >
              <Shirt aria-hidden className="h-6 w-6 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-black text-ink">Monte sua escalação</span>
                <span className="block text-xs text-ink-soft">Para o próximo jogo do Belo</span>
              </span>
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-ink-soft" />
            </Link>

            <Link
              href="/historia"
              onClick={() => setOpen(false)}
              aria-current={current("/historia")}
              className="mt-2 flex items-center gap-3 bg-accent-deep px-4 py-3.5 text-white transition-colors active:bg-accent"
            >
              <Landmark aria-hidden className="h-6 w-6 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-black">História do Belo</span>
                <span className="block text-xs">De 1931 até hoje, para girar e mexer</span>
              </span>
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
            </Link>

            <nav aria-label="Editorias" className="mt-5 flex flex-col">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.value}
                  href={`/${category.slug}`}
                  onClick={() => setOpen(false)}
                  aria-current={current(`/${category.slug}`)}
                  className="drawer-link py-2.5 font-display text-xl font-black text-ink"
                >
                  {category.label}
                </Link>
              ))}
            </nav>

            <div className="mt-5 border-t border-line pt-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-soft">
                <StarMark className="h-3 w-3" />
                Belo em campo
              </h2>
              <nav aria-label="Belo em campo" className="mt-2 flex flex-col">
                {live ? <LiveNavLink fixture={live} variant="mobile" onNavigate={() => setOpen(false)} /> : null}
                {MATCH_LINKS.filter((item) => item.href !== "/escalacao").map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={current(item.href)}
                    className="drawer-link py-2.5"
                  >
                    <span className="block font-display text-base font-bold text-ink">{item.label}</span>
                    <span className="block text-xs text-muted">{item.description}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-soft">
                <StarMark className="h-3 w-3" />
                O Belo
              </h2>
              <nav aria-label="O Belo" className="mt-2 flex flex-col">
                {CLUB_LINKS.filter((item) => item.href !== "/historia").map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={current(item.href)}
                    className="drawer-link py-2.5"
                  >
                    <span className="block font-display text-base font-bold text-ink">{item.label}</span>
                    <span className="block text-xs text-muted">{item.description}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-soft">
                <StarMark className="h-3 w-3" />
                Institucional
              </h2>
              <nav aria-label="Institucional" className="mt-2 grid grid-cols-2 gap-x-3">
                {INSTITUTIONAL_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={current(item.href)}
                    className="drawer-link py-2.5 text-sm text-muted"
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
