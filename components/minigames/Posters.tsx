"use client";

import { ArrowRight, Check } from "lucide-react";
import { Grass } from "@/components/home/Grass";
import { project } from "@/components/home/pitch";
import { Ball, Keeper, Stadium } from "@/components/minigames/goal";
import { PixelFace } from "@/components/minigames/PixelFace";
import Link from "@/components/ui/SiteLink";
import { FORMATIONS } from "@/lib/football/lineup";
import { MINIGAMES, type MinigameSlug, type PoolPlayer } from "@/lib/minigames/games";
import { HISTORIC_MATCHES } from "@/lib/minigames/historicos";
import { pickOfDay } from "@/lib/minigames/random";
import { useSaved, useToday } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

/** O rosto do dia, em quadrados. No cartaz largo do computador, ele ocupa o lado direito inteiro. */
function DailyFace({ pool, wide }: { pool: PoolPlayer[]; wide: boolean }) {
  const day = useToday();
  return day === null ? null : (
    <PixelFace
      src={pickOfDay(pool, day).photo}
      cells={9}
      className={cn(
        "absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]",
        wide && "lg:left-auto lg:right-0 lg:h-[25rem] lg:translate-x-0",
      )}
    />
  );
}

function Versus({ pool }: { pool: PoolPlayer[] }) {
  const two = [...pool].sort((a, b) => b.goals - a.goals).slice(0, 2);
  return (
    <span aria-hidden className="absolute inset-0 grid grid-cols-2">
      {two.map((player, i) => (
        <span key={player.key} className={cn("relative overflow-hidden", i === 0 ? "bg-[#f4f2ef]" : "bg-accent")}>
          {/* eslint-disable-next-line @next/next/no-img-element -- o fundo branco da foto some na cor do lado */}
          <img
            src={player.photo}
            alt=""
            loading="lazy"
            className={cn(
              "absolute bottom-0 left-1/2 h-full max-w-none -translate-x-1/2 mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
              i === 0 ? "group-hover:-translate-x-[56%]" : "grayscale contrast-125 group-hover:-translate-x-[44%]",
            )}
          />
        </span>
      ))}
    </span>
  );
}

function MiniPitch() {
  const match = HISTORIC_MATCHES[0];
  return (
    <span aria-hidden className="absolute inset-x-[6%] bottom-[6%] top-2 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5">
      <Grass />
      {FORMATIONS[match.formation].slots.map((slot, i) => {
        const at = project(slot.x, slot.y);
        const empty = i % 2 === 1;
        return (
          <span
            key={slot.id}
            style={{ left: `${at.x}%`, top: `${at.y}%`, scale: String(at.scale) }}
            className={cn(
              "absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-display text-xs font-black",
              empty ? "slot-wait bg-black text-white ring-2 ring-white" : "bg-[#f4f2ef] text-black",
            )}
          >
            {empty ? "?" : match.lineup[i][0]}
          </span>
        );
      })}
    </span>
  );
}

function PenaltyArt() {
  return (
    <svg aria-hidden viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <Stadium />
      <g className="poster-keeper">
        <Keeper />
      </g>
      <g className="poster-ball">
        <Ball />
      </g>
    </svg>
  );
}

function Status({ slug, dark }: { slug: MinigameSlug; dark: boolean }) {
  const day = useToday();
  const daily = useSaved("quem-e-o-jogador");
  const kicks = useSaved("penalti");
  const streak = useSaved("mais-ou-menos");
  const teams = useSaved("escalacao-historica");
  const text =
    slug === "quem-e-o-jogador"
      ? daily && daily.day === day && daily.wonDay === day
        ? "Acertou hoje"
        : null
      : slug === "penalti"
        ? kicks?.best
          ? `Recorde: ${kicks.best} de 5`
          : null
        : slug === "mais-ou-menos"
          ? streak?.best
            ? `Recorde: ${streak.best}`
            : null
          : teams && Object.keys(teams).length > 0
            ? `${Object.keys(teams).length} de ${HISTORIC_MATCHES.length} completos`
            : null;
  return text ? (
    <span className={cn("mt-2 flex items-center gap-1.5 text-sm font-bold", dark ? "text-white" : "text-black")}>
      <Check aria-hidden className="h-4 w-4 shrink-0 text-accent" />
      {text}
    </span>
  ) : null;
}

/** Fundo e cor do texto de cada cartaz. */
const LOOK: Record<MinigameSlug, { box: string; text: string; dark: boolean }> = {
  "quem-e-o-jogador": { box: "bg-[#f4f2ef]", text: "text-black", dark: false },
  penalti: { box: "bg-[#111]", text: "text-white", dark: true },
  "mais-ou-menos": { box: "bg-accent text-white", text: "text-white", dark: true },
  "escalacao-historica": { box: "bg-[#161616]", text: "text-white", dark: true },
};

/** Os cartazes dos minigames. `except` tira o jogo que já está aberto na página. */
export function Posters({ pool, except, wide = false }: { pool: PoolPlayer[]; except?: MinigameSlug; wide?: boolean }) {
  const games = MINIGAMES.filter((game) => game.slug !== except);
  return (
    <ul
      className={cn(
        "gap-1.5 md:gap-2",
        wide
          ? "grid sm:grid-cols-2 lg:grid-cols-12"
          : cn("no-scrollbar -mx-4 flex snap-x overflow-x-auto px-4 md:-mx-6 md:px-6 lg:mx-0 lg:grid lg:px-0", games.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"),
      )}
    >
      {games.map(({ slug, title, teaser }, i) => {
        const look = LOOK[slug];
        return (
          <li key={slug} className={cn(wide ? (i % 3 === 0 ? "lg:col-span-7" : "lg:col-span-5") : "w-[72vw] max-w-72 shrink-0 snap-center lg:w-auto lg:max-w-none")}>
            <Link
              href={`/minigames/${slug}`}
              className={cn(
                "group relative flex flex-col overflow-hidden",
                look.box,
                look.text,
                wide ? "h-80 lg:h-[25rem]" : "h-80",
              )}
            >
              <span className={cn("relative z-10 flex items-start justify-between gap-3 p-4 md:p-5")}>
                <span className="min-w-0">
                  <span className={cn("display-title block", slug === "quem-e-o-jogador" && "max-w-[7.5em]", wide ? "text-3xl md:text-4xl lg:text-5xl" : "text-2xl")}>{title}</span>
                  {wide ? <span className={cn("mt-2 block text-sm leading-snug", slug === "quem-e-o-jogador" ? "max-w-72 lg:max-w-44" : "max-w-72", look.dark ? "text-white/90" : "text-black/75")}>{teaser}</span> : null}
                  <Status slug={slug} dark={look.dark} />
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-1",
                    look.dark ? "bg-white text-black" : "bg-black text-white",
                  )}
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </span>
              {/* O desenho fica com o espaço que sobra: nunca passa por baixo do texto. */}
              <span className="relative min-h-0 flex-1">
                {slug === "quem-e-o-jogador" ? <DailyFace pool={pool} wide={wide} /> : null}
                {slug === "penalti" ? <PenaltyArt /> : null}
                {slug === "mais-ou-menos" ? <Versus pool={pool} /> : null}
                {slug === "escalacao-historica" ? <MiniPitch /> : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
