import { ArrowRight } from "lucide-react";
import { HistoryPhoto } from "@/components/historia/HistoryPhoto";
import Link from "@/components/ui/SiteLink";
import { STATE_TITLES } from "@/lib/historia/data";
import { PHOTOS, type PhotoId } from "@/lib/historia/photos";
import { cn } from "@/lib/cn";

const SCENES: { id: PhotoId; label: string; at: string }[] = [
  { id: "trio-anos-30", label: "Anos 30", at: "" },
  { id: "tri-1970", label: "Anos 60", at: "object-[40%_50%]" },
  { id: "taca-2026", label: "2026", at: "object-[62%_50%]" },
];

/** A faixa da página inicial que leva à história do clube: três épocas, em fotos de verdade. */
export function HistoriaHome() {
  return (
    <section aria-label="História do Belo" className="py-10 md:py-14">
      <Link href="/historia" className="group relative block overflow-hidden bg-accent-deep text-white transition-colors duration-300 hover:bg-accent-fill md:flex">
        <div className="p-5 md:flex md:w-[38%] md:shrink-0 md:flex-col md:justify-center md:p-9">
          <h2 className="display-title text-[clamp(2.4rem,11.5vw,3rem)] md:text-6xl">
            História do Belo<span className="text-black">.</span>
          </h2>
          <p className="mt-3 max-w-sm leading-relaxed md:text-lg">
            De uma casa de estudantes, em 1931, a {STATE_TITLES.length} vezes campeão da Paraíba. Abra cada ano e veja acontecer.
          </p>
          <span className="mt-5 inline-flex min-h-12 w-fit items-center gap-2 bg-white px-5 font-display font-bold text-black">
            Voltar a 1931
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
        <ul aria-hidden className="flex h-60 min-w-0 flex-1 gap-[3px] bg-black sm:h-80 md:h-[26rem]">
          {SCENES.map((scene, i) => (
            <li key={scene.id} className={cn("relative min-w-0 flex-1 overflow-hidden", i === SCENES.length - 1 && "flex-[1.5]")}>
              <HistoryPhoto id={scene.id} sizes="(min-width: 768px) 45vw, 90vw" lazy alt="" className={cn("transition-transform duration-700 ease-out group-hover:scale-105", scene.at)} />
              <span className="absolute bottom-0 left-0 bg-black px-3 py-1.5 font-display text-sm font-bold md:px-4 md:py-2 md:text-lg">{scene.label}</span>
            </li>
          ))}
        </ul>
      </Link>
      <p className="mt-2 text-xs text-muted">Fotos: {[...new Set(SCENES.map((scene) => PHOTOS[scene.id].by))].join("; ")}.</p>
    </section>
  );
}
