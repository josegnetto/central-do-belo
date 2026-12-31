import type { Metadata } from "next";
import { ArrowRight, Mail } from "lucide-react";
import { InstagramIcon } from "@/components/icons/BrandIcons";
import { PageHeader } from "@/components/public/PageHeader";
import { Shortcut } from "@/components/public/Shortcuts";
import Link from "@/components/ui/SiteLink";
import { CATEGORIES, MATCH_LINKS, SITE_NAME, SOCIAL_LINKS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "Conheça o Central do Belo: portal independente dedicado à cobertura completa do Botafogo-PB.",
  alternates: { canonical: "/sobre" },
};

const EDITORIAS: Record<string, string> = {
  noticia: "O dia a dia do clube: bastidores, elenco, diretoria e competições.",
  raio_x: "Análise antes de cada partida, com prováveis escalações, desfalques e retrospecto.",
  analise_pos_jogo: "Leitura tática e avaliação de desempenho depois que a bola para de rolar.",
};

const TITLE = "display-title text-2xl text-ink md:text-4xl";

export default function SobrePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader crumbs={[{ label: "Início", href: "/" }, { label: "Sobre" }]} label={`Sobre o ${SITE_NAME}`} />

      <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <p className="rise-in text-pretty font-display text-xl font-semibold leading-snug text-ink md:text-3xl md:leading-snug">
          O {SITE_NAME} (CDB) é um portal de notícias independente, criado por torcedores e dedicado exclusivamente à
          cobertura do Botafogo Futebol Clube da Paraíba, o Belo.
        </p>
        <section className="stripes border border-line p-5 md:p-6">
          <h2 className="font-display text-lg font-bold text-ink">Independente de verdade</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Não temos vínculo oficial com o Botafogo-PB. As opiniões publicadas aqui são de responsabilidade dos nossos
            autores e não representam o clube.
          </p>
        </section>
      </div>

      <section className="mt-14 border-t border-line pt-10 md:mt-20 md:pt-14">
        <h2 className={TITLE}>
          O que a redação publica<span className="text-accent">.</span>
        </h2>
        <ul className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3 md:gap-6">
          {CATEGORIES.map((category) => (
            <li key={category.value} className="reveal">
              <Link
                href={`/${category.slug}`}
                className="card-lift group flex h-full flex-col border border-line bg-paper-muted/50 p-5 md:p-6"
              >
                <h3 className="font-display text-xl font-bold leading-tight text-ink transition-colors duration-300 group-hover:text-accent">
                  {category.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{EDITORIAS[category.value]}</p>
                <span className="kicker mt-auto flex items-center gap-2 pt-6 text-accent">
                  Ler agora
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 md:mt-20">
        <h2 className={TITLE}>
          O Belo dentro de campo<span className="text-accent">.</span>
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft md:text-base">
          Acompanhamos cada partida, a classificação das competições que o clube disputa e quem chega e quem sai do
          elenco. Antes de cada jogo, a torcida monta a própria escalação, e a mais votada vira a escalação da torcida
          nas nossas redes.
        </p>
        <ul className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
          {MATCH_LINKS.map((link) => (
            <li key={link.href} className="reveal border-b border-line">
              <Shortcut link={link} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 grid gap-10 border-t border-line pt-10 md:mt-20 md:grid-cols-2 md:gap-16 md:pt-14">
        <section>
          <h2 className={TITLE}>
            Escrito por pessoas<span className="text-accent">.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft md:text-base">
            Todo o conteúdo publicado aqui é escrito e revisado por pessoas. Nossa Política Editorial detalha como
            apuramos as informações, como creditamos fontes, como separamos notícia de opinião e o que fazemos quando
            erramos.
          </p>
          <Link href="/politica-editorial" className="btn btn-line mt-6">
            Ler a Política Editorial
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        </section>
        <section>
          <h2 className={TITLE}>
            Fale com a gente<span className="text-accent">.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft md:text-base">
            Sugestão de pauta, correção, parceria ou só um recado: a redação lê tudo. Nas redes, somos{" "}
            {SOCIAL_LINKS.handle}.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/contato" className="btn btn-solid">
              <Mail aria-hidden className="h-4 w-4" />
              Página de contato
            </Link>
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              <InstagramIcon className="h-4 w-4" />
              Instagram
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
