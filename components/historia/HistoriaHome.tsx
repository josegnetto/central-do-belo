import { ArrowRight } from "lucide-react";
import { Shirt } from "@/components/historia/Shirt";
import Link from "@/components/ui/SiteLink";
import { SHIRTS, STATE_TITLES } from "@/lib/historia/data";

/** A faixa da página inicial que leva à história do clube: as cinco camisas, de 1931 até hoje. */
export function HistoriaHome() {
  return (
    <section aria-label="História do Belo" className="py-10 md:py-14">
      <Link href="/historia" className="group relative block overflow-hidden bg-accent-deep text-white transition-colors duration-300 hover:bg-accent md:flex md:items-center">
        <div className="relative z-10 p-5 pb-0 md:w-[40%] md:shrink-0 md:p-9">
          <h2 className="display-title text-[clamp(2.4rem,11.5vw,3rem)] md:text-6xl">
            História do Belo<span className="text-black">.</span>
          </h2>
          <p className="mt-3 max-w-sm leading-relaxed md:text-lg">
            De uma casa de estudantes, em 1931, a {STATE_TITLES.length} vezes campeão da Paraíba. Abra cada ano e veja acontecer.
          </p>
          <span className="mt-5 inline-flex min-h-12 items-center gap-2 bg-white px-5 font-display font-bold text-black">
            Voltar a 1931
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
        <ul aria-hidden className="flex min-w-0 flex-1 px-2 pb-4 pt-6 md:px-0 md:py-8 md:pr-6">
          {SHIRTS.map((shirt) => (
            <li key={shirt.id} className="-mx-1 min-w-0 flex-1 text-center md:-mx-1.5">
              <Shirt
                id={shirt.id}
                className="w-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-2"
              />
              <span className="mt-1 block font-display text-xs font-bold md:text-base">
                {shirt.label}
              </span>
            </li>
          ))}
        </ul>
      </Link>
    </section>
  );
}
