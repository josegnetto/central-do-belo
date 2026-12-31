"use client";

import { useState } from "react";
import { TransferRow } from "@/components/mercado/TransferRow";
import { Segmented } from "@/components/ui/Segmented";
import type { Transfer } from "@/lib/mercado/shared";

type View = "todos" | "chegadas" | "saidas" | "negociando";

const VIEWS: { id: View; label: string; match: (t: Transfer) => boolean }[] = [
  { id: "todos", label: "Tudo", match: () => true },
  { id: "chegadas", label: "Chegadas", match: (t) => t.direction === "chegada" },
  { id: "saidas", label: "Saídas", match: (t) => t.direction === "saida" },
  { id: "negociando", label: "Negociando", match: (t) => t.status === "negociando" },
];

const DAY = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** "terça-feira, 5 de janeiro", a partir de "2027-01-05". */
const dayLabel = (iso: string) => DAY.format(new Date(`${iso}T00:00:00Z`));

/**
 * As movimentações da temporada, agrupadas por dia, com filtro no próprio
 * navegador: a lista troca na hora, sem ir ao servidor.
 */
export function MercadoList({ transfers }: { transfers: Transfer[] }) {
  const [view, setView] = useState<View>("todos");
  const count = (v: (typeof VIEWS)[number]) => transfers.filter(v.match).length;
  // Opção sem nada dentro só ocuparia lugar.
  const options = VIEWS.filter((v) => v.id === "todos" || count(v) > 0);
  const { match } = VIEWS.find((v) => v.id === view)!;

  const days = new Map<string, Transfer[]>();
  for (const t of transfers.filter(match)) days.set(t.happened_on, [...(days.get(t.happened_on) ?? []), t]);

  return (
    <div>
      <Segmented
        label="Filtrar movimentações"
        options={options.map((v) => ({
          value: v.id,
          label: (
            <>
              {v.label} <span className="font-normal opacity-75">{count(v)}</span>
            </>
          ),
        }))}
        value={view}
        onChange={setView}
        className="no-scrollbar -mx-4 gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
      />

      <div key={view} className="swap-in">
        {[...days.entries()].map(([day, items]) => (
          <div key={day} className="mt-8">
            <h3 className="text-sm font-semibold text-muted first-letter:uppercase">{dayLabel(day)}</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {items.map((t) => (
                <li key={t.id}>
                  <TransferRow transfer={t} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
