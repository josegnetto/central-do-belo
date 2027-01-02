import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getFixtures } from "@/lib/football";
import type { Fixture } from "@/lib/football/types";
import { createClient } from "@/lib/supabase/server";
import { DAILY_REQUESTS, HEALTH, healthLevel } from "./saude";

/**
 * Os números da página "Relatório" do painel: acessos e desempenho, pela
 * Cloudflare, e conteúdo e torcida, pelo banco. Sete dias contando hoje, até
 * agora, contra o mesmo trecho da semana anterior (dias de João Pessoa). A Cloudflare
 * leva alguns minutos para registrar cada visita. O relatório de segunda
 * (scripts/relatorio-semanal.mjs) usa só dias fechados.
 */

// Identificadores públicos do site na Cloudflare; quem dá acesso é o segredo.
const ZONE = "6ff824d11edaf02774cdb0f1b7f852c8";
const ACCOUNT = "012c3abfcd4fa052d88694bafbd2f349";
const DAY = 86_400_000;
const HOUR = 3_600_000;
// João Pessoa fica 3 horas atrás do UTC, o ano todo (sem horário de verão).
const LOCAL = 3 * HOUR;

type Period = { from: number; to: number };
export type Ranking = [name: string, count: number][];

const iso = (ms: number) => new Date(ms).toISOString();
const span = (p: Period) => `datetime_geq:"${iso(p.from)}",datetime_lt:"${iso(p.to)}"`;
// Não contam como visitante: o navegador dos testes automáticos e quem está no painel.
const visitors = (p: Period) => `${span(p)},userAgentBrowser_neq:"ChromeHeadless",requestPath_notlike:"/admin%"`;

const PAGES: Record<string, string> = {
  "/": "Início",
  "/mercado": "Mercado",
  "/calendario": "Calendário",
  "/tabela": "Tabela",
  "/estatisticas": "Estatísticas",
  "/escalacao": "Escalação",
  "/minigames": "Minigames",
  "/minigames/quem-e-o-jogador": "Quem é o jogador?",
  "/minigames/penalti": "Pênalti",
  "/minigames/mais-ou-menos": "Mais ou menos",
  "/minigames/escalacao-historica": "Escalação histórica",
  "/historia": "História do Belo",
  "/arquibancada": "Arquibancada",
  "/onde-anda": "Onde Anda?",
  "/belo-de-a-a-z": "Belo de A a Z",
  "/noticias": "Notícias",
  "/raio-x-pre-jogo": "Raio-X Pré-Jogo",
  "/analise-pos-jogo": "Análise Pós-Jogo",
  "/contratacoes": "Contratações",
  "/busca": "Busca",
  "/contato": "Contato",
  "/sobre": "Sobre",
};
const SOURCES: [RegExp, string][] = [
  [/instagram/, "Instagram"],
  [/google/, "Google"],
  [/facebook/, "Facebook"],
  [/bing/, "Bing"],
  [/whatsapp|wa\.me/, "WhatsApp"],
  [/(^|\.)(t\.co|x\.com)$|twitter/, "X (Twitter)"],
];
const DEVICES: Record<string, string> = { mobile: "Celular", desktop: "Computador", tablet: "Tablet" };
const COUNTRIES: Record<string, string> = { BR: "Brasil", US: "Estados Unidos", PT: "Portugal", CA: "Canadá" };

const sourceName = (host: string) => {
  if (host === "centraldobelo.com.br") return null;
  if (!host) return "Direto";
  return SOURCES.find(([re]) => re.test(host))?.[1] ?? host;
};

interface Pageload {
  count: number;
  sum: { visits: number };
  dimensions: Record<string, string>;
}
interface WorkerDay {
  sum: { requests: number };
}
interface ZoneDay {
  sum: { responseStatusMap: { edgeResponseStatus: number; requests: number }[] };
}
export interface Vitals {
  largestContentfulPaintP75: number;
  interactionToNextPaintP75: number;
  cumulativeLayoutShiftP75: number;
}

