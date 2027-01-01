import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { requireAdminUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { getReport, type Ranking, type Report } from "@/lib/relatorio/data";

export const metadata: Metadata = { title: "Relatório" };

const DAY = 86_400_000;
const num = (n: number, digits = 0) => n.toLocaleString("pt-BR", { maximumFractionDigits: digits });
const date = (ms: number, options: Intl.DateTimeFormatOptions) =>
  new Date(ms).toLocaleDateString("pt-BR", { timeZone: "UTC", ...options });
// O relógio de João Pessoa.
const clock = (ms: number, options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" }) =>
  new Date(ms).toLocaleTimeString("pt-BR", { timeZone: "America/Fortaleza", ...options });
const dayMonth = (ms: number) => date(ms, { day: "2-digit", month: "2-digit" });
const delta = (now: number, past: number) =>
  past
    ? `${now >= past ? "▲" : "▼"} ${num(Math.abs((now / past - 1) * 100))}% (antes: ${num(past)})`
    : "sem semana anterior para comparar";

function Card({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 border border-line bg-paper p-5", wide && "md:col-span-2")}>
      <h2 className="mb-4 text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Tile({ title, value, note }: { title: string; value: number; note: string }) {
  return (
    <div className="border border-line bg-paper p-4">
      <p className="text-sm text-ink-soft">{title}</p>
      <p className="text-3xl font-bold tabular-nums text-ink">{num(value)}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  );
}

function Bars({ rows, unit }: { rows: Ranking; unit: string }) {
  if (rows.length === 0) return <p className="text-sm text-muted">Sem dados neste período.</p>;
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <>
      <ul className="space-y-2.5">
        {rows.map(([name, count], i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-3 text-sm">
            <span className="truncate text-ink" title={name}>
              {name}
            </span>
            <span aria-hidden className="h-3 rounded-sm bg-white/5">
              <span className="block h-full rounded-sm bg-accent" style={{ width: `${(count / max) * 100}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums text-ink">{num(count)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">{unit}</p>
    </>
  );
}

function Days({ from, now, past }: { from: number; now: number[]; past: number[] }) {
  const max = Math.max(1, ...now, ...past);
  const bar = (value: number, color: string) => (
    <span className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
      <span className="text-xs tabular-nums text-ink">{num(value)}</span>
      <span className={cn("w-full max-w-10 rounded-t-sm", color)} style={{ height: `${(value / max) * 85}%` }} />
    </span>
  );
  return (
    <>
      <ol className="flex h-48 gap-2 md:gap-5">
        {now.map((value, i) => (
          <li key={i} className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-h-0 flex-1 gap-0.5 border-b border-line">
              <span className="sr-only">Semana anterior e atual:</span>
              {bar(past[i], "bg-white/25")}
              {bar(value, "bg-accent")}
            </span>
            <span className="pt-1 text-center text-xs text-muted">{date(from + i * DAY, { weekday: "short" })}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-accent" /> Esta semana
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-white/25" /> Semana anterior
        </span>
      </p>
    </>
  );
}

function Gauge({ title, value, shown, good, bad, help }: {
  title: string;
  value: number;
  shown: string;
  good: number;
  bad: number;
  help: string;
}) {
  const level =
    value <= good
      ? { label: "✓ Bom", text: "text-[#0ca30c]", fill: "bg-[#0ca30c]" }
      : value <= bad
        ? { label: "! Atenção", text: "text-[#fab219]", fill: "bg-[#fab219]" }
        : { label: "✕ Ruim", text: "text-accent", fill: "bg-accent" };
  const max = Math.max(bad * 1.4, value);
  return (
    <div>
      <p className="text-sm text-ink-soft">{title}</p>
      <p className="mt-1">
        <span className="text-2xl font-bold tabular-nums text-ink">{shown}</span>{" "}
        <span className={cn("text-sm font-semibold", level.text)}>{level.label}</span>
      </p>
      <div aria-hidden className="relative mt-2 h-3 rounded-sm bg-white/5">
        <div className={cn("h-full rounded-sm", level.fill)} style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }} />
        <div className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${(good / max) * 100}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">{help}</p>
    </div>
  );
}

function notes({ traffic, posts, photos, squad }: Report): string[] {
  const list: string[] = [];
  if (traffic) {
    const outside = traffic.sources.reduce((n, [, count]) => n + count, 0);
    const instagram = traffic.sources.find(([name]) => name === "Instagram")?.[1] ?? 0;
    if (instagram && instagram / outside >= 0.2) {
      list.push(`O Instagram trouxe ${num((instagram / outside) * 100)}% das entradas: vale postar o link das matérias e dos jogos lá.`);
    }
    if (traffic.errors) list.push(`${num(traffic.errors)} respostas com erro no servidor.`);
    const lcp = (traffic.vitals?.largestContentfulPaintP75 ?? 0) / 1e6;
    if (lcp > 2.5) list.push(`A página demora ${num(lcp, 1)} s para mostrar o principal (o ideal é até 2,5 s).`);
    if (traffic.cpuTypical > 10) {
      list.push(`O processamento típico do servidor (${num(traffic.cpuTypical)} ms) passa dos 10 ms do plano gratuito.`);
    }
    if (traffic.peak > 70_000) list.push(`O dia mais cheio usou ${num(traffic.peak)} das 100.000 chamadas gratuitas.`);
  }
  if (!posts) list.push("Nenhuma matéria publicada na semana.");
  if (photos < squad) list.push(`Faltam fotos de ${squad - photos} dos ${squad} jogadores do elenco.`);
  return list;
}

function Hours({ rows }: { rows: { at: number; views: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <>
      <ol className="flex h-28 items-end gap-0.5 border-b border-line">
        {rows.map(({ at, views }) => {
          const label = `${clock(at, { hour: "2-digit" })}h: ${num(views)} páginas`;
          return (
            <li key={at} title={label} className="flex h-full min-w-0 flex-1 items-end">
              <span className="sr-only">{label}</span>
              <span aria-hidden className="w-full rounded-t-sm bg-accent" style={{ height: `${(views / max) * 100}%` }} />
            </li>
          );
        })}
      </ol>
      <p className="mt-1 flex justify-between text-xs text-muted">
        <span>há 24 horas</span>
        <span>pico: {num(max)} por hora</span>
        <span>agora</span>
      </p>
    </>
  );
}

/** O que fazer enquanto a chave de leitura não está no servidor. */
function MissingToken({ diagnosis }: { diagnosis: Report["diagnosis"] }) {
  return (
    <section className="mt-6 border border-line bg-paper p-5 text-sm text-ink-soft">
      <h2 className="text-lg font-bold text-ink">Falta a chave para ler os acessos</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>
          Na Cloudflare, em <strong className="text-ink">My Profile → API Tokens → Create Token → Custom token</strong>,
          dê só as permissões de leitura <strong className="text-ink">Account Analytics</strong> e{" "}
          <strong className="text-ink">Zone Analytics</strong>.
        </li>
        <li>
          No projeto do site, em <strong className="text-ink">Settings → Variables and Secrets → Add</strong>, crie um{" "}
          <strong className="text-ink">Secret</strong> chamado <code className="text-ink">CF_ANALYTICS_TOKEN</code> com
          esse valor e salve.
        </li>
        <li>Recarregue esta página.</li>
      </ol>
      {diagnosis ? (
        <p className="mt-4 break-words border-t border-line pt-3 text-xs text-muted">
          Diagnóstico: CF_ANALYTICS_TOKEN {diagnosis.empty ? "chegou vazio" : "não chegou ao site"}. Chaves recebidas (só
          os nomes): {diagnosis.names.join(", ") || "nenhuma"}.
        </p>
      ) : null}
    </section>
  );
}

export default async function AdminRelatorioPage() {
  const user = await requireAdminUser();
  const report = await getReport();
  const { week, traffic, games, posts, pastPosts, lastPost, photos, squad } = report;
  const warnings = notes(report);
  const vitals = traffic?.vitals;

  return (
    <AdminShell email={user.email}>
      <h1 className="text-2xl font-bold text-ink">Relatório</h1>
      <AutoRefresh updatedAt={clock(week.to)} />
      <p className="mt-1 text-sm text-muted">
        De {dayMonth(week.from)} até agora, contra o mesmo trecho da semana anterior.
      </p>

      {traffic ? (
        <section aria-label="Agora" className="mt-6 grid gap-3 md:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1fr)]">
          <Tile title="Agora" value={traffic.online} note="páginas abertas nos últimos 30 minutos" />
          <Card title="Sendo vistas agora">
            <Bars rows={traffic.onlinePages} unit="últimos 30 minutos" />
          </Card>
          <Card title="Últimas 24 horas">
            <Hours rows={traffic.hours} />
          </Card>
        </section>
      ) : null}

      {report.missingToken ? <MissingToken diagnosis={report.diagnosis} /> : null}
      {report.error ? (
        <p role="alert" className="mt-6 border border-accent p-4 text-sm text-ink">
          A Cloudflare não respondeu com os acessos ({report.error}). Confira a chave CF_ANALYTICS_TOKEN ou tente de novo.
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {traffic ? (
          <>
            <Tile title="Visitas" value={traffic.visits} note={delta(traffic.visits, traffic.pastVisits)} />
            <Tile title="Páginas vistas" value={traffic.views} note={delta(traffic.views, traffic.pastViews)} />
            <Tile title="Erros do servidor" value={traffic.errors} note="respostas com falha na semana" />
          </>
        ) : null}
        <Tile title="Matérias publicadas" value={posts} note={`${num(pastPosts)} na semana anterior`} />
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Card title="Pontos de atenção" wide>
          {warnings.length ? (
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
              {warnings.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nada a destacar.</p>
          )}
        </Card>

        {traffic ? (
          <>
            <Card title="Visitas por dia" wide>
              <Days from={week.from} now={traffic.days} past={traffic.pastDays} />
            </Card>
            <Card title="De onde vieram">
              <Bars rows={traffic.sources} unit="páginas abertas ao chegar de fora" />
            </Card>
            <Card title="Páginas mais abertas">
              <Bars rows={traffic.pages} unit="páginas vistas" />
            </Card>
            <Card title="Aparelhos">
              <Bars rows={traffic.devices} unit="páginas vistas" />
            </Card>
            <Card title="Países">
              <Bars rows={traffic.countries} unit="páginas vistas" />
            </Card>
            <Card title="Velocidade sentida pelo visitante" wide>
              {vitals ? (
                <div className="grid gap-6 sm:grid-cols-3">
                  <Gauge title="Aparecer o principal" value={vitals.largestContentfulPaintP75 / 1e6} shown={`${num(vitals.largestContentfulPaintP75 / 1e6, 1)} s`} good={2.5} bad={4} help="bom até 2,5 s, em 75% das visitas" />
                  <Gauge title="Responder ao toque" value={vitals.interactionToNextPaintP75 / 1000} shown={`${num(vitals.interactionToNextPaintP75 / 1000)} ms`} good={200} bad={500} help="bom até 200 ms" />
                  <Gauge title="Tela pulando" value={vitals.cumulativeLayoutShiftP75} shown={num(vitals.cumulativeLayoutShiftP75, 2)} good={0.1} bad={0.25} help="bom até 0,1" />
                </div>
              ) : (
                <p className="text-sm text-muted">Sem medições nesta semana.</p>
              )}
            </Card>
            <Card title="Limites do plano gratuito" wide>
              <div className="grid gap-6 sm:grid-cols-3">
                <Gauge title="Chamadas no dia mais cheio" value={traffic.peak} shown={num(traffic.peak)} good={70_000} bad={100_000} help="limite de 100.000 por dia" />
                <Gauge title="Processamento típico" value={traffic.cpuTypical} shown={`${num(traffic.cpuTypical)} ms`} good={10} bad={50} help="limite de 10 ms por visita (inclui robôs)" />
                <Gauge title="Nos casos pesados" value={traffic.cpuHeavy} shown={`${num(traffic.cpuHeavy)} ms`} good={10} bad={50} help="1 em cada 100 chamadas passa disto" />
              </div>
            </Card>
          </>
        ) : null}

        <Card title="Votos na escalação da torcida">
          <Bars rows={games} unit="votos por jogo, desde a abertura" />
        </Card>
        <Card title="Bastidores">
          <Bars rows={[["Jogadores com foto", photos], ["Jogadores no elenco", squad]]} unit={`Última matéria: ${lastPost ? new Date(lastPost).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" }) : "nenhuma"}`} />
        </Card>
      </div>
    </AdminShell>
  );
}
