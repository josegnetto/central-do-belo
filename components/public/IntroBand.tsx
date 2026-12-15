import Link from "next/link";
import { Crest3D } from "@/components/public/Crest3D";
import { InstagramIcon, XIcon } from "@/components/icons/BrandIcons";
import { CATEGORIES, SOCIAL_LINKS } from "@/lib/constants";

/**
 * Faixa de apresentação no topo da home: o que é o portal, atalhos para as
 * editorias e o escudo em 3D ao lado. É curta de propósito — quem chega pelo
 * Google precisa entender em segundos que site é este, mas as notícias têm de
 * começar logo abaixo.
 *
 * A faixa inteira é a área que inclina o escudo (`data-tilt-area`), e o
 * `touch-pan-y` deixa o arrastar lateral do dedo chegar ao escudo sem travar
 * a rolagem vertical da página.
 */
export function IntroBand() {
  return (
    <section
      data-tilt-area
      aria-labelledby="apresentacao"
      className="grain relative touch-pan-y overflow-hidden border-b border-line bg-paper"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_120%_at_85%_50%,rgba(232,53,43,0.16),transparent_70%)]"
      />

      <div className="relative z-[2] mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-5 gap-y-5 px-4 py-7 md:gap-x-14 md:px-6 md:py-10">
        <h2 id="apresentacao" className="display-title min-w-0 text-[1.6rem] text-ink sm:text-4xl lg:text-5xl">
          Tudo sobre o <span className="text-accent">Belo</span>, em um só lugar.
        </h2>

        <Crest3D className="h-28 w-[87px] sm:h-40 sm:w-[124px] md:row-span-3 lg:h-56 lg:w-[174px]" />

        {/* No celular a frase ocupa a largura toda, abaixo do título e do
            escudo; do tablet para cima fica na coluna do título. */}
        <p className="col-span-2 max-w-xl text-sm leading-relaxed text-ink-soft md:col-span-1 md:-mt-2 md:text-base">
          Notícias, raio-x antes de cada jogo, análise depois do apito e o scout do mercado. Cobertura
          independente, feita por quem vive o Botafogo-PB.
        </p>

        {/* Atalhos só do tablet para cima: no celular, a fileira de arrastar
            para o lado atrapalhava mais do que ajudava, e as editorias já
            estão no menu. */}
        <nav aria-label="Editorias" className="hidden flex-wrap items-center gap-2 md:flex">
          {CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/${category.slug}`}
              className="kicker shrink-0 border border-line bg-paper-muted/60 px-3.5 py-2.5 text-ink-soft transition-colors duration-300 hover:border-accent hover:bg-accent-deep hover:text-white"
            >
              {category.label}
            </Link>
          ))}
          <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-line" />
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram do Central do Belo"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-ink-soft transition-colors duration-300 hover:border-accent hover:text-accent"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
          <a
            href={SOCIAL_LINKS.x}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X (Twitter) do Central do Belo"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-ink-soft transition-colors duration-300 hover:border-accent hover:text-accent"
          >
            <XIcon className="h-4 w-4" />
          </a>
        </nav>
      </div>
    </section>
  );
}