/** Uma consulta só, com tudo: a página gasta o mínimo de chamadas. */
async function cloudflare(token: string, week: Period, before: Period) {
  const online = { from: week.to - 30 * 60_000, to: week.to };
  const rum = (alias: string, p: Period, dimension = "", limit = 12) =>
    `${alias}:rumPageloadEventsAdaptiveGroups(limit:${limit},filter:{${visitors(p)}},orderBy:[count_DESC]){count sum{visits}${dimension && ` dimensions{${dimension}}`}}`;
  const query = `{viewer{
    accounts(filter:{accountTag:"${ACCOUNT}"}){
      total:${rum("t", week).slice(2)}
      past:${rum("p", before).slice(2)}
      pages:${rum("a", week, "requestPath", 40).slice(2)}
      sources:${rum("s", week, "refererHost").slice(2)}
      devices:${rum("v", week, "deviceType").slice(2)}
      countries:${rum("c", week, "countryName").slice(2)}
      online:${rum("o", online, "requestPath").slice(2)}
      hours:${rum("h", week, "datetimeHour", 200).slice(2)}
      vitals:rumWebVitalsEventsAdaptiveGroups(limit:1,filter:{${visitors(week)}}){quantiles{largestContentfulPaintP75 interactionToNextPaintP75 cumulativeLayoutShiftP75}}
      recent:workersInvocationsAdaptive(limit:1,filter:{${span({ from: week.to - DAY, to: week.to })},scriptName:"central-do-belo"}){quantiles{cpuTimeP50}}
      failures:workersInvocationsAdaptive(limit:20,filter:{${span(week)},scriptName:"central-do-belo",status_notin:["success","clientDisconnected"]},orderBy:[datetimeHour_DESC]){sum{errors} dimensions{datetimeHour}}
      worker:workersInvocationsAdaptive(limit:10,filter:{${span(week)},scriptName:"central-do-belo"}){sum{requests} dimensions{date}}
    }
    zones(filter:{zoneTag:"${ZONE}"}){
      status:httpRequests1dGroups(limit:10,filter:{date_geq:"${iso(week.from).slice(0, 10)}",date_leq:"${iso(week.to).slice(0, 10)}"}){sum{responseStatusMap{edgeResponseStatus requests}}}
    }
  }}`;
  const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = await response.json();
  if (!response.ok || body.errors?.length) {
    throw new Error(body.errors?.[0]?.message ?? `resposta ${response.status}`);
  }
  const account = body.data.viewer.accounts[0] as {
    total: Pageload[];
    past: Pageload[];
    pages: Pageload[];
    sources: Pageload[];
    devices: Pageload[];
    countries: Pageload[];
    online: Pageload[];
    hours: Pageload[];
    vitals: { quantiles: Vitals }[];
    recent: { quantiles: { cpuTimeP50: number } }[];
    failures: { sum: { errors: number }; dimensions: { datetimeHour: string } }[];
    worker: WorkerDay[];
  };
  return { account, status: body.data.viewer.zones[0].status as ZoneDay[] };
}

function ranking(rows: Pageload[], dimension: string, label: (value: string) => string | null): Ranking {
  const sum = new Map<string, number>();
  for (const row of rows) {
    const name = label(row.dimensions[dimension]);
    if (name) sum.set(name, (sum.get(name) ?? 0) + row.count);
  }
  return [...sum].sort((a, b) => b[1] - a[1]).slice(0, 7);
}

async function content(week: Period, before: Period) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const published = () => supabase.from("posts").select("published_at, slug, title").eq("status", "published").lte("published_at", now);
  const [posts, squad, fixtures] = await Promise.all([
    published().order("published_at", { ascending: false }).limit(100),
    supabase.from("squad_players").select("photo_url").eq("active", true),
    getFixtures(),
  ]);
  const dates = (posts.data ?? []).map((post) => post.published_at!);
  const within = (p: Period) => dates.filter((d) => Date.parse(d) >= p.from && Date.parse(d) < p.to).length;
  // Os próximos jogos e os últimos: é neles que a torcida vota.
  const ahead = fixtures.findIndex((f) => f.status !== "finished");
  const start = Math.max(0, (ahead < 0 ? fixtures.length : ahead) - 3);
  const games: Ranking = await Promise.all(
    fixtures.slice(start, start + 6).map(async (f): Promise<[string, number]> => {
      const { data } = await supabase.rpc("fan_lineup_votes", { p_fixture_id: f.id });
      return [`${f.home.name} × ${f.away.name}`, data?.length ?? 0];
    }),
  );
  // Jogo e matéria aparecem pelo nome, não pelo endereço.
  const names = new Map<string, string>([
    ...fixtures.map((f): [string, string] => [`/jogo/${f.id}`, `Jogo: ${f.home.name} × ${f.away.name}`]),
    ...(posts.data ?? []).map((post): [string, string] => [`/noticias/${post.slug}`, post.title]),
  ]);
  return {
    names,
    posts: within(week),
    pastPosts: within(before),
    lastPost: dates[0] ?? null,
    games,
    squad: squad.data?.length ?? 0,
    photos: squad.data?.filter((p) => p.photo_url).length ?? 0,
  };
}

