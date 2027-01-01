import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { Check as CheckIcon, CircleAlert, X } from "lucide-react";
import { requireAdminUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { CopyReport } from "@/components/admin/CopyReport";
import { formatMatchDay, isSampleData, kickoffTime, statusNote, type Fixture } from "@/lib/football";
import { inspectApi, reportText, type Check } from "@/lib/football/api/diagnostico";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Dados da API" };

const LEVEL: Record<Check["level"], { label: string; Icon: typeof CheckIcon; tone: string }> = {
  ok: { label: "Certo", Icon: CheckIcon, tone: "border-line text-ink" },
  aviso: { label: "Atenção", Icon: CircleAlert, tone: "border-line text-muted" },
  erro: { label: "Erro", Icon: X, tone: "border-accent bg-accent text-paper" },
};

function CheckRow({ check }: { check: Check }) {
  const { label, Icon, tone } = LEVEL[check.level];
  return (
    <li className="flex gap-4 py-4">
      <span className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border", tone)}>
        <Icon aria-hidden className="h-3.5 w-3.5" />
        <span className="sr-only">{label}:</span>
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-ink">{check.title}</p>
        <p className="mt-0.5 text-sm text-ink-soft">{check.detail}</p>
        {check.help ? <p className="mt-1 text-sm text-muted">{check.help}</p> : null}
      </div>
    </li>
  );
}

/** O que fazer enquanto a chave não está no servidor. */
function HowToConnect() {
  return (
    <section className="mt-8 border border-line bg-paper p-5 md:p-6">
      <h2 className="text-lg font-bold text-ink">Falta a chave da API</h2>
      <p className="mt-1 text-sm text-ink-soft">
        O site está com dados de exemplo. Assim que a chave estiver no servidor, eles somem e entram os de verdade.
      </p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-ink-soft">
        <li>Contrate um plano pago na API-Football e copie a chave no painel de lá.</li>
        <li>
          No painel da Cloudflare: <strong className="text-ink">Workers &amp; Pages</strong>, o projeto do site,{" "}
          <strong className="text-ink">Settings</strong>, <strong className="text-ink">Variables and Secrets</strong>,{" "}
          <strong className="text-ink">Add</strong>.
        </li>
        <li>
          Tipo <strong className="text-ink">Secret</strong>, nome{" "}
          <code className="text-ink">API_FOOTBALL_KEY</code>, a chave no valor, e{" "}
          <strong className="text-ink">Deploy</strong>.
        </li>
        <li>Recarregue esta página: ela passa a conferir tudo o que a API manda.</li>
      </ol>
      <p className="mt-4 text-sm text-muted">
        A chave nunca vai em mensagem, no código nem em variável que comece com NEXT_PUBLIC_. O passo a passo completo
        está em docs/ligar-a-api.md.
      </p>
    </section>
  );
}

function matchResult(fixture: Fixture): string {
  if (fixture.homeGoals !== null) return `${fixture.homeGoals} × ${fixture.awayGoals}`;
  return statusNote(fixture) ?? kickoffTime(fixture);
}

const TH = "px-3 py-2.5 font-medium";
const TD = "px-3 py-2.5";

export default async function AdminDadosPage() {
  const user = await requireAdminUser();
  const report = isSampleData() ? null : await inspectApi();

  return (
    <AdminShell email={user.email}>
      <h1 className="text-2xl font-bold text-ink">Dados da API</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        O que a API-Football está mandando para o site, conferido agora no servidor. A chave não aparece aqui.
      </p>

      {report ? (
        <>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {report.checks.map((check) => (
              <CheckRow key={check.title} check={check} />
            ))}
          </ul>

          <section className="mt-10">
            <h2 className="text-lg font-bold text-ink">Relatório</h2>
            <p className="mb-4 mt-1 text-sm text-muted">
              Tudo desta página em texto, com os números de cada jogo e jogador, para mandar a quem mexe no código.
            </p>
            <CopyReport text={reportText(report)} />
          </section>

          {report.fixtures.length > 0 ? (
            <section className="mt-10">
              <h2 className="text-lg font-bold text-ink">Jogos ({report.fixtures.length})</h2>
              <div className="mt-3 overflow-x-auto border border-line bg-paper">
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <thead className="border-b border-line text-xs text-muted">
                    <tr>
                      <th className={TH}>Data</th>
                      <th className={TH}>Jogo</th>
                      <th className={TH}>Competição</th>
                      <th className={TH}>Placar ou hora</th>
                      <th className={TH}>Número na API</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {report.fixtures.map((f) => (
                      <tr key={f.id}>
                        <td className={cn(TD, "whitespace-nowrap text-ink-soft")}>{formatMatchDay(f.kickoff)}</td>
                        <td className={TD}>
                          <Link href={`/jogo/${f.id}`} className="text-ink hover:text-accent">
                            {f.home.name} × {f.away.name}
                          </Link>
                        </td>
                        <td className={cn(TD, "text-ink-soft")}>
                          {[f.competition.shortName, f.season, f.round].filter(Boolean).join(" · ")}
                        </td>
                        <td className={cn(TD, "whitespace-nowrap text-ink-soft")}>{matchResult(f)}</td>
                        <td className={cn(TD, "text-muted tabular-nums")}>{f.apiId ?? "cadastrado à mão"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {report.squad.length > 0 ? (
            <section className="mt-10">
              <h2 className="text-lg font-bold text-ink">Elenco na API ({report.squad.length})</h2>
              <ul className="mt-3 grid gap-x-6 border-y border-line text-sm sm:grid-cols-2 lg:grid-cols-3">
                {report.squad.map((p) => (
                  <li key={p.id} className="flex items-baseline gap-3 py-2">
                    <span className="w-6 text-right font-display font-bold text-ink tabular-nums">{p.number}</span>
                    <span className="min-w-0 flex-1 truncate text-ink-soft">{p.name}</span>
                    <span className="text-xs text-muted">{p.position}</span>
                    <span className="text-xs text-muted tabular-nums">{p.id}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <HowToConnect />
      )}
    </AdminShell>
  );
}
