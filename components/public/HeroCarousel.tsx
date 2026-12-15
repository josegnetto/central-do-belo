"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Tudo que o slide mostra, já resolvido no servidor. O horário relativo vem
 * pronto de lá de propósito: calculado aqui, ele poderia sair diferente do
 * HTML do servidor ("há 59 min" contra "há 1 h") e quebrar a hidratação.
 */
export interface HeroSlide {
  id: string;
  href: string;
  title: string;
  excerpt: string | null;
  categoryLabel: string;
  categoryHref: string;
  publishedAt: string;
  relativeTime: string;
  readingMinutes: number;
  imageSrc: string | null;
  imagePosition: string;
}

/** Quanto tempo cada manchete fica no ar antes de passar para a próxima. */
const SLIDE_MS = 7000;

/**
 * Corpo do título pelo tamanho do texto. Em caixa-alta e peso máximo, uma
 * manchete longa no tamanho de uma curta passaria de dez linhas no celular;
 * aqui ela diminui em vez de ser cortada — título de notícia nunca é truncado.
 */
function titleSize(title: string): string {
  if (title.length <= 55) return "text-[2.5rem] sm:text-6xl lg:text-7xl";
  if (title.length <= 90) return "text-[2rem] sm:text-5xl lg:text-6xl";
  return "text-[1.7rem] sm:text-4xl lg:text-[3.25rem]";
}

/**
 * Título que entra palavra por palavra, cada uma subindo de dentro de uma
 * máscara. A folga vertical da máscara é para os acentos das maiúsculas (Ã,
 * Ç) não serem cortados; a margem negativa devolve o espaço, sem mexer na
 * entrelinha.
 */
