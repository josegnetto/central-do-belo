import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SheetEditor } from "@/components/admin/estatisticas/SheetEditor";
import { requireAdminUser } from "@/lib/auth";
import { getSheets } from "@/lib/estatisticas/data";
import { APP_TIME_ZONE } from "@/lib/format";

export const metadata: Metadata = { title: "Planilha de estatísticas" };

export default async function PlanilhaPage({ searchParams }: { searchParams: Promise<{ folha?: string }> }) {
  const user = await requireAdminUser();
  const [{ folha }, { sheets, editable }] = await Promise.all([searchParams, getSheets()]);
  const totals = sheets.filter((s) => s.fixture_id === null);
  const sheet = totals.find((s) => s.id === folha) ?? null;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(new Date());

  return (
    <AdminShell email={user.email}>
      <Link
        href="/admin/estatisticas"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-accent"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" />
        Estatísticas
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">{sheet ? `Corrigir ${sheet.title}` : "Colar planilha"}</h1>
      <SheetEditor
        key={sheet?.id ?? "nova"}
        sheet={sheet}
        existing={totals.map((s) => ({ season: s.season, competition: s.competition }))}
        today={today}
        editable={editable}
      />
    </AdminShell>
  );
}
