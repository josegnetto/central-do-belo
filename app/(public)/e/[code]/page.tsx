import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ArrowRight, Shirt } from "lucide-react";
import { Pitch } from "@/components/lineup/Pitch";
import { PageHeader } from "@/components/public/PageHeader";
import { isVotingOpen } from "@/lib/football";
import { resolveSharedLineup } from "@/lib/football/shared-lineup";

interface PageProps {
  params: Promise<{ code: string }>;
}

function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}

/**
 * Página do link compartilhado.
 *
 * A prévia (WhatsApp, X, Facebook, Telegram) usa uma arte fixa do CDB
 * (public/og-escalacao.png) e um texto com o time do torcedor: esquema,
 * capitão e os 11, do gol ao ataque. Desenhar o time numa imagem, no servidor,
 * leva bem mais que os 10 ms de processamento por visita do plano gratuito da
 * Cloudflare; com o plano pago, dá para fazer.
 *
 * Fica fora da busca do Google (noindex): são milhares de variações da mesma
 * página, sem conteúdo próprio, o que o AdSense vê como conteúdo raso.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const shared = await resolveSharedLineup(code);
  if (!shared) return { robots: { index: false } };

  const title = `Minha escalação para ${shared.matchLine}`;
  // "4-3-3, Pedrinho de capitão: Rafael Lima; Lucas Prado, Bruno Sales... Monte a sua no Central do Belo."
  const byLine = (["gol", "defesa", "meio", "ataque"] as const)
    .map((line) => shared.spots.filter((spot) => spot.slot.line === line).map((spot) => spot.player.name).join(", "))
    .filter(Boolean)
    .join("; ");
  const description = `${shared.lineup.formation}${
    shared.captain ? `, ${shared.captain.name} de capitão` : ""
  }: ${byLine}. Monte a sua no Central do Belo.`;
  // Endereço absoluto pelo host de quem abriu: funciona na prévia e em produção
  // sem depender de NEXT_PUBLIC_SITE_URL.
  const host = (await headers()).get("host");
  const protocol = host?.startsWith("localhost") ? "http" : "https";
  const url = host ? `${protocol}://${host}/og-escalacao.png` : "/og-escalacao.png";
  const image = { url, width: 1200, height: 630, alt: "Monte o seu Botafogo-PB no Central do Belo" };

  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function SharedLineupPage({ params }: PageProps) {
  const { code } = await params;
  const shared = await resolveSharedLineup(code);
  if (!shared) notFound();

  const open = isVotingOpen(shared.fixture);
  const { sintonia, boldPick, profile } = shared.insights;
  const stats = [
    { label: "Formação", value: shared.lineup.formation, sub: `Perfil ${profile.toLowerCase()}` },
    { label: "Capitão", value: shared.captain?.name ?? "Sem capitão" },
    sintonia !== null
      ? {
          label: "Sintonia com a torcida",
          value: pct(sintonia),
          sub: `${Math.round(sintonia * 11)} de 11 iguais à torcida`,
        }
      : null,
    shared.boldPick && boldPick
      ? {
          label: "Escolha ousada",
          value: shared.boldPick.name,
          sub: boldPick.rate > 0 ? `Só ${pct(boldPick.rate)} escalaram` : "Ninguém mais escalou",
        }
      : null,
  ].filter((stat): stat is { label: string; value: string; sub?: string } => stat !== null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader
        crumbs={[
          { label: "Início", href: "/" },
          { label: "Monte sua escalação", href: "/escalacao" },
          { label: "Escalação de um torcedor" },
        ]}
        label="Escalação de um torcedor"
        description={
          <>
            <span className="block font-semibold text-ink">{shared.matchLine}</span>
            {shared.details}
          </>
        }
      />

      <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:gap-14">
        <Pitch
          spots={shared.spots.map(({ slot, player }) => ({
            slot,
            player,
            captain: shared.captain?.id === player.id,
          }))}
        />

        <div className="flex flex-col justify-between gap-8">
          <dl className="divide-y divide-line border-y border-line">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-center justify-between gap-6 py-4 md:py-5">
                <dt className="text-sm text-muted">{stat.label}</dt>
                <dd className="text-right">
                  <span className="block font-display text-xl font-black leading-tight text-ink md:text-2xl">
                    {stat.value}
                  </span>
                  {stat.sub ? <span className="mt-0.5 block text-xs text-muted">{stat.sub}</span> : null}
                </dd>
              </div>
            ))}
          </dl>

          <section className="stripes border border-line px-5 py-6 md:px-7 md:py-8">
            <h2 className="display-title text-2xl text-ink md:text-3xl">
              {open ? "E você, quem colocaria em campo?" : "A votação deste jogo já fechou"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft md:text-base">
              {open
                ? "Monte a sua escalação, compare com a da torcida e compartilhe."
                : "Monte a escalação para o próximo jogo do Belo."}
            </p>
            <Link href="/escalacao" className="btn btn-solid mt-5 max-sm:w-full">
              <Shirt aria-hidden className="h-4 w-4" />
              Montar a minha
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
