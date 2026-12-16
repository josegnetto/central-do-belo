import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Info } from "lucide-react";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { TransferCard } from "@/components/mercado/TransferCard";
import { getMercado, summarize } from "@/lib/mercado/data";
import { SECTOR_LABEL, type Sector, type Transfer } from "@/lib/mercado/shared";
import { cn } from "@/lib/cn";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Mercado da Bola do Botafogo-PB",
  description:
    "Contratações, saídas e negociações do Botafogo-PB na temporada: quem chega, quem sai, de onde vem e para onde vai.",
  alternates: { canonical: "/mercado" },
};

interface PageProps {
  searchParams: Promise<{ temporada?: string }>;
}

function Column({
  title,
  icon: Icon,
  tone,
  transfers,
  empty,
}: {
  title: string;
  icon: typeof ArrowDownLeft;
  tone: string;
  transfers: Transfer[];
  empty: string;
}) {
  // Em negociação primeiro: é a novidade que o torcedor procura.
  const ordered = [...transfers].sort((a, b) => Number(b.status === "negociando") - Number(a.status === "negociando"));
  return (
    <section aria-label={title}>
      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
        <Icon aria-hidden className={cn("h-5 w-5", tone)} />
        {title}
        <span className="text-base font-semibold text-muted">({transfers.length})</span>
      </h2>
      {ordered.length > 0 ? (
        <ul className="mt-4 grid gap-3">
          {ordered.map((t) => (
            <li key={t.id}>
              <TransferCard transfer={t} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}

export default async function MercadoPage({ searchParams }: PageProps) {
  const { temporada } = await searchParams;
  const { transfers, season, seasons, isSample } = await getMercado(Number(temporada) || undefined);
  const summary = summarize(transfers);
  const open = transfers.filter((t) => t.status !== "encerrado");
  const closed = transfers.filter((t) => t.status === "encerrado");
  const balance = summary.arrivals - summary.departures;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Mercado da Bola" }]} />
      <SectionTitle
        as="h1"
        label="Mercado da Bola"
        description={`Quem chega e quem sai do Belo na temporada ${season}, com as negociações em andamento.`}
        className="mt-6"
      />

      {isSample ? (
        <p
          role="note"
          className="mt-8 flex items-start gap-2.5 border border-dashed border-line bg-paper-muted/60 px-4 py-3 text-sm text-ink-soft"
        >
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            <strong className="text-ink">Dados de exemplo.</strong> Os jogadores e negociações desta prévia são
            fictícios e servem só para mostrar como a página vai ficar.
          </span>
        </p>
      ) : null}

      {seasons.length > 1 ? (
        <nav aria-label="Temporadas" className="mt-8 flex flex-wrap gap-2">
          {seasons.map((s) => (
            <Link
              key={s}
              href={s === seasons[0] ? "/mercado" : `/mercado?temporada=${s}`}
              aria-current={s === season ? "page" : undefined}
              className={cn(
                "kicker border px-4 py-2.5 transition-colors",
                s === season
                  ? "border-accent-deep bg-accent-deep text-white"
                  : "border-line text-ink-soft hover:border-accent hover:text-accent",
              )}
            >
              {s}
            </Link>
          ))}
        </nav>
      ) : null}

      {/* Placar da janela, como num resumo de jogo. */}
      <dl className="mt-8 grid grid-cols-3 border border-line">
        {[
          { label: "Chegadas", value: summary.arrivals, tone: "text-emerald-400" },
          { label: "Saídas", value: summary.departures, tone: "text-accent" },
          { label: "Em negociação", value: summary.negotiating, tone: "text-amber-400" },
        ].map((item, index) => (
          <div key={item.label} className={cn("px-4 py-5 md:px-6", index > 0 && "border-l border-line")}>
            <dt className="text-xs font-semibold text-muted md:text-sm">{item.label}</dt>
            <dd className={cn("mt-1 font-display text-4xl font-black md:text-5xl", item.tone)}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        Saldo do elenco:{" "}
        <strong className="text-ink">
          {balance > 0 ? `+${balance}` : balance} {Math.abs(balance) === 1 ? "jogador" : "jogadores"}
        </strong>{" "}
        (só movimentações confirmadas).
      </p>

      {/* Onde o elenco mudou: chegadas e saídas confirmadas por setor. */}
      <section aria-label="Mudanças por setor" className="mt-8">
        <h2 className="kicker text-muted">Por setor</h2>
        <ul className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {(Object.keys(SECTOR_LABEL) as Sector[]).map((sector) => {
            const { in: inCount, out } = summary.bySector[sector];
            return (
              <li key={sector} className="flex items-center justify-between border border-line px-4 py-3">
                <span className="font-semibold text-ink">{SECTOR_LABEL[sector]}</span>
                <span className="flex gap-3 font-display text-sm font-bold">
                  <span className="text-emerald-400" title="Chegadas">
                    +{inCount}
                  </span>
                  <span className="text-accent" title="Saídas">
                    −{out}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-8">
        <Column
          title="Chegadas"
          icon={ArrowDownLeft}
          tone="text-emerald-400"
          transfers={open.filter((t) => t.direction === "chegada")}
          empty="Nenhuma chegada nesta temporada ainda."
        />
        <Column
          title="Saídas"
          icon={ArrowUpRight}
          tone="text-accent"
          transfers={open.filter((t) => t.direction === "saida")}
          empty="Nenhuma saída nesta temporada ainda."
        />
      </div>

      {closed.length > 0 ? (
        <details className="mt-12 border-t border-line pt-6">
          <summary className="cursor-pointer font-display text-lg font-bold text-ink-soft hover:text-accent">
            Negociações que não fecharam ({closed.length})
          </summary>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {closed.map((t) => (
              <li key={t.id}>
                <TransferCard transfer={t} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
