"use client";

import Image from "next/image";
import Link from "@/components/ui/SiteLink";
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
  author: string;
  imageSrc: string | null;
  imagePosition: string;
}

/** Quanto tempo cada manchete fica no ar antes de passar para a próxima. */
const SLIDE_MS = 7000;

/**
 * Como a foto entra na manchete, do tablet para cima.
 *
 * "cover": ocupa o fundo inteiro, como sempre foi. Só serve para foto
 * horizontal e grande; esticar uma foto pequena até a largura da tela é o que
 * deixava as manchetes borradas (muitas capas chegam do Instagram ou do
 * WhatsApp com 600 a 1000 px de largura, ou em pé).
 *
 * "framed": o fundo vira a própria foto desfocada e escurecida (o desfoque
 * esconde a falta de resolução) e a foto aparece inteira e nítida à direita,
 * nunca maior que o tamanho original dela.
 */
type PhotoFit = { fit: "cover" | "framed"; width: number; height: number };

/** Acima disso (foto exibida 15% maior que o tamanho real) já perde nitidez. */
const MAX_UPSCALE = 1.15;

/**
 * Corpo do título pelo tamanho do texto. Em caixa-alta e peso máximo, uma
 * manchete longa no tamanho de uma curta passaria de dez linhas no celular;
 * aqui ela diminui em vez de ser cortada — título de notícia nunca é truncado.
 */
