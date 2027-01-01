import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { TransferForm } from "@/components/admin/TransferForm";
import { getTransferForAdmin, listTransfersForAdmin } from "@/lib/mercado/data";
import { transferFormOptions } from "@/lib/mercado/admin-options";

export const metadata: Metadata = { title: "Editar movimentação" };

export default async function EditTransferPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdminUser();
  const { id } = await params;
  const [transfer, { transfers }] = await Promise.all([getTransferForAdmin(id), listTransfersForAdmin()]);
  if (!transfer) notFound();
  const options = await transferFormOptions(transfers);

  return (
    <AdminShell email={user.email}>
      <h1 className="mb-6 text-2xl font-bold text-ink">Editar movimentação</h1>
      <TransferForm transfer={transfer} {...options} />
    </AdminShell>
  );
}
