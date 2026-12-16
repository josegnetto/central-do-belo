import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { TeamCrest } from "@/components/football/TeamCrest";
import { StatusTag, TransferRow } from "@/components/mercado/TransferRow";
import { getMercado, summarize } from "@/lib/mercado/data";
import { clubTeam } from "@/lib/mercado/clubs";
import { POSITION_LABEL, SECTOR_LABEL, kindLabel, type Sector, type Transfer } from "@/lib/mercado/shared";
import { cn } from "@/lib/cn";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Mercado da Bola do Botafogo-PB",
  description:
    "Contratações, saídas e negociações do Botafogo-PB na temporada: quem chega, quem sai, de onde vem e para onde vai.",
  alternates: { canonical: "/mercado" },
};

type View = "todos" | "chegadas" | "saidas" | "negociando";

const VIEWS: { id: View; label: string; match: (t: Transfer) => boolean }[] = [
  { id: "todos", label: "Tudo", match: () => true },
  { id: "chegadas", label: "Chegadas", match: (t) => t.direction === "chegada" },
  { id: "saidas", label: "Saídas", match: (t) => t.direction === "saida" },
  { id: "negociando", label: "Negociando", match: (t) => t.status === "negociando" },
];

interface PageProps {
  searchParams: Promise<{ temporada?: string; ver?: string }>;
}

