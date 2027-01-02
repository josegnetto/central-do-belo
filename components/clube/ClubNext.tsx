import { Shortcut } from "@/components/public/Shortcuts";
import { CLUB_LINKS } from "@/lib/constants";

/** No fim de cada página sobre o clube, as outras três. */
export function ClubNext({ current }: { current: (typeof CLUB_LINKS)[number]["href"] }) {
  return (
    <nav aria-label="Mais sobre o Belo" className="mt-16 md:mt-24">
      <h2 className="font-display text-xl font-black text-ink md:text-2xl">Continue no Belo</h2>
      <ul className="mt-4 grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {CLUB_LINKS.filter((link) => link.href !== current).map((link) => (
          <li key={link.href}>
            <Shortcut link={link} className="h-full md:px-5" />
          </li>
        ))}
      </ul>
    </nav>
  );
}