function AnimatedTitle({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <span key={index}>
          <span className="-mb-[0.12em] -mt-[0.16em] inline-block overflow-hidden pb-[0.12em] pt-[0.16em] align-top">
            <span className="hero-word inline-block" style={{ animationDelay: `${120 + index * 35}ms` }}>
              {word}
            </span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

/**
 * As principais manchetes se revezando no topo da home, com barrinhas de
 * progresso no estilo dos stories. A troca é guiada pela própria barrinha: o
 * slide avança quando a animação dela termina, então pausar a barra (mouse
 * em cima, toque, foco pelo teclado, aba em segundo plano) pausa a troca.
 *
 * Quem pediu ao sistema menos movimento não tem revezamento automático: o CSS
 * desliga a animação da barra, ela nunca termina, e só as setas e o arrastar
 * trocam de manchete.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Muda a cada troca para remontar a barra atual e reiniciar a animação dela,
  // inclusive quando o leitor volta para o mesmo slide.
  const [cycle, setCycle] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const total = slides.length;
  const multiple = total > 1;
  const paused = hovered || focused || touching || hidden;

  // Fotos já pedidas ao servidor. Começa pela manchete na tela e pela próxima;
  // cada troca acrescenta a seguinte. Assim o celular não baixa as quatro
  // fotos de uma vez para mostrar uma — e quando a troca chega, a foto nova
  // já está pronta, sem piscar.
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0, 1]));

  const goTo = useCallback(
    (index: number) => {
      const target = ((index % total) + total) % total;
      setActive(target);
      setCycle((value) => value + 1);
      setLoaded((current) => {
        const following = (target + 1) % total;
        if (current.has(target) && current.has(following)) return current;
        return new Set([...current, target, following]);
      });
    },
    [total],
  );
  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const previous = useCallback(() => goTo(active - 1), [active, goTo]);

  useEffect(() => {
    const update = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  function handleTouchEnd(event: React.TouchEvent) {
    setTouching(false);
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || !multiple) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Só conta como arrasto lateral se o gesto for mais horizontal que
    // vertical; senão é o leitor rolando a página.
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else previous();
    }
  }

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Manchetes"
      className="relative isolate overflow-hidden border-b border-line bg-black"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onTouchStart={(event) => {
        setTouching(true);
        touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        setTouching(false);
        touchStart.current = null;
      }}
      onKeyDown={(event) => {
        if (!multiple) return;
        if (event.key === "ArrowRight") next();
        if (event.key === "ArrowLeft") previous();
      }}
    >
      {/* Todos os slides ocupam a mesma célula da grade: a altura do carrossel
          é a do slide mais alto, então nada pula quando a manchete troca. */}
      <div className="grid">
        {slides.map((slide, index) => {
          const isActive = index === active;
          const Heading = index === 0 ? "h1" : "h2";
          return (
            <article
              key={slide.id}
              data-active={isActive}
              aria-roledescription="slide"
              aria-label={`${index + 1} de ${total}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className={cn(
                "group grain relative [grid-area:1/1] transition-opacity duration-700 ease-out",
                isActive ? "z-[1] opacity-100" : "z-0 opacity-0",
              )}
            >
              {slide.imageSrc && loaded.has(index) ? (
                <div className="absolute inset-0 overflow-hidden">
                  <Image
                    src={slide.imageSrc}
                    alt=""
                    fill
                    sizes="100vw"
                    priority={index === 0}
                    loading={index === 0 ? undefined : "eager"}
                    className="hero-zoom object-cover saturate-[1.05]"
                    style={{ objectPosition: slide.imagePosition }}
                  />
                </div>
              ) : null}

              {/* Escuro só onde fica o texto (embaixo e à esquerda), e um brilho
                  vermelho saindo do canto da manchete. */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/5" aria-hidden />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/15 to-transparent" aria-hidden />
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(232,53,43,0.32),transparent_55%)]"
                aria-hidden
              />

              <div className="relative z-[2] mx-auto flex min-h-[520px] max-w-6xl flex-col justify-end px-4 pb-10 pt-20 md:min-h-[560px] md:px-6 md:pb-14 lg:min-h-[580px]">
                <div className="relative max-w-4xl pl-5 md:pl-8">
                  <span aria-hidden className="hero-rule absolute inset-y-0 left-0 w-0.5 origin-top bg-accent" />

                  <p className="hero-rise eyebrow flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-soft">
                    <span>Manchete</span>
                    <span aria-hidden className="text-accent">
                      ·
                    </span>
                    <Link
                      href={slide.categoryHref}
                      className="relative z-10 -my-2 inline-block py-2 text-accent transition-colors hover:text-accent-dark md:my-0 md:py-0"
                    >
                      {slide.categoryLabel}
                    </Link>
                    <span aria-hidden className="text-accent">
                      ·
                    </span>
                    <time dateTime={slide.publishedAt}>{slide.relativeTime}</time>
                  </p>

                  <Heading className={cn("display-title mt-4 text-ink", titleSize(slide.title))}>
                    {/* O ::before estende o link pelo slide: foto e texto são
                        um alvo de toque só. */}
                    <Link href={slide.href} className="before:absolute before:inset-0 before:z-[5] before:content-['']">
                      <AnimatedTitle text={slide.title} />
                    </Link>
                  </Heading>

                  {slide.excerpt ? (
                    <p
                      className="hero-rise mt-5 hidden max-w-2xl text-base leading-relaxed text-ink-soft sm:block md:text-lg"
                      style={{ animationDelay: "450ms" }}
                    >
                      {slide.excerpt}
                    </p>
                  ) : null}

                  <div
                    className="hero-rise mt-7 flex flex-wrap items-center gap-x-5 gap-y-3"
                    style={{ animationDelay: "550ms" }}
                  >
                    <span
                      aria-hidden
                      className="eyebrow inline-flex items-center gap-2 bg-accent-deep px-6 py-3.5 text-white shadow-[0_10px_30px_-8px_var(--color-accent-soft)] transition-colors duration-300 group-hover:bg-accent"
                    >
                      Ler matéria
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                    <span className="text-xs text-ink-soft">{slide.readingMinutes} min de leitura</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {multiple ? (
        <>
          {/* Barrinhas de progresso, uma por manchete. Tocar numa delas leva
              direto àquela manchete. */}
          <div className="absolute inset-x-0 top-0 z-20">
            <div className="mx-auto flex max-w-6xl gap-1.5 px-4 pt-4 md:px-6 md:pt-6">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Ir para a manchete ${index + 1} de ${total}`}
                  aria-current={index === active ? "true" : undefined}
                  className="group/bar flex-1 cursor-pointer py-4 md:py-2"
                >
                  <span className="relative block h-[3px] overflow-hidden bg-white/25 transition-colors group-hover/bar:bg-white/40">
                    {index < active ? <span className="absolute inset-0 bg-ink" /> : null}
                    {index === active ? (
                      <span
                        key={cycle}
                        className="hero-progress absolute inset-0 origin-left bg-accent"
                        style={{
                          animationDuration: `${SLIDE_MS}ms`,
                          animationPlayState: paused ? "paused" : "running",
                        }}
                        onAnimationEnd={next}
                      />
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Setas e contador só do tablet para cima; no celular é o arrastar. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden md:block">
            <div className="mx-auto flex max-w-6xl items-center justify-end gap-3 px-6 pb-14">
              <span className="font-display text-sm font-bold tabular-nums tracking-[0.2em] text-ink-soft">
                <span className="text-ink">{String(active + 1).padStart(2, "0")}</span>
                <span className="text-muted"> / {String(total).padStart(2, "0")}</span>
              </span>
              <button
                type="button"
                onClick={previous}
                aria-label="Manchete anterior"
                className="pointer-events-auto flex h-11 w-11 items-center justify-center border border-white/25 text-ink transition-colors duration-300 hover:border-accent hover:bg-accent-deep"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Próxima manchete"
                className="pointer-events-auto flex h-11 w-11 items-center justify-center border border-white/25 text-ink transition-colors duration-300 hover:border-accent hover:bg-accent-deep"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