function titleSize(title: string, framed = false): string {
  // Com a foto ao lado, a coluna do texto é mais estreita: um degrau menor,
  // senão a manchete ganha linhas demais e estica o carrossel inteiro.
  if (framed) {
    if (title.length <= 55) return "text-[2.5rem] sm:text-5xl lg:text-6xl";
    if (title.length <= 90) return "text-[2rem] sm:text-4xl lg:text-5xl";
    return "text-[1.7rem] sm:text-3xl lg:text-[2.6rem]";
  }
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
  const sectionRef = useRef<HTMLElement>(null);
  const [fits, setFits] = useState<Record<number, PhotoFit>>({});

  // Decide o modo da foto assim que ela carrega, pelo tamanho real dela. No
  // celular a foto sempre cobre o fundo (a tela é pequena e o texto ocupa a
  // largura toda), então a decisão só vale do tablet para cima.
  const measure = useCallback((index: number, img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth) return;
    setFits((current) => {
      if (current[index]) return current;
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const box = sectionRef.current?.getBoundingClientRect();
      const upscale = box ? Math.max(box.width / width, box.height / height) : 1;
      const framed = wide && (height > width || upscale > MAX_UPSCALE);
      return {
        ...current,
        [index]: { fit: framed ? "framed" : "cover", width, height },
      };
    });
  }, []);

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
      ref={sectionRef}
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
        touchStart.current = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
        };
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
          é a do slide mais alto, então nada pula quando a manchete troca. Cada
          slide é uma coluna flex e o conteúdo estica até o pé dele: nos slides
          mais baixos o texto continua colado embaixo, e a folga fica em cima,
          sem buraco entre a manchete e a borda inferior. */}
      <div className="grid">
        {slides.map((slide, index) => {
          const isActive = index === active;
          const Heading = index === 0 ? "h1" : "h2";
          const fit = fits[index];
          const framed = fit?.fit === "framed";
          return (
            <article
              key={slide.id}
              data-active={isActive}
              aria-roledescription="slide"
              aria-label={`${index + 1} de ${total}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className={cn(
                "group grain relative flex flex-col [grid-area:1/1] transition-opacity duration-700 ease-out",
                isActive ? "z-[1] opacity-100" : "z-0 opacity-0",
              )}
            >
              {/* As três camadas usam a mesma foto com o mesmo srcset: o
                  navegador baixa uma vez só. Do tablet para cima, a foto em
                  tela cheia só aparece depois de medida, para não piscar
                  borrada antes de virar moldura. */}
              {slide.imageSrc && loaded.has(index) ? (
                <div className="absolute inset-0 overflow-hidden">
                  <Image
                    ref={(img) => measure(index, img)}
                    onLoad={(event) => measure(index, event.currentTarget)}
                    src={slide.imageSrc}
                    alt=""
                    fill
                    sizes="100vw"
                    priority={index === 0}
                    loading={index === 0 ? undefined : "eager"}
                    className={cn(
                      "hero-zoom object-cover saturate-[1.05] transition-opacity duration-500",
                      (!fit || framed) && "md:opacity-0",
                    )}
                    style={{ objectPosition: slide.imagePosition }}
                  />
                  {framed ? (
                    <Image
                      src={slide.imageSrc}
                      alt=""
                      aria-hidden
                      fill
                      sizes="100vw"
                      className="hidden scale-110 object-cover blur-2xl brightness-[0.55] saturate-[1.3] md:block"
                    />
                  ) : null}
                </div>
              ) : null}

              {/* Escuro só onde fica o texto (embaixo e à esquerda). O brilho
                  vermelho que saía do canto inferior esquerdo foi retirado a
                  pedido do cliente. */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/5" aria-hidden />
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/15 to-transparent"
                aria-hidden
              />

              {/* Com foto emoldurada, texto e foto dividem a mesma linha, centrados
                  um no outro e presos ao pé da manchete; a folga de baixo é a das
                  setas, para a foto não ficar por cima delas. */}
              <div
                className={cn(
                  "relative z-[2] mx-auto flex min-h-[520px] w-full max-w-6xl flex-1 flex-col justify-end px-4 pb-10 pt-20 md:min-h-[560px] md:px-6 md:pb-14 lg:min-h-[580px]",
                  framed && "md:pb-24",
                )}
              >
                <div className={cn(framed && "md:flex md:items-center md:gap-12")}>
                  <div className={cn("relative max-w-4xl pl-5 md:pl-8", framed && "md:min-w-0 md:flex-1")}>
                    <span aria-hidden className="hero-rule absolute inset-y-0 left-0 w-0.5 origin-top bg-accent" />

                    {/* Chapéu da editoria, como nos portais: selo sólido, texto
                      normal. Fica acima do link que cobre o slide. */}
                    <Link
                      href={slide.categoryHref}
                      className="hero-rise relative z-10 inline-block bg-accent-deep px-3 py-1.5 font-display text-sm font-bold text-white transition-colors hover:bg-accent"
                    >
                      {slide.categoryLabel}
                    </Link>

                    <Heading className={cn("display-title mt-4 text-ink", titleSize(slide.title, framed))}>
                      {/* O ::before estende o link pelo slide: foto e texto são
                        um alvo de toque só. */}
                      <Link
                        href={slide.href}
                        className="before:absolute before:inset-0 before:z-[5] before:content-['']"
                      >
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
                        className="kicker inline-flex items-center gap-2 bg-accent-deep px-6 py-3.5 text-white shadow-[0_10px_30px_-8px_var(--color-accent-soft)] transition-colors duration-300 group-hover:bg-accent"
                      >
                        Ler matéria
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                      <p className="text-sm text-ink-soft">
                        Por <span className="font-semibold text-ink">{slide.author}</span>
                        {" · "}
                        <time dateTime={slide.publishedAt}>{slide.relativeTime}</time>
                        {" · "}
                        {slide.readingMinutes} min de leitura
                      </p>
                    </div>
                  </div>

                  {framed && slide.imageSrc ? (
                    <Image
                      src={slide.imageSrc}
                      alt=""
                      aria-hidden
                      width={fit.width}
                      height={fit.height}
                      sizes="100vw"
                      className="hero-frame hidden h-auto w-auto shrink-0 object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 md:block"
                      style={{
                        // Pode crescer no máximo 10% além do tamanho real.
                        maxWidth: `min(42%, ${Math.round(fit.width * 1.1)}px)`,
                        maxHeight: `min(26rem, ${Math.round(fit.height * 1.1)}px)`,
                      }}
                    />
                  ) : null}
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
            <div className="mx-auto flex max-w-6xl items-center justify-end gap-3 px-6 pb-10">
              <span className="font-display text-sm font-bold tabular-nums text-ink-soft">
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
