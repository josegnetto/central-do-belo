"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Segmented } from "@/components/ui/Segmented";
import { BOARD, type FormerPlayer, type Whereabouts } from "@/lib/clube/onde-anda";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

type Filter = "todos" | Whereabouts;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "joga", label: "Em campo" },
  { value: "parou", label: "Fora de campo" },
];

export interface Row extends FormerPlayer {
  crest?: string;
}

/** O destino em letras que caem, uma por uma, como num painel de aeroporto. */
function Flaps({ text, wait }: { text: string; wait: number }) {
  return (
    <span className="flex gap-[2px]">
      <span className="sr-only">{text}</span>
      {text
        .toUpperCase()
        .padEnd(BOARD)
        .split("")
        .map((letter, i) => (
          <span
            key={i}
            aria-hidden
            className="relative flex h-8 min-w-0 flex-1 items-center justify-center overflow-hidden bg-[#1c1c1c] font-display text-[clamp(0.8rem,3.9vw,1rem)] font-bold text-ink md:h-10 md:w-7 md:flex-none md:text-lg"
          >
            <span className="absolute inset-x-0 top-1/2 h-px bg-black" />
            <span className="flap relative" style={{ animationDelay: `${wait + i * 26}ms` }}>
              {letter}
            </span>
          </span>
        ))}
    </span>
  );
}

/** O painel: cada linha é um ex-jogador, com o destino. Tocar abre a história e a data da informação. */
export function Board({ rows }: { rows: Row[] }) {
  const [filter, setFilter] = useState<Filter>("todos");
  const [open, setOpen] = useState<string | null>(rows[0].name);
  const shown = rows.filter((row) => filter === "todos" || row.status === filter);

  return (
    <div>
      <Segmented
        label="Filtrar"
        options={FILTERS}
        value={filter}
        onChange={(value) => {
          setFilter(value);
          setOpen(null);
          sound.kick();
        }}
        className="flex-wrap gap-2"
      />
      <ul key={filter} className="mt-6 border-t border-line">
        {shown.map((row, i) => {
          const active = open === row.name;
          return (
            <li key={row.name} className="border-b border-line">
              <button
                type="button"
                aria-expanded={active}
                onClick={() => {
                  setOpen(active ? null : row.name);
                  sound.tick(i / rows.length);
                }}
                className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_1.25rem] items-center gap-x-3 gap-y-2.5 py-4 text-left md:grid-cols-[minmax(0,1fr)_auto_1.25rem] md:gap-x-6"
              >
                <span className="min-w-0">
                  <span className="block font-display text-lg font-black leading-tight text-ink transition-colors group-hover:text-accent md:text-2xl">{row.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{row.belo}</span>
                </span>
                <span className="order-last col-span-2 md:order-none md:col-span-1">
                  <Flaps text={row.place} wait={Math.min(i, 9) * 70} />
                </span>
                <ChevronDown aria-hidden className={cn("h-5 w-5 text-muted transition-transform duration-300", active && "rotate-180")} />
              </button>
              <div className="unfold" data-open={active} inert={!active}>
                <div>
                  <div className="mb-4 flex items-center gap-4 bg-paper-muted p-4 md:gap-6 md:p-6">
                    {row.crest ? (
                      // eslint-disable-next-line @next/next/no-img-element -- escudo pequeno, já no tamanho certo
                      <img src={row.crest} alt="" loading="lazy" className="h-14 w-14 shrink-0 object-contain md:h-20 md:w-20" />
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-soft">{row.role}</p>
                      <p className="mt-1 leading-relaxed text-ink md:text-lg">{row.story}</p>
                      <p className="mt-2 text-sm text-muted">
                        Informação de {row.when}.{" "}
                        <a href={row.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
                          Jornal da Paraíba
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

