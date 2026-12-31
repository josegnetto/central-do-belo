import { ArrowRight, ChevronDown } from "lucide-react";
import { SectionIndex } from "@/components/public/info/SectionIndex";
import { PageHeader } from "@/components/public/PageHeader";
import Link from "@/components/ui/SiteLink";
import { INSTITUTIONAL_LINKS } from "@/lib/constants";
import { slugFromTitle } from "@/lib/slug";

export interface InfoSection {
  title: string;
  body: React.ReactNode;
}

/**
 * Página de texto com trechos numerados (políticas e termos). No computador, o
 * índice acompanha a leitura ao lado; no celular, abre em cima do texto.
 */
export function InfoPage({
  title,
  path,
  updated,
  intro,
  sections,
}: {
  title: string;
  /** Endereço da própria página, para não aparecer em "Leia também". */
  path: string;
  updated: string;
  intro: React.ReactNode;
  sections: InfoSection[];
}) {
  const items = sections.map((section, index) => ({ id: slugFromTitle(section.title), title: `${index + 1}. ${section.title}` }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: title }]}
        label={title}
        description={`Última atualização: ${updated}`}
      />

      <div className="mt-8 grid gap-10 md:mt-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-20">
        <details className="fold group border border-line lg:hidden">
          <summary className="flex items-center justify-between gap-4 px-4 py-3.5 font-display text-base font-bold text-ink">
            Nesta página
            <ChevronDown
              aria-hidden
              className="h-5 w-5 text-muted transition-transform duration-300 group-open:rotate-180"
            />
          </summary>
          <ol className="border-t border-line px-4 py-2">
            {items.map(({ id, title: label }) => (
              <li key={id}>
                <a href={`#${id}`} className="block py-2.5 text-sm text-ink-soft">
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </details>

        <div className="article-body prose prose-lg min-w-0 max-w-none prose-headings:font-display prose-headings:font-extrabold">
          {intro}
          {sections.map((section, index) => (
            <section key={items[index].id} id={items[index].id} className="scroll-mt-24">
              <h2>{items[index].title}</h2>
              {section.body}
            </section>
          ))}
        </div>

        <aside aria-label="Índice e outras páginas" className="lg:sticky lg:top-28 lg:self-start">
          <div className="mb-10 max-lg:hidden">
            <h2 className="mb-4 font-display text-lg font-bold text-ink">Nesta página</h2>
            <SectionIndex items={items} />
          </div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Leia também</h2>
          <ul className="divide-y divide-line border-y border-line">
            {INSTITUTIONAL_LINKS.filter((link) => link.href !== path).map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="row-link group flex items-center justify-between gap-3 px-3 py-3.5 text-sm font-semibold text-ink-soft"
                >
                  {link.label}
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 text-muted transition duration-300 group-hover:translate-x-1 group-hover:text-accent"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
