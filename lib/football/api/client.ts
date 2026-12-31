import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { apiKey } from "../mode";

/**
 * Cliente da API-Football (v3), só no servidor.
 *
 * A chave fica no segredo `API_FOOTBALL_KEY` do Worker e nunca sai daqui.
 *
 * O plano contratado tem um limite de consultas por dia, e uma página só pede
 * várias: sem cuidado, elas acabariam no meio da tarde. Por isso toda chamada
 * passa por três camadas:
 *
 * 1. Memória do Worker: respostas recentes ficam guardadas enquanto a
 *    instância vive, e consultas iguais ao mesmo tempo viram uma só.
 * 2. Cache da Cloudflare (Cache API): compartilhado por todas as instâncias do
 *    mesmo data center. Só funciona no domínio próprio; no endereço
 *    *.workers.dev e no `next dev` ele não guarda nada, e sobra a memória.
 * 3. A API, só quando a cópia guardada passou da validade de cada consulta.
 *
 * O leitor não espera: cópia vencida há pouco aparece na hora e é renovada por
 * trás. Só o jogo ao vivo, que precisa do placar de agora, espera a resposta.
 *
 * Se a API falhar (fora do ar, limite do dia estourado), o site continua
 * mostrando a última resposta boa por até uma semana, em vez de esvaziar. E,
 * conforme o limite do dia vai acabando, as cópias passam a valer por mais
 * tempo, para sobrar consulta até a noite.
 */

const DEFAULT_BASE_URL = "https://v3.football.api-sports.io";

/** Quanto tempo a última resposta boa fica guardada para cobrir uma falha da API. */
const KEEP_FOR_S = 7 * 24 * 60 * 60;
/** Tempo máximo de espera por uma resposta da API. */
const TIMEOUT_MS = 5_000;
/** Quanto uma visita espera, contando a vez na fila e as repetições. */
const DEADLINE_MS = 11_000;
/**
 * A API recusa muitas consultas de uma vez, mesmo com o limite do dia folgado:
 * cada uma sai um pouco depois da anterior e, recusada, é repetida.
 */
const SPACING_MS = 200;
const RETRY_AFTER_MS = [700, 1_300, 2_000];
/** Quantas respostas cabem na memória de cada instância. */
const MEMORY_SIZE = 80;

const SECOND = 1000;
const MINUTE = 60 * SECOND;

interface Quota {
  remaining: number;
  limit: number;
  /** Quando a API informou esses números. */
  at: number;
}

interface Entry {
  data: unknown;
  fetchedAt: number;
}

export class FootballApiError extends Error {
  constructor(
    message: string,
    /** Quanto esperar antes de tentar de novo, e se vale para toda consulta ou só para esta. */
    readonly retryMs = MINUTE,
    readonly affectsAll = false,
    /** Recusada só por ter vindo junto de muitas outras. */
    readonly tooFast = false,
  ) {
    super(message);
  }
}

const memory = new Map<string, Entry>();
const inflight = new Map<string, { promise: Promise<Entry>; at: number }>();
const failures = new Map<string, { until: number; error: Error }>();
/** Marca das falhas que valem para toda consulta (chave recusada, limite do dia). */
const ALL = "*";
let quota: Quota | null = null;

/* ------------------------------ Limite do dia ----------------------------- */

const utcDay = (ms: number) => Math.floor(ms / (24 * 60 * MINUTE));

/** Por quanto multiplicar a validade das cópias, pelo que resta do limite (ele zera à meia-noite UTC). */
export function savingFactor(q: Quota | null, now = Date.now()): number {
  if (!q || q.limit <= 0 || utcDay(q.at) !== utcDay(now)) return 1;
  const left = q.remaining / q.limit;
  return left > 0.4 ? 1 : left > 0.2 ? 2 : left > 0.05 ? 5 : 20;
}

function noteQuota(remaining: string | null | undefined, limit: string | null | undefined, at: number) {
  if (!remaining || !limit || (quota && quota.at > at)) return;
  quota = { remaining: Number(remaining), limit: Number(limit), at };
}

/* ------------------------------ Cópias guardadas -------------------------- */

function remember(url: string, entry: Entry) {
  memory.delete(url);
  if (memory.size >= MEMORY_SIZE) memory.delete(memory.keys().next().value!);
  memory.set(url, entry);
}

