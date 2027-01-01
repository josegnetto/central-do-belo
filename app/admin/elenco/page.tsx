import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ExternalLink, Info } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SquadManager } from "@/components/admin/elenco/SquadManager";
import { requireAdminUser } from "@/lib/auth";
import { getSquadForAdmin } from "@/lib/elenco/data";
import { normalize } from "@/lib/football/text";
import { builtInPhoto } from "@/lib/mercado/fotos";
import { listTransfersForAdmin } from "@/lib/mercado/data";

export const metadata: Metadata = { title: "Elenco" };

export default async function AdminElencoPage() {
  const user = await requireAdminUser();
  const { players, editable, tableMissing } = await getSquadForAdmin();

  // Quem saiu pelo Mercado sem nunca ter estado na lista: aparece lá no site, mas não tem onde receber foto.
  const listed = new Set(players.map((p) => normalize(p.name)));
  const { transfers } = await listTransfersForAdmin();
  const unlisted = new Map(
    transfers
      .filter((t) => t.direction === "saida" && !listed.has(normalize(t.player_name)) && !builtInPhoto(t.player_name))
      .map((t) => [normalize(t.player_name), { name: t.player_name, position: t.position }]),
  );

  return (
    <AdminShell email={user.email}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-ink">Elenco</h1>
          <p className="mt-2 text-ink-soft">
            Quem está no Belo hoje. Toque no círculo para pôr a foto e escreva o número da camisa na caixinha: tudo é
            salvo na hora e aparece no site em poucos minutos.
          </p>
          <p className="mt-2 text-sm text-muted">
            Ninguém daqui aparece como contratação. Quem chegar ou sair de agora em diante vai no{" "}
            <Link href="/admin/mercado" className="text-ink underline hover:text-accent">
              Mercado da Bola
            </Link>
            , e o elenco muda junto.
          </p>
        </div>
        <Link
          href="/escalacao"
          target="_blank"
          className="inline-flex items-center gap-1.5 py-2 text-sm text-ink-soft hover:text-accent"
        >
          Ver no site
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      {tableMissing ? (
        <p className="mt-6 flex items-start gap-2.5 border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink-soft">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            Falta um passo para liberar esta página: rode o arquivo{" "}
            <code className="text-ink">supabase/migrations/0005_squad.sql</code> no SQL Editor do Supabase e recarregue.
            Enquanto isso, o site usa os nomes abaixo.
          </span>
        </p>
      ) : !editable ? (
        <p className="mt-6 text-sm text-muted">Modo de exemplo: sem Supabase, nada é salvo.</p>
      ) : null}

      <SquadManager players={players} unlisted={[...unlisted.values()]} editable={editable} />
    </AdminShell>
  );
}
