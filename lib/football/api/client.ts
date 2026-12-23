import "server-only";

/**
 * Cliente da API-Football (v3), só no servidor.
 *
 * A chave fica no segredo `API_FOOTBALL_KEY` do Worker e nunca sai daqui.
 *
 * O plano contratado tem um limite de consultas por dia, e o site não tem cache
 * de páginas compartilhado (ver open-next.config.ts): sem cuidado, cada visita
 * viraria uma consulta. Por isso toda chamada passa por três camadas:
 *
 * 1. Memória do Worker: respostas recentes ficam guardadas enquanto a
 *    instância vive, e consultas iguais ao mesmo tempo viram uma só.
 * 2. Cache da Cloudflare (Cache API): compartilhado por todas as instâncias do
 *    mesmo data center. Fora do Worker (no `next dev`) não existe e é ignorado.
 * 3. A API, só quando a cópia guardada passou da validade de cada consulta.
 *
 * Se a API falhar (fora do ar, limite do dia estourado), o site continua
 * mostrando a última resposta boa por até uma semana, em vez de esvaziar.
 */

const BASE_URL = process.env.API_FOOTBALL_BASE_URL || "https://v3.football.api-sports.io";

/** Quanto tempo a última resposta boa fica guardada para cobrir uma falha da API. */
const KEEP_FOR_S = 7 * 24 * 60 * 60;

interface Entry {
  data: unknown;
  fetchedAt: number;
}

const memory = new Map<string, Entry>();
const inflight = new Map<string, Promise<Entry>>();
/** Depois de uma falha, espera um pouco antes de tentar de novo (não martela a API fora do ar). */
const RETRY_AFTER_MS = 60_000;
const failedAt = new Map<string, { at: number; error: Error }>();

export class FootballApiError extends Error {}

export function isApiConfigured(): boolean {
  return Boolean(process.env.API_FOOTBALL_KEY);
}

function urlFor(path: string, params: Record<string, string | number>): string {
  const url = new URL(path, BASE_URL);
  for (const key of Object.keys(params).sort()) url.searchParams.set(key, String(params[key]));
  return url.toString();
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
  const cache = edgeCache();
  if (!cache) return null;
  const hit = await cache.match(url);
  if (!hit) return null;
  const fetchedAt = Number(hit.headers.get("x-cdb-fetched-at"));
  if (!Number.isFinite(fetchedAt)) return null;
  return { data: await hit.json(), fetchedAt };
}

async function writeEdge(url: string, entry: Entry): Promise<void> {
  const cache = edgeCache();
  if (!cache) return;
  await cache.put(
    url,
    new Response(JSON.stringify(entry.data), {
      headers: {
        "content-type": "application/json",
        "cache-control": `public, max-age=${KEEP_FOR_S}`,
        "x-cdb-fetched-at": String(entry.fetchedAt),
      },
    }),
  );
}

function hasErrors(errors: unknown): boolean {
  if (Array.isArray(errors)) return errors.length > 0;
  return Boolean(errors) && typeof errors === "object" && Object.keys(errors as object).length > 0;
}

async function fetchFromApi(url: string): Promise<Entry> {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) throw new FootballApiError("API_FOOTBALL_KEY não configurada");

  const response = await fetch(url, { headers: { "x-apisports-key": key } });
  if (!response.ok) throw new FootballApiError(`API-Football respondeu ${response.status}`);
  const body = (await response.json()) as { errors?: unknown; response?: unknown };
  // A API responde 200 até para erro de chave ou de limite: o problema vem em "errors".
  if (hasErrors(body.errors)) throw new FootballApiError(`API-Football: ${JSON.stringify(body.errors)}`);
  return { data: body.response ?? [], fetchedAt: Date.now() };
}

/**
 * Consulta a API e devolve o campo `response`. `ttlSeconds` é a validade da
 * cópia guardada para esta consulta (placar ao vivo: segundos; elenco: horas).
 */
export async function apiGet<T>(path: string, params: Record<string, string | number>, ttlSeconds: number): Promise<T[]> {
  const url = urlFor(path, params);
  const isFresh = (entry: Entry) => Date.now() - entry.fetchedAt < ttlSeconds * 1000;

  let saved = memory.get(url) ?? null;
  if (saved && isFresh(saved)) return saved.data as T[];

  const edge = await readEdge(url).catch(() => null);
  if (edge && (!saved || edge.fetchedAt > saved.fetchedAt)) {
    memory.set(url, edge);
    saved = edge;
  }
  if (saved && isFresh(saved)) return saved.data as T[];

  const failure = failedAt.get(url);
  if (failure && Date.now() - failure.at < RETRY_AFTER_MS) {
    if (saved) return saved.data as T[];
    throw failure.error;
  }

  let pending = inflight.get(url);
  if (!pending) {
    pending = fetchFromApi(url)
      .then(async (entry) => {
        memory.set(url, entry);
        failedAt.delete(url);
        await writeEdge(url, entry).catch(() => {});
        return entry;
      })
      .finally(() => inflight.delete(url));
    inflight.set(url, pending);
  }

  try {
    return (await pending).data as T[];
  } catch (error) {
    failedAt.set(url, { at: Date.now(), error: error as Error });
    if (saved) {
      console.warn(`[api-football] ${(error as Error).message}; usando a cópia de ${new Date(saved.fetchedAt).toISOString()}`);
      return saved.data as T[];
    }
    throw error;
  }
}
