import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowRight, ExternalLink, Info, Pencil, Plus } from "lucide-react";
import { requireAdminUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { TransferRowActions } from "@/components/admin/TransferRowActions";
import { TeamCrest } from "@/components/football/TeamCrest";
import { listTransfersForAdmin } from "@/lib/mercado/data";
import { clubTeam } from "@/lib/mercado/clubs";
import { POSITION_LABEL, kindLabel } from "@/lib/mercado/shared";
import { isSampleData } from "@/lib/football/mode";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Mercado da Bola" };

function formatDay(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export default async function AdminMercadoPage() {
  const user = await requireAdminUser();
  const { transfers, tableMissing } = await listTransfersForAdmin();
  const editable = isSupabaseConfigured() && !tableMissing;

  return (
    <AdminShell email={user.email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Mercado da Bola</h1>
          <p className="mt-1 text-sm text-muted">
            Chegadas e saídas do Belo. O status muda direto na lista; para o resto, abra a movimentação.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/mercado"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-accent"
          >
            Ver no site
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/mercado/novo"
            className="inline-flex items-center gap-2 rounded-sm bg-accent px-4 py-2.5 text-sm font-medium text-paper hover:bg-accent-dark"
          >
            <Plus className="h-4 w-4" />
            Nova movimentação
          </Link>
        </div>
      </div>

      {tableMissing ? (
        <p className="mt-6 flex items-start gap-2.5 border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink-soft">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            A tabela do mercado ainda não existe no banco. Rode o arquivo{" "}
            <code className="text-ink">supabase/migrations/0004_transfers.sql</code> no SQL Editor do Supabase e
            recarregue esta página.
            {isSampleData() ? " Enquanto isso, o site mostra movimentações de exemplo." : null}
          </span>
        </p>
      ) : null}
      {!isSupabaseConfigured() ? (
        <p className="mt-6 text-sm text-muted">Modo de exemplo: sem Supabase, nada é salvo.</p>
      ) : null}

      {transfers.length === 0 ? (
        <div className="mt-10 border border-dashed border-line px-6 py-12 text-center">
          <p className="text-ink">Nenhuma movimentação cadastrada ainda.</p>
          <p className="mt-1 text-sm text-muted">
            {isSampleData()
              ? "Enquanto a lista estiver vazia, a página pública mostra exemplos fictícios com aviso."
              : "Enquanto a lista estiver vazia, o bloco do Mercado não aparece no início do site."}
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {transfers.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
              <span
                className={cn(
                  "w-20 shrink-0 text-xs font-bold uppercase tracking-wide",
                  t.direction === "chegada" ? "text-accent" : "text-ink-soft",
                )}
              >
                {t.direction === "chegada" ? "↓ Chegada" : "↑ Saída"}
              </span>
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-semibold text-ink">{t.player_name}</p>
                <p className="text-xs text-muted">
                  {POSITION_LABEL[t.position]}
                  {t.age ? ` · ${t.age} anos` : ""} · {kindLabel(t.direction, t.kind)} · {formatDay(t.happened_on)} ·
                  Temporada {t.season}
                </p>
              </div>
              <div className="flex min-w-0 basis-80 items-center gap-2 text-sm text-ink-soft">
                <TeamCrest team={clubTeam(t.from_club)} size="xs" />
                <span className="truncate">{t.from_club}</span>
                <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-muted" />
                <TeamCrest team={clubTeam(t.to_club)} size="xs" />
                <span className="truncate">{t.to_club}</span>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <TransferRowActions id={t.id} name={t.player_name} status={t.status} disabled={!editable} />
                <Link
                  href={`/admin/mercado/${t.id}`}
                  aria-label={`Editar a movimentação de ${t.player_name}`}
                  className="flex h-8 w-8 items-center justify-center self-start rounded-sm text-ink-soft hover:bg-paper-muted hover:text-accent"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
