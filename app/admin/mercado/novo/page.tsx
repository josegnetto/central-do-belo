import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { TransferForm } from "@/components/admin/TransferForm";
import { listTransfersForAdmin } from "@/lib/mercado/data";
import { transferFormOptions } from "@/lib/mercado/admin-options";

export const metadata: Metadata = { title: "Nova movimentação" };

export default async function NewTransferPage() {
  const user = await requireAdminUser();
  const { transfers } = await listTransfersForAdmin();
  const options = await transferFormOptions(transfers);

  return (
    <AdminShell email={user.email}>
      <h1 className="mb-6 text-2xl font-bold text-ink">Nova movimentação</h1>
      <TransferForm {...options} />
    </AdminShell>
  );
}
