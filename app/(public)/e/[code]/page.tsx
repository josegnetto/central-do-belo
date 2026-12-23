import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ArrowRight, Shirt } from "lucide-react";
import { Pitch } from "@/components/lineup/Pitch";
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
 * capitão e os 11, do gol ao ataque. A imagem com o time desenhado era gerada
 * no servidor, mas o gerador sozinho passava o Worker do limite de 3 MB do
 * plano gratuito da Cloudflare; com o plano pago, dá para trazê-la de volta.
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
  const stats = [
    { label: "Formação", value: shared.lineup.formation, sub: `Perfil ${shared.insights.profile.toLowerCase()}` },
    shared.insights.sintonia !== null
      ? {
          label: "Sintonia com a torcida",
          value: pct(shared.insights.sintonia),
          sub: `${Math.round(shared.insights.sintonia * 11)} de 11 iguais à torcida`,
        }
      : null,
    { label: "Capitão", value: shared.captain?.name ?? "Sem capitão" },
    shared.boldPick && shared.insights.boldPick
      ? { label: "Escolha ousada", value: shared.boldPick.name, sub: `Só ${pct(shared.insights.boldPick.rate)} escalaram` }
      : null,
  ].filter((stat): stat is { label: string; value: string; sub?: string } => stat !== null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      <p className="kicker text-accent">Escalação de um torcedor</p>
      <h1 className="display-title mt-2 text-3xl text-ink md:text-5xl">{shared.matchLine}</h1>
      <p className="mt-2 text-sm text-muted">{shared.details}</p>

      <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,26rem)_1fr]">
        <Pitch
          spots={shared.spots.map(({ slot, player }) => ({
            slot,
            player: { name: player.name, number: player.number },
            captain: shared.captain?.id === player.id,
          }))}
        />

        <div className="flex flex-col">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7">
            {stats.map((stat) => (
              <div key={stat.label} className="border-l-2 border-accent pl-4">
                <dt className="text-xs font-semibold text-muted">{stat.label}</dt>
                <dd className="mt-1 font-display text-2xl font-black text-ink md:text-3xl">{stat.value}</dd>
                {stat.sub ? <dd className="mt-0.5 text-xs text-muted">{stat.sub}</dd> : null}
              </div>
            ))}
          </dl>

          <div className="mt-10 border border-accent-deep bg-accent-deep/15 p-5">
            <p className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Shirt aria-hidden className="h-5 w-5 text-accent" />
              {open ? "E você, quem colocaria em campo?" : "A votação deste jogo já fechou"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {open
                ? "Monte a sua escalação, compare com a da torcida e compartilhe."
                : "Monte a escalação para o próximo jogo do Belo."}
            </p>
            <Link
              href="/escalacao"
              className="kicker group mt-4 inline-flex items-center gap-2 bg-accent-deep px-5 py-3 text-white transition-colors hover:bg-accent"
            >
              Monte a sua
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
