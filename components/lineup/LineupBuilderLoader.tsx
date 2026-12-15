"use client";

import dynamic from "next/dynamic";

/**
 * O montador roda só no navegador: ele começa do rascunho salvo no aparelho,
 * que o servidor não enxerga. Enquanto carrega, um esqueleto do campo segura o
 * espaço para a página não pular.
 */
export const LineupBuilderLoader = dynamic(
  () => import("@/components/lineup/LineupBuilder").then((m) => m.LineupBuilder),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div>
          <div className="skeleton h-11 w-full max-w-md" />
          <div className="skeleton mx-auto mt-5 aspect-[68/90] w-full max-w-[34rem]" />
        </div>
        <div className="skeleton hidden h-[32rem] lg:block" />
      </div>
    ),
  },
);