/** O cache da Cloudflare, quando o código roda dentro do Worker. */
function edgeCache(): Cache | null {
  try {
    return (globalThis as { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

async function readEdge(url: string): Promise<Entry | null> {
  const hit = await edgeCache()?.match(url);
  if (!hit) return null;
  const fetchedAt = Number(hit.headers.get("x-cdb-fetched-at"));
  if (!fetchedAt) return null;
  noteQuota(...((hit.headers.get("x-cdb-quota") ?? "").split("/") as [string, string]), fetchedAt);
  return { data: await hit.json(), fetchedAt };
}

async function writeEdge(url: string, entry: Entry): Promise<void> {
  await edgeCache()?.put(
    url,
    new Response(JSON.stringify(entry.data), {
      headers: {
        "content-type": "application/json",
        "cache-control": `public, max-age=${KEEP_FOR_S}`,
        "x-cdb-fetched-at": String(entry.fetchedAt),
        ...(quota ? { "x-cdb-quota": `${quota.remaining}/${quota.limit}` } : {}),
      },
    }),
  );
}

/* --------------------------------- A API ---------------------------------- */

function urlFor(path: string, params: Record<string, string | number>): string {
  const url = new URL(path, process.env.API_FOOTBALL_BASE_URL || DEFAULT_BASE_URL);
  for (const key of Object.keys(params).sort()) url.searchParams.set(key, String(params[key]));
  return url.toString();
}

/**
 * A API responde 200 até para chave errada, plano sem a temporada ou limite
 * estourado: o problema vem no campo "errors", com o assunto como nome.
 */
function errorFrom(errors: unknown): FootballApiError | null {
  const entries = errors && typeof errors === "object" ? Object.entries(errors) : [];
  if (entries.length === 0) return null;
  const message = entries.map(([subject, text]) => `${subject}: ${text}`).join("; ");
  const subjects = entries.map(([subject]) => subject);
  // Chave, conta suspensa e limite do dia valem para qualquer consulta.
  if (subjects.some((s) => ["token", "access", "requests"].includes(s))) {
    return new FootballApiError(message, 10 * MINUTE, true);
  }
  if (subjects.includes("rateLimit")) return new FootballApiError(message, 5 * SECOND, false, true);
  return new FootballApiError(message, 10 * MINUTE);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Quando sai a próxima consulta desta instância. */
let nextSlot = 0;

async function fetchFromApi(url: string): Promise<Entry> {
  for (let attempt = 0; ; attempt++) {
    // A vez é marcada em relógio, sem fila de promessas: no Worker, uma visita
    // não pode esperar pelo que outra visita abriu.
    const now = performance.now();
    const wait = Math.max(0, Math.min(nextSlot - now, 3 * SECOND));
    nextSlot = Math.max(now, nextSlot) + SPACING_MS;
    if (wait > 0) await sleep(wait);
    try {
      return await requestOnce(url);
    } catch (error) {
      if (!(error as FootballApiError).tooFast || attempt >= RETRY_AFTER_MS.length) throw error;
      // O sorteio evita que as recusadas voltem todas juntas.
      await sleep(RETRY_AFTER_MS[attempt] + Math.random() * 500);
    }
  }
}

async function requestOnce(url: string): Promise<Entry> {
  const key = apiKey();
  if (!key) throw new FootballApiError("a chave API_FOOTBALL_KEY não está configurada", MINUTE, true);

  let response: Response;
  let body: { errors?: unknown; response?: unknown };
  try {
    response = await fetch(url, {
      headers: { "x-apisports-key": key },
      // Sem seguir redirecionamentos: a chave não pode ir parar em outro endereço.
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) body = await response.json();
    else throw new FootballApiError(`a API respondeu ${response.status}`);
  } catch (error) {
    if (error instanceof FootballApiError) throw error;
    // Só o tipo do erro: a mensagem original de um cabeçalho inválido traria a chave.
    throw new FootballApiError(`sem resposta da API (${(error as Error).name})`);
  }
  const problem = errorFrom(body.errors);
  if (problem) throw problem;

  const fetchedAt = Date.now();
  noteQuota(
    response.headers.get("x-ratelimit-requests-remaining"),
    response.headers.get("x-ratelimit-requests-limit"),
    fetchedAt,
  );
  return { data: body.response ?? [], fetchedAt };
}

/** Deixa o trabalho terminar mesmo depois de a página já ter sido entregue. */
function keepAlive(work: Promise<unknown>) {
  const settled = work.catch(() => {});
  try {
    getCloudflareContext().ctx.waitUntil(settled);
  } catch {
    // Fora do Worker (next dev, next start), o Node termina por conta própria.
  }
}

/** Busca a resposta nova, ou se junta a uma busca igual que já esteja em andamento. */
function refresh(url: string): Promise<Entry> {
  const running = inflight.get(url);
  if (running && Date.now() - running.at < DEADLINE_MS) return running.promise;

  const promise = fetchFromApi(url)
    .then((entry) => {
      remember(url, entry);
      failures.delete(url);
      return entry;
    })
    .catch((error: FootballApiError) => {
      // Depois de uma falha, espera antes de tentar de novo: não martela a API fora do ar.
      failures.set(error.affectsAll ? ALL : url, { until: Date.now() + error.retryMs, error });
      console.error(`[api-football] ${new URL(url).pathname}${new URL(url).search}: ${error.message}`);
      throw error;
    })
    .finally(() => {
      if (inflight.get(url)?.promise === promise) inflight.delete(url);
    });
  inflight.set(url, { promise, at: Date.now() });
  keepAlive(promise.then((entry) => writeEdge(url, entry)));
  return promise;
}

/**
 * Espera com prazo próprio. A busca pode ter sido aberta por outra visita, que
 * já foi embora e levou a conexão junto; sem isso, esta ficaria esperando para sempre.
 */
function withDeadline<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new FootballApiError("a API demorou demais")), DEADLINE_MS);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

/**
 * Consulta a API e devolve o campo `response`. `ttl` é a validade, em segundos,
 * da cópia guardada para esta consulta (jogo ao vivo: segundos; elenco: horas);
 * pode depender do que a própria cópia diz.
 */
export async function apiGet<T>(
  path: string,
  params: Record<string, string | number>,
  ttl: number | ((saved: T[]) => number),
): Promise<T[]> {
  const url = urlFor(path, params);
  /** Quanto falta para a cópia vencer (negativo: já venceu), em ms, e a validade dela. */
  const freshness = (entry: Entry) => {
    const validity = (typeof ttl === "function" ? ttl(entry.data as T[]) : ttl) * SECOND * savingFactor(quota);
    return { validity, left: entry.fetchedAt + validity - Date.now() };
  };

  let saved = memory.get(url) ?? null;
  if (saved && freshness(saved).left > 0) return saved.data as T[];

  const edge = await readEdge(url).catch(() => null);
  if (edge && (!saved || edge.fetchedAt > saved.fetchedAt)) {
    remember(url, edge);
    saved = edge;
  }
  const { validity, left } = saved ? freshness(saved) : { validity: 0, left: -Infinity };
  if (saved && left > 0) return saved.data as T[];

  const failure = [failures.get(ALL), failures.get(url)].find((f) => f && f.until > Date.now());
  if (failure) {
    if (saved) return saved.data as T[];
    throw failure.error;
  }

  const fresh = refresh(url);
  // Vencida há pouco: mostra esta e a próxima visita já pega a nova. Validade
  // de menos de um minuto é jogo ao vivo, que espera o placar de agora.
  if (saved && validity >= MINUTE && -left < validity * 6) return saved.data as T[];
  try {
    return (await withDeadline(fresh)).data as T[];
  } catch (error) {
    if (saved) return saved.data as T[];
    throw error;
  }
}

/* ------------------------------- Diagnóstico ------------------------------ */

export interface AccountStatus {
  plan: string;
  active: boolean;
  /** Fim da assinatura, "AAAA-MM-DD". */
  until: string;
  used: number;
  limit: number;
}

/** Situação da conta, direto da API e sem guardar cópia (esta consulta não conta no limite do dia). */
export async function apiStatus(): Promise<AccountStatus> {
  const { data } = await fetchFromApi(urlFor("/status", {}));
  const { subscription, requests } = data as {
    subscription?: { plan?: string; active?: boolean; end?: string };
    requests?: { current?: number; limit_day?: number };
  };
  return {
    plan: subscription?.plan ?? "",
    active: subscription?.active ?? false,
    until: (subscription?.end ?? "").slice(0, 10),
    used: requests?.current ?? 0,
    limit: requests?.limit_day ?? 0,
  };
}