function dayLabel(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

function href(season: number, latestSeason: number, view: View) {
  const params = new URLSearchParams();
  if (season !== latestSeason) params.set("temporada", String(season));
  if (view !== "todos") params.set("ver", view);
  const query = params.toString();
  return query ? `/mercado?${query}` : "/mercado";
}

/**
 * Último anúncio oficial, em destaque no topo, como a manchete do mercado.
 * Duas colunas com o mesmo respiro: o texto à esquerda, centrado na altura, e
 * os escudos à direita, numa coluna própria separada por um filete. A seta
 * fica na linha dos escudos (não no meio do bloco escudo + nome), para os três
 * ficarem alinhados.
 */
function Featured({ transfer: t }: { transfer: Transfer }) {
  const arriving = t.direction === "chegada";
  return (
    <article className="overflow-hidden border border-line bg-[linear-gradient(120deg,rgba(192,35,27,0.16),transparent_60%)]">
      <div className="grid md:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col justify-center px-6 py-8 md:px-10 md:py-12">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="kicker text-accent">{arriving ? "Chegou" : "Saiu"}</span>
            <span aria-hidden className="h-3 w-px bg-line" />
            <StatusTag status={t.status} />
          </p>
          <h2 className="display-title mt-4 text-4xl text-ink md:text-6xl">{t.player_name}</h2>
          <p className="mt-3 text-base text-ink-soft md:text-lg">
            {POSITION_LABEL[t.position]}
            {t.age ? `, ${t.age} anos` : null} · {kindLabel(t.direction, t.kind)}
          </p>
          {t.notes ? <p className="mt-2 max-w-xl text-sm text-muted">{t.notes}</p> : null}
          {t.article_url ? (
            <Link
              href={t.article_url}
              className="kicker mt-6 inline-flex w-fit items-center gap-2 bg-accent-deep px-5 py-3 text-white transition-colors hover:bg-accent"
            >
              Leia a matéria
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          ) : null}
        </div>

        <div className="flex items-center justify-center border-t border-line px-6 py-8 md:border-l md:border-t-0 md:px-8">
          <div className="grid grid-cols-[7rem_auto_7rem] items-center gap-x-3 gap-y-3 text-center">
            <span className="flex h-20 items-center justify-center">
              <TeamCrest team={clubTeam(t.from_club)} size="lg" />
            </span>
            <ArrowRight aria-hidden className="h-6 w-6 text-muted" />
            <span className="flex h-20 items-center justify-center">
              <TeamCrest team={clubTeam(t.to_club)} size="lg" />
            </span>
            <span className="text-sm font-semibold leading-tight text-ink">{t.from_club}</span>
            <span aria-hidden />
            <span className="text-sm font-semibold leading-tight text-ink">{t.to_club}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default async function MercadoPage({ searchParams }: PageProps) {
  const { temporada, ver } = await searchParams;
  const { transfers, season, seasons, isSample } = await getMercado(Number(temporada) || undefined);
  const summary = summarize(transfers);
  const balance = summary.arrivals - summary.departures;
  const latestSeason = seasons[0] ?? season;

  const view = VIEWS.find((v) => v.id === ver) ?? VIEWS[0];
  const active = transfers.filter((t) => t.status !== "encerrado");
  const closed = transfers.filter((t) => t.status === "encerrado");
  const featured = active.find((t) => t.status === "confirmado");
  const listed = active.filter(view.match);

  // Agrupa por dia, como os rastreadores de mercado: a data vira o subtítulo.
  const days = new Map<string, Transfer[]>();
  for (const t of listed) days.set(t.happened_on, [...(days.get(t.happened_on) ?? []), t]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Mercado da Bola" }]} />
      <SectionTitle
        as="h1"
        label="Mercado da Bola"
        description={`Quem chega, quem sai e o que está sendo negociado no Belo para a temporada ${season}.`}
        className="mt-6"
      />

      {isSample ? (
        <p
          role="note"
          className="mt-8 flex items-start gap-2.5 border border-dashed border-line px-4 py-3 text-sm text-ink-soft"
        >
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            <strong className="text-ink">Dados de exemplo.</strong> Os jogadores e negociações desta prévia são
            fictícios e servem só para mostrar como a página vai ficar.
          </span>
        </p>
      ) : null}

      {seasons.length > 1 ? (
        <nav aria-label="Temporadas" className="mt-8 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Temporada</span>
          {seasons.map((s) => (
            <Link
              key={s}
              href={href(s, latestSeason, "todos")}
              aria-current={s === season ? "page" : undefined}
              className={cn(
                "rounded-full px-3 py-1 font-semibold transition-colors",
                s === season ? "bg-ink text-paper" : "text-ink-soft hover:text-accent",
              )}
            >
              {s}
            </Link>
          ))}
        </nav>
      ) : null}

      {/* Placar da janela: números grandes, como o placar de um jogo. */}
      <section aria-label="Resumo da janela" className="mt-10 grid border-y border-line md:grid-cols-[1fr_1fr_1.3fr]">
        <div className="grid grid-cols-2 md:contents">
          {[
            { label: "Chegaram", value: summary.arrivals, note: summary.arrivals === 1 ? "oficial" : "oficiais" },
            { label: "Saíram", value: summary.departures, note: summary.departures === 1 ? "oficial" : "oficiais" },
          ].map((item, index) => (
            // Centrado na altura: a célula do saldo, ao lado, é mais alta, e o
            // número não pode ficar grudado no topo com um vão embaixo.
            <div
              key={item.label}
              className={cn(
                "flex flex-col justify-center py-7 md:px-8 md:first:pl-0",
                index > 0 && "border-l border-line pl-6",
              )}
            >
              <p className="kicker text-muted">{item.label}</p>
              <p className="mt-3 font-display text-6xl font-black leading-none text-ink md:text-7xl">{item.value}</p>
              <p className="mt-3 text-sm text-muted">{item.note}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-line py-7 md:border-l md:border-t-0 md:pl-8">
          <p className="flex items-baseline justify-between gap-4">
            <span className="kicker text-muted">Saldo do elenco</span>
            <span className="font-display text-2xl font-black text-ink">
              {balance > 0 ? `+${balance}` : balance}
            </span>
          </p>
          <dl className="mt-4 grid grid-cols-4 gap-2 border-t border-line pt-4 text-center">
            {(Object.keys(SECTOR_LABEL) as Sector[]).map((sector) => {
              const { in: inCount, out } = summary.bySector[sector];
              return (
                <div key={sector}>
                  <dt className="text-xs text-muted">{SECTOR_LABEL[sector]}</dt>
                  <dd className="mt-1 font-display text-sm font-bold">
                    <span className="text-ink">+{inCount}</span> <span className="text-muted">−{out}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
          {summary.negotiating > 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
              <span aria-hidden className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {summary.negotiating === 1
                ? "1 negociação em andamento"
                : `${summary.negotiating} negociações em andamento`}
            </p>
          ) : null}
        </div>
      </section>

      {featured ? (
        <div className="mt-10">
          <Featured transfer={featured} />
        </div>
      ) : null}

      <section aria-label="Movimentações" className="mt-12">
        <nav aria-label="Filtrar movimentações" className="flex gap-6 overflow-x-auto border-b border-line no-scrollbar">
          {VIEWS.map((v) => {
            const count = active.filter(v.match).length;
            const current = v.id === view.id;
            return (
              <Link
                key={v.id}
                href={href(season, latestSeason, v.id)}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "-mb-px shrink-0 border-b-2 pb-3 font-display text-sm font-bold transition-colors",
                  current ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink",
                )}
              >
                {v.label} <span className="font-semibold text-muted">{count}</span>
              </Link>
            );
          })}
        </nav>

        {listed.length === 0 ? (
          <p className="py-12 text-center text-muted">Nada por aqui nesta temporada ainda.</p>
        ) : (
          [...days.entries()].map(([day, items]) => (
            <div key={day} className="mt-8">
              <h2 className="kicker text-muted first-letter:uppercase">{dayLabel(day)}</h2>
              <ul className="mt-1 divide-y divide-line border-b border-line">
                {items.map((t) => (
                  <li key={t.id}>
                    <TransferRow transfer={t} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      {closed.length > 0 ? (
        <details className="group mt-12">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-open:rotate-90" />
            Negociações que não fecharam ({closed.length})
          </summary>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {closed.map((t) => (
              <li key={t.id}>
                <TransferRow transfer={t} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