/**
 * O segredo vem por process.env ou, se faltar ali, direto do Worker. Sem ele, o
 * painel mostra o que chegou: só os NOMES das chaves, nunca os valores.
 */
function readToken() {
  let bindings: Record<string, unknown> = {};
  try {
    bindings = getCloudflareContext().env as unknown as Record<string, unknown>;
  } catch {
    // Na máquina de desenvolvimento não há Worker.
  }
  const raw = process.env.CF_ANALYTICS_TOKEN ?? bindings.CF_ANALYTICS_TOKEN;
  const token = typeof raw === "string" ? raw.trim() : "";
  const names = [...new Set([...Object.keys(bindings), ...Object.keys(process.env)])]
    .filter((name) => /CF_|ANALYTICS|TOKEN|FOOTBALL|VOTE/i.test(name))
    .sort()
    .map((name) => JSON.stringify(name));
  return { token, empty: raw !== undefined && !token, names };
}

type Access = Awaited<ReturnType<typeof cloudflare>>;

/** Hoje e os seis dias anteriores, e o mesmo trecho da semana passada. */
function periods() {
  const now = Date.now();
  const today = Math.floor((now - LOCAL) / DAY) * DAY + LOCAL;
  const week = { from: today - 6 * DAY, to: now };
  return { week, before: { from: week.from - 7 * DAY, to: now - 7 * DAY } };
}

