import type { Metadata } from "next";
import { ExternalLink, Info } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DeletePoll } from "@/components/admin/arquibancada/DeletePoll";
import { PollForm } from "@/components/admin/arquibancada/PollForm";
import { Stand } from "@/components/arquibancada/Stand";
import { CopyButton } from "@/components/ui/CopyButton";
import Link from "@/components/ui/SiteLink";
import { getPolls } from "@/lib/arquibancada/data";
import { ranking, totalOf, type Poll } from "@/lib/arquibancada/shared";
import { requireAdminUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Arquibancada" };

/** O resultado pronto para colar numa notícia ou legenda. */
const asText = (poll: Poll) =>
  [
    poll.question,
    ...ranking(poll).map((row) => `${row.percent}% ${row.label}`),
    `${totalOf(poll.counts)} votos na Arquibancada do Central do Belo.`,
  ].join("\n");

export default async function AdminArquibancadaPage() {
  const user = await requireAdminUser();
  const polls = await getPolls();

  return (
    <AdminShell email={user.email}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-ink">Arquibancada</h1>
          <p className="mt-2 text-ink-soft">
            A pergunta da semana. Ao abrir uma nova, a anterior fecha sozinha e o resultado dela continua na página.
          </p>
        </div>
        <Link href="/arquibancada" target="_blank" className="inline-flex items-center gap-1.5 py-2 text-sm text-ink-soft hover:text-accent">
          Ver no site
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      {polls === null ? (
        <p className="mt-6 flex items-start gap-2.5 border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink-soft">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            Falta um passo para liberar esta página: rode o arquivo{" "}
            <code className="text-ink">supabase/migrations/0008_arquibancada.sql</code> no SQL Editor do Supabase e recarregue.
          </span>
        </p>
      ) : (
        <>
          <PollForm />
          <ul className="mt-10 space-y-8">
            {polls.map((poll, i) => (
              <li key={poll.id} className="border border-line p-4 md:p-6">
                <p className="text-sm font-semibold text-ink-soft">{i === 0 ? "Aberta agora" : "Encerrada"}</p>
                <h2 className="mt-1 text-xl font-bold text-ink">{poll.question}</h2>
                <Stand poll={poll} className="mt-5 max-w-2xl" />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <CopyButton text={asText(poll)} label="Copiar resultado" done="Copiado" className="btn btn-line" />
                  <DeletePoll id={poll.id} question={poll.question} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </AdminShell>
  );
}
