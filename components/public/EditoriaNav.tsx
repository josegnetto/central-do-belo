import Link from "@/components/ui/SiteLink";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/cn";

const OPTIONS = [
  { href: "/publicacoes", label: "Todas", full: "Todas as publicações" },
  // "Raio-X", "Análise": só a primeira palavra, para os quatro caberem numa linha no celular.
  ...CATEGORIES.map((c) => ({ href: `/${c.slug}`, label: c.label.split(" ")[0], full: c.label })),
];

/** Troca de editoria nas páginas de lista. */
export function EditoriaNav({ current }: { current: string }) {
  return (
    <nav aria-label="Trocar de editoria" className="flex flex-wrap gap-2">
      {OPTIONS.map(({ href, label, full }) => {
        const active = href === current;
        return (
          <Link
            key={href}
            href={href}
            aria-label={full}
            aria-current={active ? "page" : undefined}
            className={cn(
              "kicker border px-3 py-2.5 transition-colors duration-300 min-[380px]:px-4",
              active
                ? "border-accent-deep bg-accent-deep text-white"
                : "border-line text-ink-soft hover:border-ink-soft hover:text-ink",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