function toTraffic(data: Access, week: Period, pageNames: Map<string, string>) {
  const { account, status } = data;
  const pageName = (path: string) => PAGES[path] ?? pageNames.get(path) ?? path.replace(/^\/noticias\//, "");
  // A mesma falha aparece nas duas contas (a do programa e a do endereço): vale a maior, não a soma.
  const failures = account.failures.filter((f) => f.sum.errors > 0);
  const errors = Math.max(
    failures.reduce((n, f) => n + f.sum.errors, 0),
    status
      .flatMap((day) => day.sum.responseStatusMap)
      .filter((c) => c.edgeResponseStatus >= 500)
      .reduce((n, c) => n + c.requests, 0),
  );
  const byHour = new Map(account.hours.map((r) => [Date.parse(r.dimensions.datetimeHour), r]));
  const firstHour = Math.floor(week.to / HOUR) * HOUR - 23 * HOUR;
  return {
    // Páginas abertas nos últimos 30 minutos.
    online: account.online.reduce((n, r) => n + r.count, 0),
    onlinePages: ranking(account.online, "requestPath", pageName),
    hours: Array.from({ length: 24 }, (_, i) => ({ at: firstHour + i * HOUR, views: byHour.get(firstHour + i * HOUR)?.count ?? 0 })),
    visits: account.total[0]?.sum.visits ?? 0,
    views: account.total[0]?.count ?? 0,
    pastVisits: account.past[0]?.sum.visits ?? 0,
    pastViews: account.past[0]?.count ?? 0,
    days: Array.from({ length: 7 }, (_, d) => {
      const at = week.from + d * DAY;
      const hours = Array.from({ length: 24 }, (_, h) => byHour.get(at + h * HOUR)?.sum.visits ?? 0);
      return { at, visits: hours.reduce((a, b) => a + b, 0) };
    }),
    pages: ranking(account.pages, "requestPath", pageName),
    sources: ranking(account.sources, "refererHost", sourceName),
    devices: ranking(account.devices, "deviceType", (d) => DEVICES[d] ?? d),
    countries: ranking(account.countries, "countryName", (c) => COUNTRIES[c] ?? c),
    vitals: account.vitals[0]?.quantiles ?? null,
    peak: Math.max(0, ...account.worker.map((r) => r.sum.requests)),
    // Das últimas 24 horas: a média da semana esconderia uma melhora (ou piora) de hoje.
    cpuTypical: (account.recent[0]?.quantiles.cpuTimeP50 ?? 0) / 1000,
    errors,
    lastError: failures[0] ? Date.parse(failures[0].dimensions.datetimeHour) : null,
  };
}

export type Report = Awaited<ReturnType<typeof getReport>>;

export async function getReport() {
  const { week, before } = periods();
  const { token, empty, names } = readToken();

  const [access, { names: pageNames, ...site }] = await Promise.all([
    token
      ? cloudflare(token, week, before).then(
          (data) => ({ data, error: null }),
          (error: Error) => ({ data: null, error: error.message }),
        )
      : { data: null, error: null },
    content(week, before),
  ]);

  let traffic = null;
  if (access.data) {
    traffic = toTraffic(access.data, week, pageNames);
  }
  return { week, traffic, missingToken: !token, diagnosis: token ? null : { empty, names }, error: access.error, ...site };
}

/** O site recebe escalações desde dezembro de 2026: jogo anterior não tem nenhuma. */
const FIRST_LINEUPS = Date.UTC(2026, 11, 1);

/**
 * Quantas escalações a torcida já enviou, somando os jogos. Só a contagem vem do
 * banco. No máximo 30 jogos (os mais novos): o plano gratuito da Cloudflare limita
 * as consultas de cada pedido. Se uma falhar, null: melhor sem número do que errado.
 */
async function countLineups(supabase: Awaited<ReturnType<typeof createClient>>, fixtures: Fixture[]) {
  const games = fixtures.filter((f) => Date.parse(f.kickoff) >= FIRST_LINEUPS);
  const ahead = games.filter((f) => f.status !== "finished").slice(0, 6);
  const played = games.filter((f) => f.status === "finished").slice(-24);
  const counts = await Promise.all(
    [...played, ...ahead].map(async (f) => {
      const { count, error } = await supabase.rpc("fan_lineup_votes", { p_fixture_id: f.id }, { count: "exact", head: true });
      return error ? null : count;
    }),
  );
  return counts.reduce<number | null>((sum, n) => (sum === null || n === null ? null : sum + n), 0);
}

/**
 * O resumo público, para o widget do celular: só totais. Página que não é do site
 * (endereço inventado por robô) fica de fora. Sem a chave, devolve null.
 */
export async function getSummary() {
  const { token } = readToken();
  if (!token) return null;
  const { week, before } = periods();
  const supabase = await createClient();
  const [data, fixtures] = await Promise.all([cloudflare(token, week, before), getFixtures()]);
  const games = new Map(fixtures.map((f) => [`/jogo/${f.id}`, `${f.home.name} × ${f.away.name}`]));
  const traffic = toTraffic(data, week, games);
  const lineups = await countLineups(supabase, fixtures);
  // Título de matéria não cabe no widget: cada matéria conta para a sua seção.
  const pages = new Map<string, { name: string; path: string; count: number }>();
  for (const { dimensions, count } of data.account.pages) {
    const game = games.get(dimensions.requestPath);
    const path = game ? dimensions.requestPath : `/${dimensions.requestPath.split("/")[1]}`;
    const name = game ?? PAGES[path];
    if (name) pages.set(path, { name, path, count: count + (pages.get(path)?.count ?? 0) });
  }
  const { vitals } = traffic;
  const check = (id: keyof typeof HEALTH, value: number) => ({ id, value, level: healthLevel(value, HEALTH[id]) });
  return {
    at: week.to,
    visits: traffic.visits,
    views: traffic.views,
    /** Páginas abertas nos últimos 30 minutos. */
    online: traffic.online,
    /** Escalações enviadas pela torcida até hoje; null se o banco não respondeu. */
    lineups,
    days: traffic.days,
    pages: [...pages.values()].sort((a, b) => b.count - a.count).slice(0, 8),
    health: [
      ...(vitals ? [check("speed", vitals.largestContentfulPaintP75 / 1e6)] : []),
      check("errors", traffic.errors),
      check("room", (traffic.peak / DAILY_REQUESTS) * 100),
      check("effort", traffic.cpuTypical),
    ],
  };
}
