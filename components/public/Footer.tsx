import Link from "@/components/ui/SiteLink";
import Image from "next/image";
import {
  CATEGORIES,
  DEVELOPER,
  INSTITUTIONAL_LINKS,
  MATCH_LINKS,
  PARTNERS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SOCIAL_LINKS,
} from "@/lib/constants";
import { Logo } from "@/components/ui/Logo";
import { GitHubIcon, InstagramIcon, XIcon } from "@/components/icons/BrandIcons";

export function Footer() {
  const year = new Date().getFullYear();

  const socials = [
    { label: "Instagram", href: SOCIAL_LINKS.instagram, icon: InstagramIcon },
    { label: "X", href: SOCIAL_LINKS.x, icon: XIcon },
  ];

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-line bg-paper-muted">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, var(--color-accent) 0, transparent 35%), radial-gradient(circle at 85% 80%, var(--color-accent) 0, transparent 35%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14 md:px-6">
        <div className="flex flex-col items-center gap-10 text-center md:flex-row md:items-start md:justify-between md:text-left">
          <div className="flex max-w-xs flex-col items-center md:items-start">
            <Logo layout="stacked" size="md" />
            <p className="mt-4 text-sm text-muted">{SITE_DESCRIPTION}</p>
            <div className="mt-5 flex items-center gap-3">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-soft transition-all md:h-9 md:w-9 duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1 hover:rotate-6 hover:border-accent hover:text-accent hover:shadow-[0_8px_20px_-6px_var(--color-accent-soft)] active:scale-90 active:border-accent active:text-accent"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <span className="text-xs text-muted">{SOCIAL_LINKS.handle}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-row sm:gap-16 md:gap-8 lg:gap-16">
            <div>
              <h2 className="text-base font-bold text-ink">
                Editorias
              </h2>
              <ul className="mt-2 flex flex-col items-center md:mt-4 md:items-start md:gap-2.5">
                {CATEGORIES.map((category) => (
                  <li key={category.value}>
                    <Link
                      href={`/${category.slug}`}
                      className="nav-underline inline-block py-2.5 text-sm sm:whitespace-nowrap text-muted transition-colors duration-300 hover:text-accent active:text-accent md:py-0"
                    >
                      {category.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-base font-bold text-ink sm:whitespace-nowrap">Belo em campo</h2>
              <ul className="mt-2 flex flex-col items-center md:mt-4 md:items-start md:gap-2.5">
                {MATCH_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="nav-underline inline-block py-2.5 text-sm sm:whitespace-nowrap text-muted transition-colors duration-300 hover:text-accent active:text-accent md:py-0"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-base font-bold text-ink">
                Institucional
              </h2>
              <ul className="mt-2 flex flex-col items-center md:mt-4 md:items-start md:gap-2.5">
                {INSTITUTIONAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="nav-underline inline-block py-2.5 text-sm sm:whitespace-nowrap text-muted transition-colors duration-300 hover:text-accent active:text-accent md:py-0"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center border-t border-line pt-8 text-center md:items-start md:text-left">
          <h2 className="text-base font-bold text-ink">
            Parceiros
          </h2>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 md:justify-start">
            {PARTNERS.map((partner) => {
              const content = (
                <span className="flex h-16 w-32 items-center justify-center p-2.5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1 group-active:scale-95">
                  <Image
                    src={partner.logo}
                    unoptimized
                    alt={partner.name}
                    width={200}
                    height={100}
                    sizes="128px"
                    className="partner-logo h-full w-full object-contain"
                  />
                </span>
              );

              if (!partner.instagram) {
                return (
                  <div key={partner.name} className="group" title={partner.name}>
                    {content}
                  </div>
                );
              }

              return (
                <a
                  key={partner.name}
                  href={partner.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram de ${partner.name}`}
                  title={partner.name}
                  className="group"
                >
                  {content}
                </a>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 border-t border-line pt-6 text-xs text-muted md:flex-row md:justify-between">
          <span className="text-center md:text-left">
            © {year} {SITE_NAME}. Portal independente, sem vínculo oficial com o clube.
          </span>
          <a
            href={DEVELOPER.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-1.5 py-2 transition-colors duration-300 hover:text-accent md:py-0"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            Desenvolvido por <span className="font-semibold">{DEVELOPER.name}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
