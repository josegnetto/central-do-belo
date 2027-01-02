import Link from "@/components/ui/SiteLink";
import Image from "next/image";
import { ArrowUp } from "lucide-react";
import {
  CATEGORIES,
  CLUB_LINKS,
  DEVELOPER,
  INSTITUTIONAL_LINKS,
  MATCH_LINKS,
  PARTNERS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SOCIAL_LINKS,
  type Partner,
} from "@/lib/constants";
import { Logo } from "@/components/ui/Logo";
import { GitHubIcon, InstagramIcon, XIcon } from "@/components/icons/BrandIcons";
import { cn } from "@/lib/cn";

const SOCIALS = [
  { label: "Instagram", href: SOCIAL_LINKS.instagram, icon: InstagramIcon },
  { label: "X", href: SOCIAL_LINKS.x, icon: XIcon },
];

/** Uma coluna de links. No celular, a institucional ocupa a largura toda, em duas colunas, para não sobrar buraco. */
function LinkColumn({
  title,
  items,
  wide = false,
}: {
  title: string;
  items: readonly { label: string; href: string }[];
  wide?: boolean;
}) {
  return (
    <nav aria-label={title} className={cn(wide && "col-span-2 md:col-span-1")}>
      <h2 className="font-display text-base font-bold text-ink">{title}</h2>
      <ul className={cn("mt-2 md:mt-4 md:flex md:flex-col md:gap-2.5", wide && "max-md:grid max-md:grid-cols-2 max-md:gap-x-6")}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="nav-underline inline-block py-2.5 text-sm text-muted transition-colors duration-300 hover:text-ink active:text-ink md:py-0"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Um parceiro, como uma placa de beira de campo: todas do mesmo tamanho, lado a lado. */
function PartnerBoard({ partner }: { partner: Partner }) {
  const board = "group flex h-24 items-center justify-center bg-paper-muted px-4 transition-colors duration-300 md:h-28";
  const logo = (
    <Image
      src={partner.logo}
      unoptimized
      alt={partner.name}
      width={200}
      height={100}
      sizes="144px"
      className="partner-logo h-14 w-36 object-contain transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-active:scale-95"
    />
  );

  if (!partner.instagram) {
    return (
      <div title={partner.name} className={board}>
        {logo}
      </div>
    );
  }
  return (
    <a
      href={partner.instagram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Instagram de ${partner.name}`}
      title={partner.name}
      className={cn(board, "hover:bg-line/60")}
    >
      {logo}
    </a>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4 md:gap-x-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.1fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Logo layout="stacked" size="sm" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{SITE_DESCRIPTION}</p>
            <div className="mt-5 flex items-center gap-2.5">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center border border-line text-ink-soft transition-colors duration-300 hover:border-accent-deep hover:bg-accent-deep hover:text-white active:bg-accent-deep active:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <span className="pl-1 text-sm text-muted">{SOCIAL_LINKS.handle}</span>
            </div>
          </div>

          <LinkColumn title="Belo em campo" items={MATCH_LINKS} />
          {/* No celular, as duas listas curtas dividem a coluna ao lado da comprida. */}
          <div className="flex flex-col gap-y-7 md:contents">
            <LinkColumn title="O Belo" items={CLUB_LINKS} />
            <LinkColumn
              title="Editorias"
              items={CATEGORIES.map((category) => ({ label: category.label, href: `/${category.slug}` }))}
            />
          </div>
          <LinkColumn title="Institucional" items={INSTITUTIONAL_LINKS} wide />
        </div>

        <section aria-labelledby="parceiros" className="mt-12">
          <h2 id="parceiros" className="font-display text-base font-bold text-ink">
            Parceiros
          </h2>
          {/* O fio entre as placas é o próprio fundo da grade aparecendo. */}
          <div className="mt-4 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 lg:grid-cols-6">
            {PARTNERS.map((partner) => (
              <PartnerBoard key={partner.name} partner={partner} />
            ))}
          </div>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs text-muted">
          <span className="basis-full leading-relaxed md:basis-auto">
            © {year} {SITE_NAME}. Portal independente, sem vínculo oficial com o clube.
          </span>
          <a
            href={DEVELOPER.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 py-2.5 transition-colors duration-300 hover:text-accent md:ml-auto"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            Desenvolvido por <span className="font-semibold">{DEVELOPER.name}</span>
          </a>
          <a
            href="#top"
            className="group flex min-h-11 items-center gap-2.5 font-display font-bold text-ink-soft transition-colors duration-300 hover:text-accent"
          >
            Voltar ao topo
            <span className="flex h-9 w-9 items-center justify-center border border-line transition-colors duration-300 group-hover:border-accent">
              <ArrowUp aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
