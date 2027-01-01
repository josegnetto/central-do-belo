import type { Metadata } from "next";
import { ArrowRight, Handshake, Lightbulb, Mail, PencilLine } from "lucide-react";
import { InstagramIcon, XIcon } from "@/components/icons/BrandIcons";
import { PageHeader } from "@/components/public/PageHeader";
import { CopyButton } from "@/components/ui/CopyButton";
import Link from "@/components/ui/SiteLink";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a equipe do Central do Belo: sugestões de pauta, correções e parcerias.",
  alternates: { canonical: "/contato" },
};

/** Abre o e-mail já com o assunto e o começo da mensagem escritos. */
const mail = (subject: string, body = "") =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

const SUBJECTS = [
  {
    icon: PencilLine,
    title: "Corrigir uma matéria",
    text: "Correções têm prioridade sobre qualquer outra mensagem.",
    href: mail("Correção", "Link da matéria:\n\nO que está errado:\n\nFonte da informação correta:\n"),
  },
  {
    icon: Lightbulb,
    title: "Sugerir uma pauta",
    text: "Viu ou soube de algo sobre o Belo que merece uma matéria? Conte para a redação.",
    href: mail("Sugestão de pauta"),
  },
  {
    icon: Handshake,
    title: "Anunciar ou propor uma parceria",
    text: "Espaços no site e nas redes para a sua marca.",
    href: mail("Publicidade e parceria", "Empresa:\n\nO que você tem em mente:\n"),
  },
];

const NETWORKS = [
  { label: "Instagram", icon: InstagramIcon, href: SOCIAL_LINKS.instagram, text: "Mensagem direta: o canal mais rápido." },
  { label: "X (Twitter)", icon: XIcon, href: SOCIAL_LINKS.x, text: "Mencione ou mande mensagem direta." },
];

export default function ContatoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[{ label: "Início", href: "/" }, { label: "Contato" }]}
        label="Contato"
        description="Escolha o assunto e o e-mail já abre começado. Respondemos o mais rápido possível, geralmente em até 48 horas."
      />

      <div className="mt-8 grid gap-12 md:mt-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-ink">Sobre o que você quer falar?</h2>
          <ul className="rise-in-stagger mt-4 divide-y divide-line border-y border-line">
            {SUBJECTS.map(({ icon: Icon, title, text, href }) => (
              <li key={title}>
                <a href={href} className="row-link group flex items-center gap-4 px-3 py-5 md:gap-6 md:px-5">
                  <Icon aria-hidden className="h-6 w-6 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-bold leading-tight text-ink md:text-xl">{title}</span>
                    <span className="mt-1.5 block text-sm leading-snug text-muted">{text}</span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="h-5 w-5 shrink-0 text-muted transition duration-300 group-hover:translate-x-1 group-hover:text-accent"
                  />
                </a>
              </li>
            ))}
          </ul>

          <section aria-label="E-mail" className="stripes mt-8 border border-line p-5 md:p-8">
            <p className="text-sm text-muted">Prefere escrever do seu jeito?</p>
            <p className="mt-2 font-display text-lg font-black text-ink [overflow-wrap:anywhere] sm:text-2xl md:text-3xl">
              {CONTACT_EMAIL}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <CopyButton
                text={CONTACT_EMAIL}
                label="Copiar e-mail"
                done="E-mail copiado"
                className="btn btn-solid max-sm:flex-1"
              />
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-line max-sm:flex-1">
                <Mail aria-hidden className="h-4 w-4" />
                Escrever
              </a>
            </div>
          </section>
        </div>

        <aside aria-label="Redes sociais">
          <h2 className="font-display text-lg font-bold text-ink">Nas redes</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {NETWORKS.map(({ label, icon: Icon, href, text }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="row-link group flex items-center gap-4 px-3 py-4"
                >
                  <Icon className="h-5 w-5 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-bold leading-tight text-ink">{label}</span>
                    <span className="mt-0.5 block text-sm font-semibold text-ink-soft">{SOCIAL_LINKS.handle}</span>
                    <span className="mt-1 block text-sm leading-snug text-muted">{text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-8 border-l-2 border-accent pl-4 text-sm leading-relaxed text-muted">
            Como apuramos, creditamos fontes e corrigimos erros está na nossa{" "}
            <Link
              href="/politica-editorial"
              className="font-semibold text-ink underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
            >
              Política Editorial
            </Link>
            .
          </p>
        </aside>
      </div>
    </div>
  );
}
